// Staff "Sign Up" hot button — the invite_codes reads and writes behind /api/staff/signup: the
// caller's recent sign-ups, the "Free month" totals, the guards (already a member / already invited
// / hourly cap), minting the single-use email-bound code, tgv.com's sign-up email and the audit rows.
// Moved out of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import { NOTE_PREFIX, inviteLink, nameFromNote, tgvBase } from "./staff-signup.helpers";

/** Ask tgv.com to send the sign-up email. false = not sent. */
export async function sendSignupEmail(to: string, code: string, name: string | null, invitedBy: string | null): Promise<boolean> {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return false;
  try {
    const res = await fetch(`${tgvBase()}/api/internal/send-invite`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": secret },
      body: JSON.stringify({ to, code, variant: "signup", name, invitedBy }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** The caller's 12 most recent sign-ups with their status. */
export async function listStaffSignups(actor: string) {
  const res = await db.execute(sql`
    select c.id, c.code, c.email, c.note, c.active, c.expires_at, c.created_at, c.free_days,
           (select count(*) from invite_redemptions r where r.invite_code_id = c.id)::int as redeemed
      from invite_codes c
     where c.note like ${NOTE_PREFIX + " · %"} and c.created_by = ${actor}::uuid
     order by c.created_at desc
     limit 12
  `);
  const now = Date.now();
  const rows = (res.rows as { id: string; code: string; email: string | null; note: string | null; active: boolean; expires_at: string | null; created_at: string; free_days: number | null; redeemed: number }[]).map((r) => ({
    id: r.id,
    email: r.email,
    name: nameFromNote(r.note),
    link: inviteLink(r.code),
    createdAt: r.created_at,
    freeDays: r.free_days,
    status: r.redeemed > 0 ? "joined" : !r.active ? "revoked" : r.expires_at && new Date(r.expires_at).getTime() < now ? "expired" : "sent",
  }));
  return rows;
}

/** The "Free month" line of Discount Codes: every code that carries free days, across all staff. */
export async function freeMonthTotals(): Promise<{ sent: number; used: number }> {
  const tot = await db.execute(sql`
    select count(*)::int as sent,
           count(*) filter (where exists (select 1 from invite_redemptions r where r.invite_code_id = c.id))::int as used
      from invite_codes c where c.free_days is not null and c.free_days > 0`);
  const freeMonth = (tot.rows[0] as { sent: number; used: number } | undefined) ?? { sent: 0, used: 0 };
  return freeMonth;
}

/** A sign-up invite by id, or undefined. */
export async function findSignupInvite(id: string) {
  const row = await db.execute(sql`select code, email, note, active from invite_codes where id = ${id} and note like ${NOTE_PREFIX + " · %"} limit 1`);
  const r = row.rows[0] as { code: string; email: string | null; note: string | null; active: boolean } | undefined;
  return r;
}

/** Audit a resend. */
export async function recordSignupResent(
  actorUserId: string,
  id: string,
  username: string,
  email: string,
  emailed: boolean,
): Promise<void> {
  await db.insert(schema.adminAuditLog).values({
    actorUserId, action: "signup_invite_resent", targetType: "invite_code", targetId: id,
    note: `Sign-up email resent by ${username} to ${email}${emailed ? "" : " (send failed)"}`,
  });
}

/** Whether a member already has this (lower-cased) email. */
export async function isExistingMember(email: string): Promise<boolean> {
  const existing = await db.execute(sql`select 1 from members where lower(email) = ${email} limit 1`);
  return existing.rows.length > 0;
}

/** The id of a still-open, unredeemed invite for this email, if any. */
export async function openInviteIdFor(email: string): Promise<string | undefined> {
  const open = await db.execute(sql`
    select c.id from invite_codes c
     where lower(c.email) = ${email} and c.active and (c.expires_at is null or c.expires_at > now())
       and not exists (select 1 from invite_redemptions r where r.invite_code_id = c.id)
     order by c.created_at desc limit 1
  `);
  return open.rows.length ? (open.rows[0] as { id: string }).id : undefined;
}

/** How many codes this staff member minted in the last hour. */
export async function invitesInLastHour(actorUserId: string): Promise<number> {
  const recent = await db.execute(sql`select count(*)::int as n from invite_codes where created_by = ${actorUserId}::uuid and created_at > now() - interval '1 hour'`);
  return (recent.rows[0] as { n: number } | undefined)?.n ?? 0;
}

/** Insert the invite code; returns its id. Throws on a DB error. */
export async function createSignupInvite(opts: {
  code: string;
  email: string;
  expiresAt: string;
  note: string;
  actorUserId: string;
  freeDays: number | null;
}): Promise<string> {
  const { code, email, expiresAt, note, actorUserId, freeDays } = opts;
  const ins = await db.execute(sql`
    insert into invite_codes (code, email, max_uses, expires_at, note, created_by, free_days)
    values (${code}, ${email}, 1, ${expiresAt}, ${note}, ${actorUserId}, ${freeDays})
    returning id
  `);
  return (ins.rows[0] as { id: string }).id;
}

/** Audit a new sign-up. */
export async function recordSignupCreated(opts: {
  actorUserId: string;
  id: string;
  email: string;
  name: string;
  expiresAt: string;
  freeDays: number | null;
  username: string;
  emailed: boolean;
}): Promise<void> {
  const { actorUserId, id, email, name, expiresAt, freeDays, emailed } = opts;
  await db.insert(schema.adminAuditLog).values({
    actorUserId, action: "signup_invite_created", targetType: "invite_code", targetId: id,
    after: { email, name, expiresAt, freeDays },
    note: `${name} <${email}> signed up by ${opts.username}${emailed ? "" : " (email not sent)"}`,
  });
}
