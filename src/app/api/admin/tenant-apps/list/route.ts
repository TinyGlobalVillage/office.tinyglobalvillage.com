import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listTenantApps } from "@/lib/tenant-apps/tenant-apps.service";

// GET /api/admin/tenant-apps/list
//
// Returns the current tenant_apps registry. Used by the Tenant Apps Table
// section of the HCM modal.
//
// Each row carries the VILLAGE it serves, joined on villager_sites.tenant_app_slug
// (plan 21 — sql/villager-sites-tenant-app-slug.sql). Before that column the two
// registries shared no key and the link lived in a deploy_log JSON blob, so this
// table could tell you a process existed but not whose site it was. An app with
// no village is a real answer, not a gap: it means nothing claims the process.
export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  return NextResponse.json({ rows: await listTenantApps() });
}
