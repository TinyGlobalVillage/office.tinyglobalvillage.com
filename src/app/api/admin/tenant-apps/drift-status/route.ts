import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getTenantAppDriftStatus } from "@/lib/tenant-apps/tenant-apps.service";

// GET /api/admin/tenant-apps/drift-status
//
// Snapshot of the drift situation right now — recomputed live, plus the
// persisted state from the cron's JSON state file. The cron writes the state
// file hourly; this endpoint runs the same diff on-demand so the modal can
// show fresh data after a recent provision/deprovision without waiting.
export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const result = await getTenantAppDriftStatus();
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 500 });

  return NextResponse.json(result);
}
