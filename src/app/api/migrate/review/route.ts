// /api/migrate/review — the Migration review desk over the engine's review CLI (t318, pixel migration).
//   GET  ?env=live|test                 → the CLI's `list` output ({ items: [...] , … })
//   GET  ?preview=<site>[&slug=x]       → { path } a preview path, opened on the tgv.com origin
//   POST { action: approve|rerun|reject, kind: quote|job, id, target?, note? } → the CLI's output
//        A job rerun puts the job back to intake; we then re-spawn run-job --code pixel for it.
// Admin-gated; every decision is written to admin_audit_log.
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { auditAdmin } from "@/lib/tgv-staff";
import { memberIdForUsername } from "@/lib/member-auth/bridge";
import { runReviewCli, spawnRunJob } from "@/lib/migrate/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SITE_RE = /^[a-z0-9][a-z0-9.-]{0,62}$/i;
const SLUG_RE = /^[a-z0-9][a-z0-9/_-]{0,200}$/i;
const ACTIONS = ["approve", "rerun", "reject"] as const;

const fail = (e: unknown, status = 502) =>
  NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status });

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const sp = req.nextUrl.searchParams;
  const preview = sp.get("preview");
  try {
    if (preview) {
      if (!SITE_RE.test(preview)) return fail("bad site", 400);
      const slug = sp.get("slug");
      if (slug && !SLUG_RE.test(slug)) return fail("bad slug", 400);
      return NextResponse.json({ ok: true, ...(await runReviewCli("preview", ["--site", preview, ...(slug ? ["--slug", slug] : [])])) });
    }
    const env = sp.get("env");
    const args = env === "live" || env === "test" ? ["--env", env] : [];
    return NextResponse.json({ ok: true, ...(await runReviewCli("list", args)) });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const action = String(b?.action ?? "");
  const kind = String(b?.kind ?? "");
  const id = String(b?.id ?? "");
  if (!(ACTIONS as readonly string[]).includes(action)) return fail("bad action", 400);
  if (kind !== "quote" && kind !== "job") return fail("bad kind", 400);
  if (!UUID_RE.test(id)) return fail("bad id", 400);
  const args = ["--kind", kind, "--id", id, "--actor", gate.username];
  if (typeof b?.target === "string" && b.target) {
    if (!SITE_RE.test(b.target)) return fail("bad target", 400);
    args.push("--target", b.target);
  }
  if (typeof b?.note === "string" && b.note.trim()) args.push("--note", b.note.trim().slice(0, 2000));

  let out: Record<string, unknown>;
  try {
    out = await runReviewCli(action, args);
  } catch (e) {
    return fail(e);
  }
  let respawned = false;
  if (action === "rerun" && kind === "job" && out.ok !== false) {
    try {
      spawnRunJob(id, ["--code", "pixel"]);
      respawned = true;
    } catch (e) {
      return NextResponse.json({ ok: false, error: `rerun recorded but the worker didn't start: ${String(e)}`, result: out }, { status: 500 });
    }
  }
  await auditAdmin({
    actor: await memberIdForUsername(gate.username),
    action: `migrate.review.${action}`,
    targetType: `migration-${kind}`,
    targetId: id,
    after: { target: b?.target ?? null, note: b?.note ?? null, respawned },
  });
  return NextResponse.json({ ok: true, respawned, result: out });
}
