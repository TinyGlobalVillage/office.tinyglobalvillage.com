// GET /api/admin/invitations/audit-feed?limit=N
//
// Activity Timeline for the InvitationsControlModal HCM tile. Reads
// admin_audit_log filtered to invite actions, newest-first. Shape matches the
// AuditLogTimeline shared component contract.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listInviteAuditFeed } from "@/lib/invitations/invitations.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "100")));

  return NextResponse.json({ rows: await listInviteAuditFeed(limit) });
}
