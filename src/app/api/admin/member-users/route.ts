// GET /api/admin/member-users
//
// Lists every human in members with a derived 2FA-status indicator so
// the admin surface can render the row-by-row "Reset 2FA" actions.
//
// Joins recent admin_audit_log rows for action='member_2fa_reset' so the table
// can show "last reset" timestamps without a second roundtrip.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listMemberUsers } from "@/lib/members/members.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const rows = await listMemberUsers();

  return NextResponse.json({ ok: true, members: rows });
}
