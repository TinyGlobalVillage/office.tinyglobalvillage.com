// GET /api/admin/villagers/site-money/audit-feed?siteId=...&limit=N
//
// Activity Timeline for MoneyStoresModal — admin_audit_log rows for `site-money.*` actions
// (written by proxySiteMoney on every wallet/Stripe axis change), scoped to one site, newest
// first. Feeds the shared AuditLogTimeline contract ({ rows: TimelineRow[] }).
//
// fetchAdminAuditRows (suite-oversight.ts) only filters by an action allowlist, not targetId —
// this feed needs BOTH (the "site-money." prefix AND this specific site), so it queries
// admin_audit_log directly, modeled on that helper's shape/mapping.
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listSiteMoneyAuditRows } from "@/lib/villagers/site-money-audit.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get("siteId");
  if (!siteId) return NextResponse.json({ error: "site_id_required" }, { status: 400 });
  const limit = Math.min(120, Math.max(1, Number(searchParams.get("limit") ?? "30")));

  const rows = await listSiteMoneyAuditRows(siteId, limit);

  return NextResponse.json({ rows });
}
