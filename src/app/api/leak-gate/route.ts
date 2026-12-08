// GET  /api/leak-gate — staff. The Leak Gate panel's data: the last run of the cross-member leak gate, whether a
//                       run is going, and whether one is queued.
// POST /api/leak-gate — admin. { op: "run" } → queues a fresh run (a request file the box picks up).
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { requireAdmin } from "@/lib/api-admin";
import { readLeakStatus, requestLeakRun } from "@/lib/leak-gate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ ok: true, ...(await readLeakStatus()) });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const b = (await req.json().catch(() => null)) as { op?: string } | null;
  if (b?.op !== "run") return NextResponse.json({ ok: false, error: "unknown op" }, { status: 400 });
  const ok = await requestLeakRun(gate.username);
  return NextResponse.json({ ok, error: ok ? undefined : "state folder not writable" }, { status: ok ? 200 : 500 });
}
