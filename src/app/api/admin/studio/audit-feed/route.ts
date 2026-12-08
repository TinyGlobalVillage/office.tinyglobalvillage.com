// GET /api/admin/studio/audit-feed?limit=N
//
// Activity Timeline for the StudioControlModal. MERGES into the shared AuditLogTimeline contract
// ({ rows: TimelineRow[] }), newest-first:
//   1. Operator config changes — admin_audit_log, action `studio.*` (typed select; public schema).
//   2. Per-tenant studio activity — studio has no dedicated `studio_audit` table, so we synthesize
//      a real feed from the data: recent bookings (the roster row) + the append-only
//      `studio_entitlement_ledger` (grant/consume/refund/expire/adjust). Both schema-qualified +
//      site_id-scoped, each in its own try/catch (missing table / missing GRANT is skipped).
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listStudioAuditFeed } from "@/lib/studio/studio.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "120")));

  return NextResponse.json({ rows: await listStudioAuditFeed(limit) });
}
