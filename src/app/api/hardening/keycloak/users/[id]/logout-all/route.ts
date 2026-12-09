// POST /api/hardening/keycloak/users/[id]/logout-all
//
// Operator sign-out-everywhere: ends every Keycloak SSO session for the user
// AND revokes the shared public-schema member_sessions rows (the cookie
// tgv.com + Office validate). Tenant-schema session replicas are outside
// Office's DB grants (privilege-filtered by design) — with the SSO session
// gone those apps can mint no NEW sessions, and their local ones age out on
// the 30d idle window. Same scope as the D13 member-facing Settings button;
// this is the audited admin lever.

import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { logHardeningAction } from "@/lib/audit-log";
import { kcAdmin } from "@/lib/keycloak/admin";
import { logoutAllSessionsEverywhere } from "@/lib/keycloak/sessions";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  if (!kcAdmin) {
    return NextResponse.json({ error: "KC_ADMIN_* not configured" }, { status: 503 });
  }

  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const user = await kcAdmin.getUser(id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { kcOk, localRevoked } = await logoutAllSessionsEverywhere(kcAdmin, id);

  logHardeningAction({
    action: "keycloak.user.logout-all",
    target: user.username,
    user: auth.username,
    success: kcOk,
    details: { kcSessionsEnded: kcOk, localSessionsRevoked: localRevoked },
  });

  if (!kcOk) {
    return NextResponse.json({ error: "Keycloak logout failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true, localSessionsRevoked: localRevoked });
}
