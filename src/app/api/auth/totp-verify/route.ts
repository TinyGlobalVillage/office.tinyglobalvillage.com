import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { verifyTotp } from "@/lib/totp";
import { getUser } from "@/lib/users";
import { set2faCookie } from "@/lib/twofa-cookie";
import { pgPool } from "@/lib/pg-pool";
import { rateLimit, clearRateLimit } from "@/lib/rate-limit";
import { logAuthEvent } from "@/lib/audit-log";

export const runtime = "nodejs";

const SESSION_COOKIE = "tgv_member_session";
// A six-digit code is guessable; this route now clears the proxy's 2FA gate,
// so wrong codes are capped per account.
const MAX_TRIES = 6;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const token = await requireAuth(req);
  const username = token?.username;
  if (!username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { code } = await req.json().catch(() => ({}));
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });

  const user = getUser(username);
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (!user.totpEnabled || !user.totpSecret) {
    return NextResponse.json({ error: "2FA not configured" }, { status: 400 });
  }

  const rateKey = `totp-verify:${username}`;
  const verdict = rateLimit(rateKey, MAX_TRIES, WINDOW_MS);
  if (!verdict.ok) {
    logAuthEvent({ event: "totp.verify", username, success: false, details: { reason: "rate-limited" } });
    return NextResponse.json(
      { error: "Too many tries. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(verdict.retryAfterMs / 1000)) } },
    );
  }

  if (!verifyTotp(user.totpSecret, code)) {
    logAuthEvent({ event: "totp.verify", username, success: false });
    return NextResponse.json({ error: "Invalid code" }, { status: 400 });
  }
  clearRateLimit(rateKey);

  // The proxy's 2FA gate reads member_sessions.two_factor_verified, not the
  // tgv-2fa cookie: mark THIS session verified, or a correct code only ever
  // leads back to /verify-2fa (tgv-mobile report, 2026-11-26).
  const sessionToken = req.cookies.get(SESSION_COOKIE)?.value;
  if (sessionToken) {
    try {
      await pgPool.query(
        `UPDATE member_sessions SET two_factor_verified = true
          WHERE session_token = $1 AND expires >= now()`,
        [sessionToken],
      );
    } catch {
      return NextResponse.json({ error: "Could not save the check. Try again." }, { status: 503 });
    }
  }
  logAuthEvent({ event: "totp.verify", username, success: true });

  const res = NextResponse.json({ ok: true });
  set2faCookie(res, username);
  return res;
}
