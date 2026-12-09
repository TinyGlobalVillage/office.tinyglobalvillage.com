// /api/staff/signup — the navbar "Sign Up" hot button (Gio 2026-11-22).
//
// Any signed-in member of staff signs a person up by name + email. That mints a
// single-use, email-bound invite code (the same invite_codes table the Invitations
// tile manages — so every sign-up shows up, and can be revoked, there) and has
// tgv.com send the sign-up email: "Sign up in your browser" + "Download the app".
// The claim link drops them into the wizard, which offers payment or the demo.
//
//   GET  → the caller's recent sign-ups (status: sent / joined / expired / revoked) + the
//          "Free month" totals (codes sent / used) shown in Discount Codes
//   POST body may carry freeMonth:false to leave the 30 free days off (default: on)
//   POST → { name, email, note? } sign someone up, or { action: "resend", id }
//
// Gated by requireAuth (staff — not admin-only: front desk signs people up too).
// Every sign-up and resend writes admin_audit_log.
import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { generateInviteCode, inviteLink, nameFromNote, noteFor } from "@/lib/staff-signup/staff-signup.helpers";
import {
  createSignupInvite,
  findSignupInvite,
  freeMonthTotals,
  invitesInLastHour,
  isExistingMember,
  listStaffSignups,
  openInviteIdFor,
  recordSignupCreated,
  recordSignupResent,
  sendSignupEmail,
} from "@/lib/staff-signup/staff-signup.service";

export const runtime = "nodejs";

const EXPIRES_DAYS = 30;
const MAX_PER_HOUR = 30;
const FREE_MONTH_DAYS = 30;

export async function GET(req: NextRequest) {
  const me = await requireAuth(req);
  if (!me?.username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const actor = await resolveAdminActorId(me.username);
  if (!actor) return NextResponse.json({ ok: true, signups: [] });
  const rows = await listStaffSignups(actor);
  // The "Free month" line of Discount Codes: every code that carries free days, across all staff.
  const freeMonth = await freeMonthTotals();
  return NextResponse.json({ ok: true, signups: rows, freeMonth });
}

export async function POST(req: NextRequest) {
  const me = await requireAuth(req);
  if (!me?.username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // Every sign-up is attributed in the audit log, so the caller must resolve to a staff member record.
  const actorUserId = await resolveAdminActorId(me.username);
  if (!actorUserId) return NextResponse.json({ error: "no_staff_record" }, { status: 403 });
  const staffName = (me.name ?? "").trim() || me.username;

  const body = (await req.json().catch(() => null)) as { action?: string; id?: string; name?: string; email?: string; note?: string; freeMonth?: boolean } | null;

  if (body?.action === "resend") {
    if (!body.id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
    const r = await findSignupInvite(body.id);
    if (!r?.email) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (!r.active) return NextResponse.json({ error: "revoked" }, { status: 409 });
    const emailed = await sendSignupEmail(r.email, r.code, nameFromNote(r.note), staffName);
    await recordSignupResent(actorUserId, body.id, me.username, r.email, emailed);
    return NextResponse.json({ ok: true, emailed, link: inviteLink(r.code) });
  }

  const name = (body?.name ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const email = (body?.email ?? "").trim().toLowerCase();
  if (!name) return NextResponse.json({ error: "missing_name" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return NextResponse.json({ error: "invalid_email" }, { status: 400 });

  // Already a member → nothing to sign up.
  const existing = await isExistingMember(email);
  if (existing) return NextResponse.json({ error: "already_member" }, { status: 409 });

  // Someone already signed this address up and it is still open → say so instead of minting a second code.
  const open = await openInviteIdFor(email);
  if (open) return NextResponse.json({ error: "already_invited", id: open }, { status: 409 });

  if ((await invitesInLastHour(actorUserId)) >= MAX_PER_HOUR)
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  // The free month: 30 days of publishing from the moment they sign up (on by default; staff can leave it off).
  // tgv.com grants it when the code is redeemed (src/lib/billing/freeMonth.ts) and runs the countdown reminders.
  const freeDays = body?.freeMonth === false ? null : FREE_MONTH_DAYS;
  const code = generateInviteCode();
  const expiresAt = new Date(Date.now() + EXPIRES_DAYS * 86_400_000).toISOString();
  const note = noteFor(name, body?.note?.trim() ? `${body.note.trim().slice(0, 300)} (by ${me.username})` : `by ${me.username}`);
  let id: string;
  try {
    id = await createSignupInvite({ code, email, expiresAt, note, actorUserId, freeDays });
  } catch {
    return NextResponse.json({ error: "could_not_create" }, { status: 500 });
  }

  const emailed = await sendSignupEmail(email, code, name, staffName);
  await recordSignupCreated({ actorUserId, id, email, name, expiresAt, freeDays, username: me.username, emailed });

  return NextResponse.json({ ok: true, id, emailed, link: inviteLink(code), expiresAt, freeDays });
}
