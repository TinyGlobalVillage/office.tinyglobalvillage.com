// GET  /api/admin/site-health/writeups — the list of outage write-ups, newest first
// POST /api/admin/site-health/writeups — create one, or change one when the body carries its id
//
// Staff only. Stored by mono utils/scripts/site-health/outage-writeups.mjs (README beside it).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listWriteups, parseWriteupInput, saveWriteup } from "@/lib/site-health/writeups-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json({ writeups: await listWriteups() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const input = parseWriteupInput(body);
  if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });
  try {
    const w = await saveWriteup(input, gate.username);
    logHardeningAction({ action: input.id ? "site-health.writeup-change" : "site-health.writeup-new", target: w.id, user: gate.username, success: true, details: { title: w.title, done: w.done } });
    return NextResponse.json(w);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
