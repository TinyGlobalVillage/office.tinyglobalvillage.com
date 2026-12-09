// GET   /api/admin/site-health — error pages, slow pages and the success figure per site (today + 7 days)
// PATCH /api/admin/site-health — { enabled?, slowSec?, alert?, alertMin5xx?, alertPct?, alertTo?, successTargetPer1000? }
//
// Staff only. The numbers come from the web server's own log, as counts (no addresses, no browsers).
// Rules and bounds: mono utils/scripts/site-health/site-health.mjs. See src/lib/site-health/.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { parseSiteHealthPatch, patchSiteHealth, readSiteHealth } from "@/lib/site-health/site-health-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json(await readSiteHealth());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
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
  const pairs = parseSiteHealthPatch(body);
  if (typeof pairs === "string") return NextResponse.json({ error: pairs }, { status: 400 });
  const details = Object.fromEntries(pairs);
  try {
    const next = await patchSiteHealth(pairs);
    logHardeningAction({ action: "site-health.settings", target: null, user: gate.username, success: true, details });
    return NextResponse.json(next);
  } catch (e) {
    logHardeningAction({ action: "site-health.settings", user: gate.username, success: false, details: (e as Error).message });
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
