// GET /api/admin/consent/tenants — the tenant picker for "Request Tenant Access" (admin-mutation-
// consent / villager-dashboard-canon P6). Operator-only. Lists members (tenants) from tgv_db.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listConsentTenants } from "@/lib/consent/tenants";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ tenants: await listConsentTenants() });
}
