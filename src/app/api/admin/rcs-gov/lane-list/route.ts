// GET   /api/admin/rcs-gov/lane-list — the daily lane list: settings, each recipient's last list, what was closed
// PATCH /api/admin/rcs-gov/lane-list — on/off, time zone, the recipients (who, whose lanes, kind, time, idle hours)
//
// The lists are built and sent by mono utils/scripts/build-pipeline/lane-daily-list.py; this route
// reads what it recorded and edits the settings. See src/lib/rcs-gov/lane-list-state.ts.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { readLaneList, writeLaneListConfig, type LaneListConfig } from "@/lib/rcs-gov/lane-list-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";
const TUNABLE = ["enabled", "tz", "recipients"] as const;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json(readLaneList());
}

export async function PATCH(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const f of TUNABLE) if (f in o) patch[f] = o[f];
  const before = readLaneList().config;
  let next;
  try {
    next = writeLaneListConfig(patch as Partial<LaneListConfig>);
  } catch (e) {
    logHardeningAction({ action: "rcs-gov.lane-list.update", user: gate.username, success: false, details: (e as Error).message });
    return NextResponse.json({ error: `Could not write the settings: ${(e as Error).message}` }, { status: 500 });
  }
  const changed = TUNABLE.filter((f) => JSON.stringify(before[f]) !== JSON.stringify(next.config[f]));
  if (changed.length) {
    logHardeningAction({
      action: "rcs-gov.lane-list.update",
      target: null,
      user: gate.username,
      success: true,
      details: Object.fromEntries(changed.map((f) => [f, f === "recipients" ? next.config.recipients.map((r) => `${r.enabled ? "" : "(off) "}@${r.user}←${r.owner} ${r.mode} ${r.at} ${r.idleHours}h`).join(", ") : `${before[f]} → ${next.config[f]}`])),
    });
  }
  return NextResponse.json(next);
}
