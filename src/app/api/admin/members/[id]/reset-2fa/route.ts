// POST /api/admin/members/[id]/reset-2fa
//
// Admin-mediated credential recovery for a TGV member. Used when a member
// loses their authenticator device AND has burned through their recovery
// codes.
//
// F19 port (2026-07-03): Keycloak owns passkeys now — the local
// member_passkeys wipe became a KC credential wipe (webauthn + KC-native
// recovery codes) via office-admin-svc, plus KC logout-all and a fresh
// enrollment email so the member has a path back in. Resets:
//   1. KC credentials for the member's realm user + all KC SSO sessions,
//      then sends the execute-actions enrollment email (passkey + recovery
//      setup, 48h themed link).
//   2. TOTP fields + LOCAL recovery codes on members (dormant break-glass).
//   3. All active local sessions (member_sessions).
//   4. One admin_audit_log row capturing actor + counts of what was cleared.
//
// Body: { confirmEmail: string } — must match the target user's email,
// enforced both client-side (typed-confirmation modal) and server-side here.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { resetMember2fa } from "@/lib/members/members.service";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json(
      { ok: false, error: "Admin actor not registered in users table" },
      { status: 403 },
    );
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing member id" }, { status: 400 });
  }

  let body: { confirmEmail?: string };
  try {
    body = (await req.json()) as { confirmEmail?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const confirmEmail = (body.confirmEmail ?? "").trim().toLowerCase();
  if (!confirmEmail) {
    return NextResponse.json(
      { ok: false, error: "confirmEmail is required" },
      { status: 400 },
    );
  }

  const result = await resetMember2fa(id, confirmEmail, actorUserId, gate.username);
  if ("error" in result) {
    switch (result.error) {
      case "not_found":
        return NextResponse.json({ ok: false, error: "Member user not found" }, { status: 404 });
      case "email_mismatch":
        return NextResponse.json(
          { ok: false, error: "confirmEmail does not match target email" },
          { status: 400 },
        );
      case "kc_unconfigured":
        return NextResponse.json(
          { ok: false, error: "KC_ADMIN_* not configured — cannot reset IdP credentials" },
          { status: 503 },
        );
      case "kc_failed":
        return NextResponse.json(
          { ok: false, error: "Keycloak reset failed — nothing was changed locally" },
          { status: 502 },
        );
    }
  }

  return NextResponse.json({ ok: true, ...result });
}
