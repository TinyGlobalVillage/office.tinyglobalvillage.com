// GET /api/admin/performers/audit-feed?limit=N
//
// Activity Timeline for the PerformersControlModal. MERGES into the shared AuditLogTimeline contract
// ({ rows: TimelineRow[] }), newest-first:
//   1. Operator config changes — admin_audit_log, action `performers.*` (shared fetchAdminAuditRows).
//   2. Per-tenant performers activity — performers has no dedicated `performer_audit` table, so we
//      synthesize a real feed from the data: recent gigs (the booking row) + the append-only
//      `performer_earnings_ledger` (gig_gross / pool_share / split_adjust / payout / clawback). Both
//      schema-qualified + site_id-scoped, each in its own try/catch (missing table / GRANT skipped).
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listPerformersAuditFeed } from "@/lib/performers/performers.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "120")));

  return NextResponse.json({ rows: await listPerformersAuditFeed(limit) });
}
