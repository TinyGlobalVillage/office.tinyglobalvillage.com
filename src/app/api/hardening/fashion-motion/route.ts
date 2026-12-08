// /api/hardening/fashion-motion — Utils → System Hardening → Moving drape GPU.
// The Fashion Editor's moving drape rents a GPU by the hour (OVH AI Training). This is the money side:
//   GET  → { ok, migrated, settings, spentTodayCents, spentMonthCents, live, sessions, jobs, ovhReady, at }
//   POST → { op: "save", enabled?, dailyCapCents?, sessionTimeoutMin?, maxSessions? }   the switch + limits
//        | { op: "stop" }   switch off AND kill every live GPU job at OVH, then close its session row
// Raw SQL over the shared tgv_db pool (tables: tgv.com migration 0353_fashion_motion.sql). The editor's own
// server (module-fashion-editor server/motion/jobs.ts: saveSettings, stopAll, ledger) is the reference; Office
// carries no dependency on it. `token` and `job_key` are never selected here.
import { type NextRequest, NextResponse } from "next/server";
import { OvhClient, loadOvhCreds } from "@tgv/module-agent/session/ovh";
import { requireAdmin } from "@/lib/api-admin";
import { logHardeningAction } from "@/lib/audit-log";
import { pgPool } from "@/lib/pg-pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIVE = `state IN ('starting', 'ready', 'busy')`;
const SETTINGS_SQL = `SELECT enabled, daily_cap_cents, rate_cents_per_hour, session_timeout_min, max_sessions,
  subscription_enabled, monthly_allowance_seconds, updated_at, updated_by FROM public.fashion_motion_settings WHERE id`;
// same bounds as the table's CHECKs, so a bad number is a 400 here and never a constraint error
const LIMITS = {
  dailyCapCents: { col: "daily_cap_cents", min: 0, max: 100000 },
  sessionTimeoutMin: { col: "session_timeout_min", min: 5, max: 120 },
  maxSessions: { col: "max_sessions", min: 1, max: 4 },
} as const;
const STOPPED_ERROR = "The GPU was stopped from Office.";

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? null : String(v));
const missing = (e: unknown) => ["42P01", "42703"].includes((e as { code?: string }).code ?? "");

type SettingsRow = {
  enabled: boolean; daily_cap_cents: number; rate_cents_per_hour: number; session_timeout_min: number; max_sessions: number;
  subscription_enabled: boolean; monthly_allowance_seconds: number; updated_at: Date | null; updated_by: string | null;
};
const shape = (r: SettingsRow) => ({
  enabled: r.enabled, dailyCapCents: r.daily_cap_cents, rateCentsPerHour: r.rate_cents_per_hour,
  sessionTimeoutMin: r.session_timeout_min, maxSessions: r.max_sessions, subscriptionEnabled: r.subscription_enabled,
  monthlyAllowanceSeconds: r.monthly_allowance_seconds, updatedAt: iso(r.updated_at), updatedBy: r.updated_by,
});

function ovhReady(): boolean {
  try { loadOvhCreds(); return true; } catch { return false; }
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const base = { at: new Date().toISOString(), ovhReady: ovhReady() };
  try {
    const [set, day, month, sessions, jobs] = await Promise.all([
      pgPool.query<SettingsRow>(SETTINGS_SQL),
      pgPool.query(`SELECT COALESCE(SUM(cost_cents), 0)::float8 AS c FROM public.fashion_gpu_sessions WHERE started_at >= date_trunc('day', now())`),
      pgPool.query(`SELECT COALESCE(SUM(cost_cents), 0)::float8 AS c FROM public.fashion_gpu_sessions WHERE started_at >= date_trunc('month', now())`),
      pgPool.query(`SELECT id, state, note, started_at, ended_at, billed_seconds, cost_cents::float8 AS cost_cents
                    FROM public.fashion_gpu_sessions ORDER BY started_at DESC LIMIT 20`),
      pgPool.query(`SELECT j.id, m.email, j.name, j.status, j.gpu_seconds, j.error, j.created_at
                    FROM public.fashion_motion_jobs j LEFT JOIN public.members m ON m.id = j.member_id
                    ORDER BY j.created_at DESC LIMIT 20`),
    ]);
    if (!set.rows[0]) return NextResponse.json({ ok: true, migrated: false, ...base });
    return NextResponse.json({
      ok: true, migrated: true, ...base,
      settings: shape(set.rows[0]),
      spentTodayCents: Math.round(day.rows[0].c), spentMonthCents: Math.round(month.rows[0].c),
      live: sessions.rows.filter((r) => ["starting", "ready", "busy"].includes(r.state)).length,
      sessions: sessions.rows.map((r) => ({ id: r.id, state: r.state, note: r.note ?? null, startedAt: iso(r.started_at), endedAt: iso(r.ended_at), seconds: r.billed_seconds, costCents: r.cost_cents })),
      jobs: jobs.rows.map((r) => ({ id: r.id, who: r.email ?? null, name: r.name, status: r.status, gpuSeconds: r.gpu_seconds, error: r.error ?? null, createdAt: iso(r.created_at) })),
    });
  } catch (e) {
    if (missing(e)) return NextResponse.json({ ok: true, migrated: false, ...base });
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e), ...base }, { status: 500 });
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
      vals.push(by);
      const upd = await pgPool.query<SettingsRow>(
        `UPDATE public.fashion_motion_settings SET ${sets.join(", ")}, updated_at = now(), updated_by = $${vals.length} WHERE id
         RETURNING enabled, daily_cap_cents, rate_cents_per_hour, session_timeout_min, max_sessions, subscription_enabled, monthly_allowance_seconds, updated_at, updated_by`,
        vals,
      );
      if (!upd.rows[0]) return NextResponse.json({ error: "the settings row is missing" }, { status: 409 });
      const was = before ? shape(before) : null;
      logHardeningAction({
        action: "fashion-motion.settings", target: Object.keys(change).join(","), user: auth.username, success: true,
        details: { to: change, from: was ? Object.fromEntries(Object.keys(change).map((k) => [k, (was as Record<string, unknown>)[k]])) : null },
      });
      return NextResponse.json({ ok: true, settings: shape(upd.rows[0]) });
    } catch (e) {
      logHardeningAction({ action: "fashion-motion.settings", target: Object.keys(change).join(","), user: auth.username, success: false, details: String(e) });
      return NextResponse.json({ error: missing(e) ? "the moving drape tables are not in tgv_db yet" : e instanceof Error ? e.message : String(e) }, { status: missing(e) ? 409 : 500 });
    }
  }

  if (body.op === "stop") {
    try {
      // 1. the switch first, so the editor's runner starts nothing new while we work
      const set = await pgPool.query<{ rate_cents_per_hour: number }>(
        `UPDATE public.fashion_motion_settings SET enabled = false, updated_at = now(), updated_by = $1 WHERE id RETURNING rate_cents_per_hour`, [by],
      );
      const rate = set.rows[0]?.rate_cents_per_hour ?? 0;
      // 2. every live GPU: kill it at OVH, and only then close its row (a failed kill stays listed as live)
      const live = await pgPool.query<{ id: string; provider_job_id: string | null; seconds: number }>(
        `SELECT id, provider_job_id, EXTRACT(EPOCH FROM (now() - started_at))::float8 AS seconds FROM public.fashion_gpu_sessions WHERE ${LIVE}`,
      );
      let ovh: OvhClient | null = null;
      const failed: { id: string; error: string }[] = [];
      let stopped = 0;
      for (const s of live.rows) {
        try {
          if (s.provider_job_id) {
            ovh ??= new OvhClient(loadOvhCreds());
            await ovh.call("PUT", `/cloud/project/{project}/ai/job/${encodeURIComponent(s.provider_job_id)}/kill`);
          }
          const seconds = Math.max(0, Math.round(s.seconds));
          await pgPool.query(
            `UPDATE public.fashion_gpu_sessions SET state = 'ended', note = $2, ended_at = now(), billed_seconds = GREATEST(billed_seconds, $3),
                    cost_cents = GREATEST(cost_cents, $4), token = NULL, job_key = NULL WHERE id = $1 AND ${LIVE}`,
            [s.id, `stopped from Office by ${auth.username}`, seconds, +(seconds * rate / 3600).toFixed(2)],
          );
          await pgPool.query(
            `UPDATE public.fashion_motion_jobs SET status = 'failed', error = $2, finished_at = now(), updated_at = now() WHERE session_id = $1 AND status = 'running'`,
            [s.id, STOPPED_ERROR],
          );
          stopped++;
        } catch (e) {
          failed.push({ id: s.id, error: e instanceof Error ? e.message : String(e) });
        }
      }
      logHardeningAction({ action: "fashion-motion.stop", target: "all", user: auth.username, success: failed.length === 0, details: { live: live.rows.length, stopped, failed } });
      return NextResponse.json({ ok: failed.length === 0, live: live.rows.length, stopped, failed, error: failed.length ? `${failed.length} GPU(s) could not be stopped: ${failed[0].error}` : undefined }, { status: failed.length ? 502 : 200 });
    } catch (e) {
      logHardeningAction({ action: "fashion-motion.stop", target: "all", user: auth.username, success: false, details: String(e) });
      return NextResponse.json({ error: missing(e) ? "the moving drape tables are not in tgv_db yet" : e instanceof Error ? e.message : String(e) }, { status: missing(e) ? 409 : 500 });
    }
  }

  return NextResponse.json({ error: "unknown op" }, { status: 400 });
}
