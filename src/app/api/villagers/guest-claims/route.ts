// /api/villagers/guest-claims — operator surface for the guest→member claim
// path (F20).
//
//   GET  → guest customers (customer_member_id IS NULL) + last-claim status,
//          read straight off the shared tables (invitations-tile precedent).
//   POST → issue + email a claim link via tgv.com's internal endpoint
//          (tgv.com owns the claim engine + branded mail transport).
//
// Gated by requireAdmin; issuance is audit-logged.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { issueGuestClaim, listGuestCustomers } from "@/lib/villagers/guest-claims.service";
import { logHardeningAction } from "@/lib/audit-log";
import { resolveAdminActorId } from "@/lib/admin-actor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({ guests: await listGuestCustomers() });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const body = (await req.json().catch(() => null)) as
    | { customerId?: string; email?: string }
    | null;
  const customerId = body?.customerId?.trim();
  const email = body?.email?.trim().toLowerCase();
  if (!customerId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "customerId + valid email required" }, { status: 400 });
  }

  const createdBy = await resolveAdminActorId(gate.username);
  const { ok, error } = await issueGuestClaim(customerId, email, createdBy);

  logHardeningAction({
    action: "guest-claim.issue",
    target: customerId,
    user: gate.username,
    success: ok,
    details: { email, ...(error ? { error } : {}) },
  });

  if (!ok) return NextResponse.json({ error: error ?? "issue_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
