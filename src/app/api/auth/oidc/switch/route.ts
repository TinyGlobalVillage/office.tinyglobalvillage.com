// POST /api/auth/oidc/switch — "Sign in with another account" on /login.
//
// Keycloak holds ONE session per browser, and while it belongs to the account
// already here its passkey page offers nobody else (Gio 2026-12-27: "i can't
// even change the username on the login page"). So that session ends first,
// then the ordinary ceremony starts, forced (prompt=login).
//
// POST only: SameSite=Lax keeps the session cookie off a cross-site POST, so a
// link or a form on someone else's page ends nothing. The LOCAL session is not
// touched: it is shared with tinyglobalvillage.com and is replaced only when
// the new sign-in succeeds, so walking away changes nothing.
import { NextRequest, NextResponse } from "next/server";
import { AUTH_IDP, memberOidc } from "@/lib/member-auth/oidc";
import { officeMemberAuth } from "@/lib/member-auth/config";
import { kcAdmin } from "@/lib/keycloak/admin";
import { safeDest } from "@/lib/safe-redirect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (AUTH_IDP !== "keycloak") return new NextResponse(null, { status: 404 });

  let returnTo = "/";
  try {
    returnTo = safeDest((await req.formData()).get("returnTo"), "/");
  } catch {
    // No body: land on the front door.
  }

  // Every account signed in on this browser, the current one included.
  try {
    const sids = new Set(
      (await officeMemberAuth.groupIdTokens())
        .map((t) => memberOidc.sessionIdFromIdToken(t))
        .filter((s): s is string => !!s),
    );
    await Promise.all([...sids].map((sid) => kcAdmin?.endSession(sid)));
  } catch (err) {
    // The ceremony still runs; at worst its page names the old account.
    console.error("[oidc/switch] could not end the identity session:", err);
  }

  const url = await memberOidc.startLogin({ returnTo, prompt: "login" });
  const res = NextResponse.redirect(url, 303);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
