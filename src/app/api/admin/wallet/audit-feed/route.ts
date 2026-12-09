// GET /api/admin/wallet/audit-feed?limit=N
//
// Activity Timeline for the WalletControlModal HCM tile. Reads admin_audit_log filtered to the
// wallet withdrawal actions, newest-first. Shape matches the AuditLogTimeline shared component
// contract ({ rows: TimelineRow[] }). Mirrors /api/admin/invitations/audit-feed.
//
// Pre-launch, only `wallet.withdrawal_config_update` fires (killswitch/limits edits); the queue
// transition actions are listed for forward-compat (they begin firing with Slice 3 at launch).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listWalletAuditRows } from "@/lib/wallet/withdrawal-audit.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "100")));

  const shaped = await listWalletAuditRows(limit);

  return NextResponse.json({ rows: shaped });
}
