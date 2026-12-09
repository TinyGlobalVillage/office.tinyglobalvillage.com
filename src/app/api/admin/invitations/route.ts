// /api/admin/invitations — Office operator API over the shared invite_codes /
// invite_redemptions tables (the Invitations tile under Utils → Hardening).
//
//   GET   → list codes + redemption summary
//   POST  → mint a code (+ email via tgv.com internal endpoint), OR
//           { action:"resend", id } to re-send an existing code's email
//   PATCH → revoke / reactivate / edit note, expiry, max_uses
//
// Gated by Office requireAdmin. Mutations write admin_audit_log. The branded
// invite email lives on tgv.com (Nodemailer + brand); Office triggers it via
// POST /api/internal/send-invite with INTERNAL_API_SECRET — best-effort, the
// code is created regardless and its link is always copyable from the modal.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { generateInviteCode, inviteLink, tgvBase } from "@/lib/invitations/invitations.helpers";
import {
  listInviteCodes,
  mintInvite,
  resendInvite,
  updateInvite,
} from "@/lib/invitations/invitations.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const codes = await listInviteCodes();
  return NextResponse.json({ ok: true, codes, base: tgvBase() });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  // admin_audit_log.actor_user_id is NOT NULL: refuse before mutating, as the other admin routes do.
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as {
    action?: string;
    id?: string;
    email?: string;
    code?: string;
    maxUses?: number | null;
    expiresAt?: string | null;
    note?: string | null;
  } | null;

  // Resend an existing code's email.
  if (body?.action === "resend") {
    if (!body.id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
    const resent = await resendInvite(body.id, actorUserId, gate.username);
    if ("error" in resent) {
      return NextResponse.json({ error: resent.error }, { status: resent.error === "not_found" ? 404 : 422 });
    }
    return NextResponse.json({ ok: true, emailed: resent.emailed });
  }

  // Mint a new code.
  const email = body?.email?.trim().toLowerCase() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }
  const code = (body?.code?.trim() || generateInviteCode()).slice(0, 64);
  const maxUses = body?.maxUses === null ? null : (body?.maxUses ?? 1);
  const expiresAt = body?.expiresAt ? new Date(body.expiresAt) : null;
  if (expiresAt && Number.isNaN(expiresAt.getTime())) {
    return NextResponse.json({ error: "invalid_expiry" }, { status: 400 });
  }
  const note = body?.note?.slice(0, 500) ?? null;

  const minted = await mintInvite({ code, email, maxUses, expiresAt, note }, actorUserId, gate.username);
  if ("error" in minted) return NextResponse.json({ error: minted.error }, { status: 409 });

  return NextResponse.json({ ok: true, id: minted.id, code, link: inviteLink(code), emailed: minted.emailed });
}

export async function PATCH(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  // admin_audit_log.actor_user_id is NOT NULL: refuse before mutating, as the other admin routes do.
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    active?: boolean;
    note?: string | null;
    expiresAt?: string | null;
    maxUses?: number | null;
  } | null;
  if (!body?.id) return NextResponse.json({ error: "missing_id" }, { status: 400 });

  const updated = await updateInvite({ ...body, id: body.id }, actorUserId, gate.username);
  if ("error" in updated) return NextResponse.json({ error: updated.error }, { status: 400 });

  return NextResponse.json({ ok: true });
}
