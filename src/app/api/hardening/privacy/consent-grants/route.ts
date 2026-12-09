// GET /api/hardening/privacy/consent-grants — t223: the consent-grant audit timeline for the
// Privacy & Data HCM. Every step of every cross-user request (Request Tenant Access, dashboard
// links, identity merges): asked, approved, redeemed, denied, revoked, expired — who asked, whose
// account, which scopes. Read straight from consent_requests (the engine stamps each step).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listConsentGrantSteps } from "@/lib/privacy/privacy-audit.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const rows = await listConsentGrantSteps();
  return NextResponse.json({ rows });
}
