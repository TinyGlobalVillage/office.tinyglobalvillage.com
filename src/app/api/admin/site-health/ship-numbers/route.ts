// GET /api/admin/site-health/ship-numbers — five numbers per app for the last 7 days: how often it went
// live, main to live, failures and their top cause, time back to live, builds that never went live.
//
// Staff only, read-only. Counted by mono utils/scripts/weekly-note/ship-numbers.mjs (README there).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { readShipNumbers } from "@/lib/site-health/ship-numbers-state";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json(await readShipNumbers());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
