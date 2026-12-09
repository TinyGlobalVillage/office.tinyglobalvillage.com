import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listTenantAppsAuditFeed } from "@/lib/tenant-apps/tenant-apps.service";

// GET /api/admin/tenant-apps/audit-log?limit=N
//
// Returns the combined Activity Timeline rendered at the top of the Tenant
// Apps HCM modal. Reads tenant_apps_audit newest-first; client filters by
// kind via the AuditLogTimeline shared component.
export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(2000, Math.max(1, Number(searchParams.get("limit") ?? "200")));

  return NextResponse.json({ rows: await listTenantAppsAuditFeed(limit) });
}
