// GET  /api/admin/rcs-gov/tune — the workshop's cores + memory, the live floor, last week's figures, the pending suggestion
// POST /api/admin/rcs-gov/tune — { action: "approve" | "manual" | "scan" } · { action: "set", knob, value } · { action: "notify" | "enabled", value }
//
// Nothing here changes a limit unless an admin asks: the weekly scan only suggests. Bounds are
// enforced by mono utils/scripts/build-pipeline/workshop-tune.mjs. See src/lib/rcs-gov/tune-state.ts.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { applyTune, parseTuneAction, readTune } from "@/lib/rcs-gov/tune-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json(await readTune());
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
  const action = parseTuneAction(body);
  if (typeof action === "string") return NextResponse.json({ error: action }, { status: 400 });
  const details: Record<string, string> = "knob" in action ? { [action.knob]: String(action.value) } : "value" in action ? { [action.action]: String(action.value) } : {};
  try {
    const before = action.action === "approve" ? (await readTune()).pending : null;
    const next = await applyTune(action);
    if (before) for (const i of before.items) details[i.knob] = `${i.from} → ${i.to}`;
    logHardeningAction({ action: `rcs-gov.tune.${action.action}`, target: null, user: gate.username, success: true, details });
    return NextResponse.json(next);
  } catch (e) {
    logHardeningAction({ action: `rcs-gov.tune.${action.action}`, user: gate.username, success: false, details: (e as Error).message });
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
