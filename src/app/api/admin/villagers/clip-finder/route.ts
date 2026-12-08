// /api/admin/villagers/clip-finder — the Video Editor's Clip Finder credit (Gio 2026-12-06).
//
// The model's spend is TGV's (the organisation's API key), so the operator sets a POOL in dollars and
// gives each member who may use the Clip Finder a SHARE of it in percent. The limit follows the member
// across every site they run; shares may not add up past 100%, so one member can never spend into
// another's slice. Tables come from @tgv/module-video-editor 0004 (tgv.com migration 0352):
// video_clipper_pool / _members / _usage / video_clip_runs. Same rules as the module's clipStore.
//
// The Generate room (2026-12-07) draws on the same pool; its runs are in video_gen_jobs (tgv.com 0362)
// and its own engine rents a graphics card by the minute, held under a month limit (video_gen_settings).
//
//   GET                                   → { budgetUsd, period, members[], totalSpentUsd, generate }
//   PUT    { budgetUsd, period }          → set the pool
//   PUT    { cardCapUsd }                 → set the month limit on rented-card time
//   POST   { username, sharePct, enabled } → add or change a member
//   DELETE { memberId }                   → take a member off
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { pgPool } from "@/lib/pg-pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;
const usd = (micros: unknown) => Math.round(Number(micros ?? 0)) / 1_000_000;
const periodStart = (period: string) => {
  if (period === "all") return new Date(0).toISOString();
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
};

/** The Generate room's numbers. Null while its tables aren't on this database. */
async function generateView(since: string) {
  try {
    const monthStart = periodStart("month");
    const cap = await pgPool.query(`SELECT ours_cap_micros FROM public.video_gen_settings WHERE id = 1`);
    const card = await pgPool.query(
      `SELECT COALESCE(sum(GREATEST(cost_micros, held_micros)), 0) AS spent FROM public.video_gen_jobs WHERE engine = 'ours' AND created_at >= $1`,
      [monthStart],
    );
    const by = await pgPool.query(
      `SELECT member_id, COALESCE(sum(GREATEST(cost_micros, held_micros)), 0) AS spent, count(*) AS runs FROM public.video_gen_jobs WHERE created_at >= $1 GROUP BY member_id`,
      [since],
    );
    return {
      cardCapUsd: usd((cap.rows[0] as Row | undefined)?.ours_cap_micros ?? 0),
      cardSpentUsd: usd((card.rows[0] as Row).spent),
      byMember: new Map((by.rows as Row[]).map((r) => [String(r.member_id), { spentUsd: usd(r.spent), runs: Number(r.runs ?? 0) }])),
    };
  } catch {
    return null;
  }
}

async function view() {
  const p = await pgPool.query(`SELECT budget_micros, period, updated_at, updated_by FROM public.video_clipper_pool WHERE id = 1`);
  const pool = (p.rows[0] as Row | undefined) ?? { budget_micros: 0, period: "month" };
  const period = pool.period === "all" ? "all" : "month";
  const since = periodStart(period);
  const m = await pgPool.query(
    `SELECT m.member_id, m.share_pct, m.enabled, mb.username, mb.email,
            COALESCE((SELECT sum(u.cost_micros + u.reserved_micros) FROM public.video_clipper_usage u WHERE u.member_id = m.member_id AND u.created_at >= $1), 0) AS spent,
            (SELECT count(*) FROM public.video_clip_runs r WHERE r.member_id = m.member_id AND r.created_at >= $1) AS runs
       FROM public.video_clipper_members m
       LEFT JOIN public.members mb ON mb.id = m.member_id
      ORDER BY m.created_at`,
    [since],
  );
  const gen = await generateView(since);
  const budgetUsd = usd(pool.budget_micros);
  const members = (m.rows as Row[]).map((r) => {
    const sharePct = Number(r.share_pct ?? 0);
    const spentUsd = usd(r.spent);
    const sliceUsd = Math.floor(budgetUsd * sharePct) / 100;
    return {
      memberId: String(r.member_id),
      username: r.username ? String(r.username) : null,
      email: r.email ? String(r.email) : null,
      sharePct,
      enabled: !!r.enabled,
      sliceUsd,
      spentUsd,
      leftUsd: Math.max(0, Math.round((sliceUsd - spentUsd) * 100) / 100),
      runs: Number(r.runs ?? 0),
      generateSpentUsd: gen?.byMember.get(String(r.member_id))?.spentUsd ?? 0,
      generateRuns: gen?.byMember.get(String(r.member_id))?.runs ?? 0,
    };
  });
  return {
    budgetUsd,
    period,
    updatedAt: pool.updated_at ? new Date(String(pool.updated_at)).toISOString() : null,
    updatedBy: pool.updated_by ? String(pool.updated_by) : null,
    members,
    totalSpentUsd: Math.round(members.reduce((a, x) => a + x.spentUsd, 0) * 100) / 100,
    totalSharePct: members.reduce((a, x) => a + x.sharePct, 0),
    generate: gen ? { cardCapUsd: gen.cardCapUsd, cardSpentUsd: gen.cardSpentUsd } : null,
  };
}

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json({ ok: true, ...(await view()) });
  } catch (e) {
    return fail(/does not exist/i.test(String(e)) ? "The Clip Finder tables aren't on this database yet (tgv.com migration 0352)" : "Couldn't read the Clip Finder credit", 500);
  }
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { budgetUsd?: unknown; period?: unknown; cardCapUsd?: unknown } | null;
  if (body?.cardCapUsd !== undefined) {
    const cap = Number(body.cardCapUsd);
    if (!Number.isFinite(cap) || cap < 0 || cap > 10_000) return fail("The card limit must be between $0 and $10,000 a month");
    try {
      await pgPool.query(
        `INSERT INTO public.video_gen_settings (id, ours_cap_micros, updated_by, updated_at) VALUES (1, $1, $2, now())
         ON CONFLICT (id) DO UPDATE SET ours_cap_micros = EXCLUDED.ours_cap_micros, updated_by = EXCLUDED.updated_by, updated_at = now()`,
        [Math.round(cap * 1_000_000), gate.username],
      );
    } catch {
      return fail("The Generate tables aren't on this database yet (tgv.com migration 0362)", 500);
    }
    return NextResponse.json({ ok: true, ...(await view()) });
  }
  const budget = Number(body?.budgetUsd);
  if (!Number.isFinite(budget) || budget < 0 || budget > 100_000) return fail("The pool must be between $0 and $100,000");
  const period = body?.period === "all" ? "all" : "month";
  await pgPool.query(
    `INSERT INTO public.video_clipper_pool (id, budget_micros, period, updated_by, updated_at) VALUES (1, $1, $2, $3, now())
     ON CONFLICT (id) DO UPDATE SET budget_micros = EXCLUDED.budget_micros, period = EXCLUDED.period, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [Math.round(budget * 1_000_000), period, gate.username],
  );
  return NextResponse.json({ ok: true, ...(await view()) });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { username?: unknown; memberId?: unknown; sharePct?: unknown; enabled?: unknown } | null;
  const share = Number(body?.sharePct);
  if (!Number.isFinite(share) || share < 0 || share > 100) return fail("A share is between 0% and 100%");
  const who = String(body?.memberId ?? body?.username ?? "").trim().replace(/^@/, "");
  if (!who) return fail("Name a member by username");
  const found = await pgPool.query(
    `SELECT id FROM public.members WHERE id::text = $1 OR lower(username) = lower($1) OR lower(email) = lower($1) LIMIT 2`,
    [who],
  );
  if (found.rows.length !== 1) return fail(found.rows.length ? "That matches more than one member" : "No member by that name", 404);
  const memberId = String((found.rows[0] as Row).id);
  const enabled = body?.enabled !== false;

  const c = await pgPool.connect();
  try {
    await c.query("BEGIN");
    await c.query(`LOCK TABLE public.video_clipper_members IN SHARE ROW EXCLUSIVE MODE`);
    const others = await c.query(`SELECT COALESCE(sum(share_pct), 0) AS s FROM public.video_clipper_members WHERE member_id <> $1`, [memberId]);
    const total = Number((others.rows[0] as Row).s) + share;
    if (total > 100.0001) {
      await c.query("ROLLBACK");
      return fail(`Shares would add up to ${total.toFixed(2)}% — keep the total at 100% or less`);
    }
    await c.query(
      `INSERT INTO public.video_clipper_members (member_id, share_pct, enabled) VALUES ($1, $2, $3)
       ON CONFLICT (member_id) DO UPDATE SET share_pct = EXCLUDED.share_pct, enabled = EXCLUDED.enabled`,
      [memberId, share, enabled],
    );
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
  return NextResponse.json({ ok: true, ...(await view()) });
}

export async function DELETE(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { memberId?: unknown } | null;
  const memberId = String(body?.memberId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(memberId)) return fail("Which member?");
  await pgPool.query(`DELETE FROM public.video_clipper_members WHERE member_id = $1`, [memberId]);
  return NextResponse.json({ ok: true, ...(await view()) });
}
