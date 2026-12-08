// Studio suite oversight services for the StudioControlModal: the activity timeline, the killswitch /
// tenant config write and the cross-tenant usage read. Moved out of
// api/admin/studio/{audit-feed,config,usage}/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import {
  type StudioEnablementConfig,
  STUDIO_CONFIG_PATH,
  readStudioConfig,
  writeStudioConfig,
  isSafeSchema,
} from "@/lib/studio-config";
import { type TimelineRow, fetchAdminAuditRows } from "@/lib/suite-oversight";

// ─── audit feed ──────────────────────────────────────────────────────────────────────────────────

// Operator config actions (admin_audit_log).
const ADMIN_ACTIONS = [
  "studio.killswitch_on",
  "studio.killswitch_off",
  "studio.tenant_enabled",
  "studio.tenant_disabled",
] as const;

const ADMIN_LABEL: Record<string, string> = {
  "studio.killswitch_on": "GLOBAL killswitch engaged",
  "studio.killswitch_off": "global killswitch released",
  "studio.tenant_enabled": "tenant enabled",
  "studio.tenant_disabled": "tenant disabled",
};
const ADMIN_OUTCOME: Record<string, string> = {
  "studio.killswitch_on": "warn",
  "studio.killswitch_off": "ok",
  "studio.tenant_enabled": "ok",
  "studio.tenant_disabled": "warn",
};

const WARN_BOOKING_STATUS = new Set(["no_show", "cancelled", "late_cancelled"]);

/** Operator config changes + each tenant's synthesized activity, merged newest-first, capped at `limit`. */
export async function listStudioAuditFeed(limit: number): Promise<TimelineRow[]> {
  const perSource = Math.min(120, limit);

  // 1) operator config changes (shared helper — identical across every suite tile)
  const rows: TimelineRow[] = await fetchAdminAuditRows({
    actions: ADMIN_ACTIONS,
    labels: ADMIN_LABEL,
    outcomes: ADMIN_OUTCOME,
    prefix: "studio.",
    limit,
  });

  // 2) per-tenant synthesized activity (bookings + entitlement ledger)
  const cfg = readStudioConfig();
  await Promise.all(
    Object.entries(cfg.perTenant).map(async ([siteId, t]) => {
      if (!isSafeSchema(t.schema)) return;
      const sch = sql.raw(`"${t.schema}"`);
      const mid = sql`${siteId}::uuid`;
      const tenant = t.label ?? t.schema;

      // recent bookings
      try {
        const bookingRows = (
          await db.execute(sql`
            select id::text as id, status::text as status, booked_online,
                   member_id::text as member_id, created_at
              from ${sch}.studio_bookings
             where site_id = ${mid}
             order by created_at desc
             limit ${perSource}
          `)
        ).rows as unknown as Array<{
          id: string;
          status: string;
          booked_online: boolean;
          member_id: string | null;
          created_at: string | Date;
        }>;
        for (const r of bookingRows) {
          rows.push({
            id: `bk_${r.id}`,
            ts: new Date(r.created_at).toISOString(),
            kind: "studio.booking",
            label: `${tenant}: booking ${r.status.replaceAll("_", " ")}`,
            detail: r.booked_online ? "online self-service" : "operator / walk-in",
            ip: null,
            by: r.member_id,
            outcome: WARN_BOOKING_STATUS.has(r.status) ? "warn" : "ok",
          });
        }
      } catch {
        // missing table / missing GRANT — skip this tenant's bookings, not fatal
      }

      // recent entitlement ledger (the append-only audit trail)
      try {
        const ledgerRows = (
          await db.execute(sql`
            select id::text as id, reason::text as reason, delta::int as delta,
                   balance_after, actor_user_id::text as actor_user_id, created_at
              from ${sch}.studio_entitlement_ledger
             where site_id = ${mid}
             order by created_at desc
             limit ${perSource}
          `)
        ).rows as unknown as Array<{
          id: string;
          reason: string;
          delta: number;
          balance_after: number | null;
          actor_user_id: string | null;
          created_at: string | Date;
        }>;
        for (const r of ledgerRows) {
          const sign = r.delta > 0 ? `+${r.delta}` : String(r.delta);
          const bal = r.balance_after == null ? "" : ` → ${r.balance_after} left`;
          rows.push({
            id: `led_${r.id}`,
            ts: new Date(r.created_at).toISOString(),
            kind: "studio.entitlement",
            label: `${tenant}: pass ${r.reason}`,
            detail: `${sign} sessions${bal}`,
            ip: null,
            by: r.actor_user_id,
            outcome: r.reason === "refund" || r.reason === "expire" ? "warn" : "ok",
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

export type StudioConfigPutBody = {
  globalKillswitch?: boolean;
  tenant?: { siteId: string; enabled?: boolean; lateCancelWindowHours?: number | null };
};

/** Apply the single logical change in `body`, write the shared file and audit it. */
export async function updateStudioConfig(
  body: StudioConfigPutBody,
  actorUserId: string,
  username: string,
): Promise<{ error: "unknown_tenant" | "invalid_window" } | { config: StudioEnablementConfig; changed: boolean }> {
  // The SEED fallback (missing file) gives us a registry to mutate so the tenant list persists — but
  // the AUDIT `before` must reflect ACTUAL disk state, so it's null when no file has ever been written
  // (don't log the seed as if it were the prior live config).
  const fileExists = existsSync(STUDIO_CONFIG_PATH);
  const current = readStudioConfig();
  const next: StudioEnablementConfig = {
    globalKillswitch: current.globalKillswitch,
    lateCancelWindowHours: current.lateCancelWindowHours,
    perTenant: { ...current.perTenant },
  };

  // Decide the single logical change (the modal saves one control at a time) for an honest audit row.
  let action: string | null = null;
  let targetId = "global";
  let note = "";

  if (typeof body.globalKillswitch === "boolean" && body.globalKillswitch !== current.globalKillswitch) {
    next.globalKillswitch = body.globalKillswitch;
    action = body.globalKillswitch ? "studio.killswitch_on" : "studio.killswitch_off";
    note = `Global studio killswitch ${body.globalKillswitch ? "ENGAGED — all tenants blocked" : "released"}`;
  } else if (body.tenant && typeof body.tenant.siteId === "string") {
    const id = body.tenant.siteId;
    const cur = next.perTenant[id];
    if (!cur) return { error: "unknown_tenant" };
    targetId = id;

    if (typeof body.tenant.enabled === "boolean" && body.tenant.enabled !== cur.enabled) {
      next.perTenant[id] = { ...cur, enabled: body.tenant.enabled };
      action = body.tenant.enabled ? "studio.tenant_enabled" : "studio.tenant_disabled";
      note = `Studio ${body.tenant.enabled ? "enabled" : "disabled"} for ${cur.label ?? id}`;
    } else if (body.tenant.lateCancelWindowHours !== undefined) {
      // Forfeiture window: a non-negative integer sets a per-tenant override; null clears it
      // (the tenant then inherits the platform default).
      const raw = body.tenant.lateCancelWindowHours;
      const val =
        raw === null
          ? null
          : typeof raw === "number" && Number.isFinite(raw) && raw >= 0
            ? Math.floor(raw)
            : undefined;
      if (val === undefined) {
        return { error: "invalid_window" };
      }
      if (val !== (cur.lateCancelWindowHours ?? null)) {
        if (val === null) {
          const copy = { ...cur };
          delete copy.lateCancelWindowHours;
          next.perTenant[id] = copy;
        } else {
          next.perTenant[id] = { ...cur, lateCancelWindowHours: val };
        }
        action = "studio.late_cancel_window_set";
        note =
          val === null
            ? `Late-cancel window cleared for ${cur.label ?? id} (now platform default)`
            : `Late-cancel window set to ${val}h for ${cur.label ?? id}`;
      }
    }
  }

  if (!action) {
    // No recognised/effective change — return current state without writing or auditing.
    return { config: current, changed: false };
  }

  writeStudioConfig(next);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action,
    targetType: "studio_config",
    targetId,
    before: fileExists ? (current as unknown as Record<string, unknown>) : null,
    after: next as unknown as Record<string, unknown>,
    note: `${note}${fileExists ? "" : " (initial config write)"} — by ${username}`,
  });

  return { config: next, changed: true };
}

// ─── usage ───────────────────────────────────────────────────────────────────────────────────────

type UpcomingClass = {
  id: string;
  startAt: string;
  booked: number;
  capacity: number;
  name: string | null;
};

function n(v: unknown): number {
  return Number(v ?? 0) || 0;
}

/** Cross-tenant studio analytics, one entry per registered tenant (each in its own try/catch). */
export async function getStudioUsage() {
  const cfg = readStudioConfig();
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
        // 1) Catalog counts
        const catalog = (
          await db.execute(sql`
            select
              (select count(*) from ${sch}.studio_service_categories where site_id = ${mid})::int as service_categories,
              (select count(*) from ${sch}.studio_session_types     where site_id = ${mid})::int as session_types,
              (select count(*) from ${sch}.studio_appointment_types  where site_id = ${mid})::int as appointment_types,
              (select count(*) from ${sch}.studio_pricing_options    where site_id = ${mid})::int as pricing_total,
              (select count(*) from ${sch}.studio_pricing_options    where site_id = ${mid} and active)::int as pricing_active
          `)
        ).rows[0] as Record<string, unknown>;

        // 2) Classes rollup
        const classes = (
          await db.execute(sql`
            select
              count(*)::int                                                                    as total,
              count(*) filter (where is_canceled = false and start_at >  now())::int           as upcoming,
              count(*) filter (where is_canceled = false and start_at <= now())::int           as past,
              count(*) filter (where is_canceled)::int                                         as canceled,
              coalesce(sum(booked_count) filter (where is_canceled = false), 0)::int           as seats_booked
            from ${sch}.studio_classes
            where site_id = ${mid}
          `)
        ).rows[0] as Record<string, unknown>;

        // 3) Bookings rollup (+ distinct clients)
        const bookings = (
          await db.execute(sql`
            select
              count(*)::int                                           as total,
              count(*) filter (where booked_online)::int              as online,
              count(*) filter (where status = 'booked')::int          as booked,
              count(*) filter (where status = 'waitlisted')::int      as waitlisted,
              count(*) filter (where status = 'checked_in')::int      as checked_in,
              count(*) filter (where status = 'completed')::int       as completed,
              count(*) filter (where status = 'no_show')::int         as no_show,
              count(*) filter (where status = 'late_cancelled')::int  as late_cancelled,
              count(*) filter (where status = 'cancelled')::int       as cancelled,
              count(distinct member_id)::int                     as clients
            from ${sch}.studio_bookings
            where site_id = ${mid}
          `)
        ).rows[0] as Record<string, unknown>;

        // 4) Appointments + entitlements (both small)
        const apptEnt = (
          await db.execute(sql`
            select
              (select count(*) from ${sch}.studio_appointments
                 where site_id = ${mid})::int as appts_total,
              (select count(*) from ${sch}.studio_appointments
                 where site_id = ${mid} and start_at > now()
                   and status not in ('cancelled','no_show','late_cancelled'))::int as appts_upcoming,
              (select count(*) from ${sch}.studio_entitlements
                 where site_id = ${mid} and status = 'active')::int as ent_active,
              (select count(*) from ${sch}.studio_entitlements
                 where site_id = ${mid})::int as ent_total,
              (select coalesce(sum(remaining_sessions), 0) from ${sch}.studio_entitlements
                 where site_id = ${mid} and status = 'active' and remaining_sessions is not null)::int as ent_outstanding
          `)
        ).rows[0] as Record<string, unknown>;

        // 5) Next upcoming class instances (oversight mini-table)
        const upcomingClasses = (
          await db.execute(sql`
            select
              c.id::text                          as id,
              c.start_at                          as start_at,
              c.booked_count::int                 as booked,
              c.max_capacity::int                 as capacity,
              cd.name                             as name
            from ${sch}.studio_classes c
            left join ${sch}.studio_class_descriptions cd on cd.id = c.class_description_id
            where c.site_id = ${mid} and c.is_canceled = false and c.start_at > now()
            order by c.start_at asc
            limit 8
          `)
        ).rows.map((r) => {
          const row = r as Record<string, unknown>;
          return {
            id: String(row.id),
            startAt: new Date(row.start_at as string | Date).toISOString(),
            booked: n(row.booked),
            capacity: n(row.capacity),
            name: row.name == null ? null : String(row.name),
          } as UpcomingClass;
        });

        const noShowDenom = n(bookings.completed) + n(bookings.no_show);
        const emptyUpcoming = upcomingClasses.filter((c) => c.booked === 0).length;

        return {
          ...base,
          error: null,
          catalog: {
            serviceCategories: n(catalog.service_categories),
            sessionTypes: n(catalog.session_types),
            appointmentTypes: n(catalog.appointment_types),
            pricingOptions: n(catalog.pricing_total),
            pricingActive: n(catalog.pricing_active),
          },
          classes: {
            total: n(classes.total),
            upcoming: n(classes.upcoming),
            past: n(classes.past),
            canceled: n(classes.canceled),
            seatsBooked: n(classes.seats_booked),
          },
          bookings: {
            total: n(bookings.total),
            online: n(bookings.online),
            inHouse: n(bookings.total) - n(bookings.online),
            clients: n(bookings.clients),
            byStatus: {
              booked: n(bookings.booked),
              waitlisted: n(bookings.waitlisted),
              checkedIn: n(bookings.checked_in),
              completed: n(bookings.completed),
              noShow: n(bookings.no_show),
              lateCancelled: n(bookings.late_cancelled),
              cancelled: n(bookings.cancelled),
            },
          },
          appointments: {
            total: n(apptEnt.appts_total),
            upcoming: n(apptEnt.appts_upcoming),
          },
          entitlements: {
            active: n(apptEnt.ent_active),
            total: n(apptEnt.ent_total),
            outstandingSessions: n(apptEnt.ent_outstanding),
          },
          upcomingClasses,
          health: {
            emptyUpcomingClasses: emptyUpcoming,
            noShowRate: noShowDenom > 0 ? Math.round((n(bookings.no_show) / noShowDenom) * 100) : null,
          },
        };
      } catch (e: unknown) {
        return { ...base, error: String((e as Error)?.message ?? e) };
      }
    }),
  );

  return out;
}
