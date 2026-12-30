// GET  /api/parity — staff. The Parity panel's data: the orchestrator's ledger (tasks, scores, alerts, matrix),
//                    its recent runs, and HQ's launch holds (migration 0349, over the internal-secret seam).
//                    (The screen map itself: GET /api/parity/map; a cell's picture: GET /api/parity/shot.)
// POST /api/parity — admin. { op: fix|snooze|resolve|reopen, ids: string[], dur?: 1h|1d|1w, reason? } → a request file
//                    the daemon applies (resolve under 95% or with a red map cell is refused without a reason); { op: approve|unapprove, ids: ["column:row"] } / { op: shoot, ids: [row] } →
//                    the screen map's own requests; { op: hold|ready|unready|release, key, platform?, note? } → HQ's launch holds.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { requireAdmin } from "@/lib/api-admin";
import { readLedger, readRuns, requestAction, requestMapAction, type MapAction, type ParityAction } from "@/lib/parity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOLDS = "/api/internal/parity/holds/";
const tgvBase = () => (process.env.TGV_BASE_URL ?? "https://tinyglobalvillage.com").replace(/\/$/, "");

async function hq(method: "GET" | "POST" | "DELETE", query = "", body?: unknown) {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return { ok: false, error: "internal_secret_unconfigured" };
  try {
    const r = await fetch(`${tgvBase()}${HOLDS}${query}`, {
      method, cache: "no-store",
      headers: { "content-type": "application/json", "x-internal-secret": secret },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return (await r.json().catch(() => ({ ok: false, error: `HQ ${r.status}` }))) as Record<string, unknown>;
  } catch {
    return { ok: false, error: "tgv_unreachable" };
  }
}

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const [ledger, runs, holds] = await Promise.all([readLedger(), readRuns(), hq("GET")]);
  delete (ledger as Record<string, unknown>).mapDirty;
  return NextResponse.json({ ok: true, ledger, runs, holds: holds.ok ? holds.holds : [], holdsError: holds.ok ? null : holds.error });
}

const TASK_OPS = new Set<ParityAction>(["fix", "snooze", "resolve", "reopen"]);
const MAP_OPS = new Set<MapAction>(["approve", "unapprove", "shoot"]);
const PLATFORMS = new Set(["web", "mobile", "desktop"]);

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const op = String(b?.op ?? "");
  if (TASK_OPS.has(op as ParityAction)) {
    const ids = Array.isArray(b?.ids) ? (b!.ids as unknown[]).map(String) : [];
    const ok = await requestAction(op as ParityAction, ids, typeof b?.dur === "string" ? b.dur : undefined, gate.username,
      typeof b?.reason === "string" ? b.reason : undefined);
    return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
  }
  if (MAP_OPS.has(op as MapAction)) {
    const ids = Array.isArray(b?.ids) ? (b!.ids as unknown[]).map(String) : [];
    const ok = await requestMapAction(op as MapAction, ids, gate.username);
    return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
  }
  const key = typeof b?.key === "string" ? b.key.slice(0, 80) : "";
  if (!key) return NextResponse.json({ ok: false, error: "key is required" }, { status: 400 });
  const platform = typeof b?.platform === "string" && PLATFORMS.has(b.platform) ? b.platform : null;
  if (op === "hold") return NextResponse.json(await hq("POST", "", { key, note: typeof b?.note === "string" ? b.note : null, by: gate.username }));
  if ((op === "ready" || op === "unready") && platform) return NextResponse.json(await hq("POST", "", { key, [op]: platform, by: gate.username }));
  if (op === "release") return NextResponse.json(await hq("DELETE", `?key=${encodeURIComponent(key)}`));
  return NextResponse.json({ ok: false, error: "unknown op" }, { status: 400 });
}
