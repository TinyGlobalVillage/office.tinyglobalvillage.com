// /api/hardening/playground — Utils → System Hardening → Playground limits (Gio 2026-12-12).
// The beta Playground: members build everything, unpublished, within these limits until they publish.
//   GET  → { ok, migrated, settings, members, at }
//   POST → { op: "save", enabled?, storageMb?, emailsPerDay?, callMaxPeople?, callMaxMinutes?, idleDays?, warnDays? }
//        | { op: "wake", memberId }    | { op: "sleep", memberId }
// Raw SQL over the shared tgv_db pool (tables: tgv.com migration 0431_invite_groups_and_playground.sql).
// tgv.com reads the settings through a 30 s cache (src/lib/playground/state.ts), so a change lands within 30 s.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { logHardeningAction } from "@/lib/audit-log";
import { pgPool } from "@/lib/pg-pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SETTINGS_SQL = `SELECT enabled, storage_mb, emails_per_day, call_max_people, call_max_minutes, idle_days, warn_days,
  updated_at, updated_by FROM public.playground_settings WHERE id`;
// the table's CHECK bounds, so a bad number is a 400 here and never a constraint error
const LIMITS = {
  storageMb: { col: "storage_mb", min: 50, max: 102400 },
  emailsPerDay: { col: "emails_per_day", min: 0, max: 10000 },
  callMaxPeople: { col: "call_max_people", min: 2, max: 100 },
  callMaxMinutes: { col: "call_max_minutes", min: 5, max: 600 },
  idleDays: { col: "idle_days", min: 7, max: 730 },
  warnDays: { col: "warn_days", min: 1, max: 60 },
} as const;

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? null : String(v));
const missing = (e: unknown) => ["42P01", "42703"].includes((e as { code?: string }).code ?? "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type SettingsRow = {
  enabled: boolean; storage_mb: number; emails_per_day: number; call_max_people: number; call_max_minutes: number;
  idle_days: number; warn_days: number; updated_at: Date | null; updated_by: string | null;
};
const shape = (r: SettingsRow) => ({
  enabled: r.enabled, storageMb: r.storage_mb, emailsPerDay: r.emails_per_day, callMaxPeople: r.call_max_people,
  callMaxMinutes: r.call_max_minutes, idleDays: r.idle_days, warnDays: r.warn_days, updatedAt: iso(r.updated_at), updatedBy: r.updated_by,
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const at = new Date().toISOString();
  try {
    const [set, mem] = await Promise.all([
      pgPool.query<SettingsRow>(SETTINGS_SQL),
      // Everyone who joined through a Playground group. "published" = a live non-free membership.
      pgPool.query(`
        SELECT b.member_id, m.email, coalesce(nullif(m.name, ''), m.username) AS name, b.playground_since,
               b.playground_slept_at, b.playground_warned_at,
               greatest(b.playground_active_at, m.last_login_at, b.playground_since) AS last_active,
               coalesce(u.emails_sent, 0) AS emails_today,
               EXISTS (SELECT 1 FROM public.membership_subscriptions s WHERE s.member_id = b.member_id
                        AND s.status IN ('active','trialing','past_due') AND coalesce(s.price_role, '') <> 'free') AS paying
          FROM public.member_billing b
          JOIN public.members m ON m.id = b.member_id
          LEFT JOIN public.playground_usage u ON u.member_id = b.member_id AND u.day = current_date
         WHERE b.playground_since IS NOT NULL
         ORDER BY b.playground_since DESC LIMIT 300`),
    ]);
    if (!set.rows[0]) return NextResponse.json({ ok: true, migrated: false, at });
    return NextResponse.json({
      ok: true, migrated: true, at,
      settings: shape(set.rows[0]),
      members: mem.rows.map((r) => ({
        id: r.member_id, email: r.email ?? null, name: r.name ?? null, since: iso(r.playground_since),
        lastActive: iso(r.last_active), warnedAt: iso(r.playground_warned_at), sleptAt: iso(r.playground_slept_at),
        emailsToday: Number(r.emails_today), published: Boolean(r.paying),
      })),
    });
  } catch (e) {
    if (missing(e)) return NextResponse.json({ ok: true, migrated: false, at });
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e), at }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const by = `office:${auth.username}`;

  if (body.op === "save") {
    const sets: string[] = [];
    const vals: unknown[] = [];
    const change: Record<string, unknown> = {};
    if (typeof body.enabled === "boolean") { vals.push(body.enabled); sets.push(`enabled = $${vals.length}`); change.enabled = body.enabled; }
    for (const [key, lim] of Object.entries(LIMITS)) {
      if (body[key] === undefined) continue;
      const n = Number(body[key]);
      if (!Number.isInteger(n) || n < lim.min || n > lim.max) return NextResponse.json({ error: `${key} must be a whole number from ${lim.min} to ${lim.max}` }, { status: 400 });
      vals.push(n); sets.push(`${lim.col} = $${vals.length}`); change[key] = n;
    }
    if (!sets.length) return NextResponse.json({ error: "nothing to change" }, { status: 400 });
    try {
      const before = (await pgPool.query<SettingsRow>(SETTINGS_SQL)).rows[0];
      const warn = Number(change.warnDays ?? before?.warn_days ?? 7);
      const idle = Number(change.idleDays ?? before?.idle_days ?? 60);
      if (warn >= idle) return NextResponse.json({ error: "The warning must come before the sleep: warn days under idle days." }, { status: 400 });
      vals.push(by);
      const upd = await pgPool.query<SettingsRow>(
        `UPDATE public.playground_settings SET ${sets.join(", ")}, updated_at = now(), updated_by = $${vals.length} WHERE id
         RETURNING enabled, storage_mb, emails_per_day, call_max_people, call_max_minutes, idle_days, warn_days, updated_at, updated_by`,
        vals,
      );
      if (!upd.rows[0]) return NextResponse.json({ error: "the settings row is missing" }, { status: 409 });
      const was = before ? shape(before) : null;
      logHardeningAction({
        action: "playground.settings", target: Object.keys(change).join(","), user: auth.username, success: true,
        details: { to: change, from: was ? Object.fromEntries(Object.keys(change).map((k) => [k, (was as Record<string, unknown>)[k]])) : null },
      });
      return NextResponse.json({ ok: true, settings: shape(upd.rows[0]) });
    } catch (e) {
      logHardeningAction({ action: "playground.settings", target: Object.keys(change).join(","), user: auth.username, success: false, details: String(e) });
      return NextResponse.json({ error: missing(e) ? "the Playground tables are not in tgv_db yet" : e instanceof Error ? e.message : String(e) }, { status: missing(e) ? 409 : 500 });
    }
  }

  if (body.op === "wake" || body.op === "sleep") {
    const memberId = String(body.memberId ?? "");
    if (!UUID.test(memberId)) return NextResponse.json({ error: "bad member" }, { status: 400 });
    const wake = body.op === "wake";
    try {
      const r = await pgPool.query(
        wake
          ? `UPDATE public.member_billing SET playground_slept_at = NULL, playground_warned_at = NULL, playground_active_at = now()
              WHERE member_id = $1 AND playground_since IS NOT NULL RETURNING member_id`
          : `UPDATE public.member_billing SET playground_slept_at = now()
              WHERE member_id = $1 AND playground_since IS NOT NULL AND playground_slept_at IS NULL RETURNING member_id`,
        [memberId],
      );
      const ok = (r.rowCount ?? 0) > 0;
      logHardeningAction({ action: `playground.${body.op}`, target: memberId, user: auth.username, success: ok });
      return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not in Playground (or already so)" }, { status: 409 });
    } catch (e) {
      logHardeningAction({ action: `playground.${body.op}`, target: memberId, user: auth.username, success: false, details: String(e) });
      return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "unknown op" }, { status: 400 });
}
