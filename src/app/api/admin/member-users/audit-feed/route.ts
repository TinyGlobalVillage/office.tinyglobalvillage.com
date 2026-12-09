// GET /api/admin/member-users/audit-feed?limit=N
//
// Powers the Activity Timeline at the top of the MemberAuthControlModal HCM
// tile. Reads admin_audit_log filtered to member-auth actions (currently just
// `member_2fa_reset`) newest-first.
//
// Shape matches the AuditLogTimeline shared component contract — see
// src/app/components/hardening/_shared/AuditLogTimeline.tsx.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listMemberAuthAuditFeed } from "@/lib/members/members.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "100")));

  return NextResponse.json({ rows: await listMemberAuthAuditFeed(limit) });
}
