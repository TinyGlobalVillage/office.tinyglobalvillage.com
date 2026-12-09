// Performers suite oversight services for the PerformersControlModal: the activity timeline, the killswitch /
// tenant config write and the cross-tenant usage read. Moved out of
// api/admin/performers/{audit-feed,config,usage}/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import {
  type PerformersEnablementConfig,
  PERFORMERS_CONFIG_PATH,
  readPerformersConfig,
  writePerformersConfig,
  isSafeSchema,
} from "@/lib/performers-config";
import { type TimelineRow, fetchAdminAuditRows } from "@/lib/suite-oversight";

// ─── audit feed ──────────────────────────────────────────────────────────────────────────────────

const ADMIN_ACTIONS = [
  "performers.killswitch_on",
  "performers.killswitch_off",
  "performers.tenant_enabled",
  "performers.tenant_disabled",
] as const;

const ADMIN_LABEL: Record<string, string> = {
  "performers.killswitch_on": "GLOBAL killswitch engaged",
  "performers.killswitch_off": "global killswitch released",
  "performers.tenant_enabled": "tenant enabled",
  "performers.tenant_disabled": "tenant disabled",
};
const ADMIN_OUTCOME: Record<string, string> = {
  "performers.killswitch_on": "warn",
  "performers.killswitch_off": "ok",
  "performers.tenant_enabled": "ok",
  "performers.tenant_disabled": "warn",
};

const WARN_GIG_STATUS = new Set(["cancelled", "declined", "expired"]);
const WARN_EARNING_REASON = new Set(["clawback"]);
const CENTS = (c: number) => `$${(c / 100).toFixed(2)}`;

/** Operator config changes + each tenant's synthesized activity, merged newest-first, capped at `limit`. */
export async function listPerformersAuditFeed(limit: number): Promise<TimelineRow[]> {
  const perSource = Math.min(120, limit);

  // 1) operator config changes (shared helper)
  const rows: TimelineRow[] = await fetchAdminAuditRows({
    actions: ADMIN_ACTIONS,
    labels: ADMIN_LABEL,
    outcomes: ADMIN_OUTCOME,
    prefix: "performers.",
    limit,
  });

  // 2) per-tenant synthesized activity (gigs + earnings ledger)
  const cfg = readPerformersConfig();
  await Promise.all(
    Object.entries(cfg.perTenant).map(async ([siteId, t]) => {
      if (!isSafeSchema(t.schema)) return;
      const sch = sql.raw(`"${t.schema}"`);
      const mid = sql`${siteId}::uuid`;
      const tenant = t.label ?? t.schema;

      // recent gigs
      try {
        const gigRows = (
          await db.execute(sql`
            select g.id::text as id, g.status::text as status, p.stage_name as performer,
                   g.buyer_member_id::text as buyer, g.created_at
              from ${sch}.performer_gigs g
              left join ${sch}.performer_profiles p on p.id = g.performer_id
             where g.site_id = ${mid}
             order by g.created_at desc
             limit ${perSource}
          `)
        ).rows as unknown as Array<{
          id: string;
          status: string;
          performer: string | null;
          buyer: string | null;
          created_at: string | Date;
        }>;
        for (const r of gigRows) {
          rows.push({
            id: `gig_${r.id}`,
            ts: new Date(r.created_at).toISOString(),
            kind: "performers.gig",
            label: `${tenant}: gig ${r.status.replaceAll("_", " ")}`,
            detail: r.performer ? `with ${r.performer}` : null,
            ip: null,
            by: r.buyer,
            outcome: WARN_GIG_STATUS.has(r.status) ? "warn" : "ok",
          });
        }
      } catch {
        // missing table / missing GRANT — skip this tenant's gigs, not fatal
      }

      // recent earnings ledger (the append-only money trail)
      try {
        const ledgerRows = (
          await db.execute(sql`
            select l.id::text as id, l.reason::text as reason, l.amount_cents::int as amount_cents,
                   p.stage_name as performer, l.actor_user_id::text as actor_user_id, l.created_at
              from ${sch}.performer_earnings_ledger l
              left join ${sch}.performer_profiles p on p.id = l.performer_id
             where l.site_id = ${mid}
             order by l.created_at desc
             limit ${perSource}
          `)
        ).rows as unknown as Array<{
          id: string;
          reason: string;
          amount_cents: number;
          performer: string | null;
          actor_user_id: string | null;
          created_at: string | Date;
        }>;
        for (const r of ledgerRows) {
          const sign = r.amount_cents >= 0 ? `+${CENTS(r.amount_cents)}` : `−${CENTS(-r.amount_cents)}`;
          rows.push({
            id: `earn_${r.id}`,
            ts: new Date(r.created_at).toISOString(),
            kind: "performers.earning",
            label: `${tenant}: ${r.reason.replaceAll("_", " ")}${r.performer ? ` — ${r.performer}` : ""}`,
            detail: sign,
            ip: null,
            by: r.actor_user_id,
            outcome: WARN_EARNING_REASON.has(r.reason) ? "warn" : "ok",
          });
        }
      } catch {
        // missing table / missing GRANT — skip this tenant's ledger, not fatal
      }
    }),
  );

  rows.sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0));
  return rows.slice(0, limit);
}

// ─── config ──────────────────────────────────────────────────────────────────────────────────────

export type PerformersConfigPutBody = {
  globalKillswitch?: boolean;
  tenant?: { siteId: string; enabled?: boolean };
};

/** Apply the single logical change in `body`, write the shared file and audit it. */
export async function updatePerformersConfig(
  body: PerformersConfigPutBody,
  actorUserId: string,
  username: string,
): Promise<{ error: "unknown_tenant" } | { config: PerformersEnablementConfig; changed: boolean }> {
  // The SEED fallback (missing file) gives us a registry to mutate so the tenant list persists — but
  // the AUDIT `before` must reflect ACTUAL disk state, so it's null when no file has ever been written
  // (don't log the seed as if it were the prior live config).
  const fileExists = existsSync(PERFORMERS_CONFIG_PATH);
  const current = readPerformersConfig();
  const next: PerformersEnablementConfig = {
    globalKillswitch: current.globalKillswitch,
    perTenant: { ...current.perTenant },
  };

  // Decide the single logical change (the modal saves one control at a time) for an honest audit row.
  let action: string | null = null;
  let targetId = "global";
  let note = "";

  if (typeof body.globalKillswitch === "boolean" && body.globalKillswitch !== current.globalKillswitch) {
    next.globalKillswitch = body.globalKillswitch;
    action = body.globalKillswitch ? "performers.killswitch_on" : "performers.killswitch_off";
    note = `Global performers killswitch ${body.globalKillswitch ? "ENGAGED — all tenants blocked" : "released"}`;
  } else if (body.tenant && typeof body.tenant.siteId === "string") {
    const id = body.tenant.siteId;
    const cur = next.perTenant[id];
    if (!cur) return { error: "unknown_tenant" };
    targetId = id;

    if (typeof body.tenant.enabled === "boolean" && body.tenant.enabled !== cur.enabled) {
      next.perTenant[id] = { ...cur, enabled: body.tenant.enabled };
      action = body.tenant.enabled ? "performers.tenant_enabled" : "performers.tenant_disabled";
      note = `Performers ${body.tenant.enabled ? "enabled" : "disabled"} for ${cur.label ?? id}`;
    }
  }

  if (!action) {
    // No recognised/effective change — return current state without writing or auditing.
    return { config: current, changed: false };
  }

  writePerformersConfig(next);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action,
    targetType: "performers_config",
    targetId,
    before: fileExists ? (current as unknown as Record<string, unknown>) : null,
    after: next as unknown as Record<string, unknown>,
    note: `${note}${fileExists ? "" : " (initial config write)"} — by ${username}`,
  });

  return { config: next, changed: true };
}

// ─── usage ───────────────────────────────────────────────────────────────────────────────────────

type UpcomingGig = { id: string; performer: string | null; eventAt: string | null; status: string };

/** Cross-tenant performers analytics, one entry per registered tenant (each in its own try/catch). */
export async function getPerformersUsage() {
  const cfg = readPerformersConfig();
  const tenants = Object.entries(cfg.perTenant);

  const out = await Promise.all(
    tenants.map(async ([siteId, t]) => {
      const base = { siteId, label: t.label ?? siteId, schema: t.schema, enabled: t.enabled };
      if (!isSafeSchema(t.schema)) {
        return { ...base, error: "bad_schema" as const };
      }
      const sch = sql.raw(`"${t.schema}"`);
      const mid = sql`${siteId}::uuid`;
      try {
        // Roster + catalog
        const profiles = (
          await db.execute(sql`
            select
              count(*)::int                                  as total,
              count(*) filter (where active)::int            as active,
              count(*) filter (where featured and active)::int as featured
            from ${sch}.performer_profiles
           where site_id = ${mid}
          `)
        ).rows[0] as { total: number; active: number; featured: number };

        const offerings = (
          await db.execute(sql`
            select count(*)::int as total, count(*) filter (where active)::int as active
              from ${sch}.performer_offerings
             where site_id = ${mid}
          `)
        ).rows[0] as { total: number; active: number };

        // Gigs by lifecycle
        const gigs = (
          await db.execute(sql`
            select
              count(*)::int                                                              as total,
              count(*) filter (where status not in ('completed','cancelled','declined','expired'))::int as upcoming,
              count(*) filter (where status = 'completed')::int                          as completed,
              count(*) filter (where status = 'requested')::int                          as requested,
              count(*) filter (where status in ('cancelled','declined','expired'))::int  as dropped
            from ${sch}.performer_gigs
           where site_id = ${mid}
          `)
        ).rows[0] as { total: number; upcoming: number; completed: number; requested: number; dropped: number };

        // Revenue (paid purchases) + earnings ledger (gross vs payouts)
        const revenue = (
          await db.execute(sql`
            select
              coalesce(sum(amount_cents) filter (where status = 'paid'), 0)::bigint as paid_cents,
              count(*) filter (where status = 'paid')::int                         as paid_count,
              count(*) filter (where status = 'pending')::int                      as pending_count
            from ${sch}.performer_purchases
           where site_id = ${mid}
          `)
        ).rows[0] as { paid_cents: string | number; paid_count: number; pending_count: number };

        const earnings = (
          await db.execute(sql`
            select
              coalesce(sum(amount_cents) filter (where amount_cents > 0), 0)::bigint     as gross_cents,
              coalesce(-sum(amount_cents) filter (where amount_cents < 0), 0)::bigint    as payout_cents
            from ${sch}.performer_earnings_ledger
           where site_id = ${mid}
          `)
        ).rows[0] as { gross_cents: string | number; payout_cents: string | number };

        // Pools (abundance) + payout rows
        const pools = (
          await db.execute(sql`
            select count(*)::int as total, count(*) filter (where status = 'open')::int as open
              from ${sch}.performer_pools
             where site_id = ${mid}
          `)
        ).rows[0] as { total: number; open: number };

        const payouts = (
          await db.execute(sql`
            select
              count(*) filter (where payout_status = 'unpaid')::int as unpaid,
              count(*) filter (where payout_status = 'paid')::int   as paid
            from ${sch}.performer_split_lines
           where site_id = ${mid}
          `)
        ).rows[0] as { unpaid: number; paid: number };

        const upcomingGigs = (
          await db.execute(sql`
            select g.id::text as id, p.stage_name as performer, g.event_at as event_at, g.status::text as status
              from ${sch}.performer_gigs g
              left join ${sch}.performer_profiles p on p.id = g.performer_id
             where g.site_id = ${mid}
               and g.status not in ('completed','cancelled','declined','expired')
             order by g.event_at asc nulls last, g.created_at desc
             limit 8
          `)
        ).rows as unknown as Array<{ id: string; performer: string | null; event_at: string | null; status: string }>;

        return {
          ...base,
          error: null,
          profiles,
          offerings,
          gigs,
          revenue: {
            paidCents: Number(revenue.paid_cents),
            paidCount: revenue.paid_count,
            pendingCount: revenue.pending_count,
          },
          earnings: {
            grossCents: Number(earnings.gross_cents),
            payoutCents: Number(earnings.payout_cents),
          },
          pools,
          payouts,
          upcomingGigs: upcomingGigs.map(
            (g): UpcomingGig => ({ id: g.id, performer: g.performer, eventAt: g.event_at, status: g.status }),
          ),
        };
      } catch (e: unknown) {
        return { ...base, error: String((e as Error)?.message ?? e) };
      }
    }),
  );

  return out;
}
