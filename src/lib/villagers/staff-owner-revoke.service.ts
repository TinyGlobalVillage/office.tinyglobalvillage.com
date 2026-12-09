// Staff owner revoke — end the TGV editing service (customization retainer, checklist #14) for ONE
// staff member on ONE site: the guards' reads, the true DELETE of the staffer's owner-equivalent
// `villager` row (+ their switcher pref row) and the durable adminAuditLog revoke marker, for
// /api/admin/villagers/staff-owner-revoke. Raw SQL via db.execute() (memory
// feedback_drizzle_turbopack_select_fields). Moved out of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { readRoster } from "@/lib/member-auth/bridge";
import { db, schema } from "@/lib/db-drizzle";

/** The member's email, or null when the member does not exist. */
export async function getMemberEmail(memberId: string): Promise<string | null> {
  const memberRes = await db.execute(sql`
    SELECT email FROM public.members WHERE id = ${memberId} LIMIT 1`);
  const memberEmail =
    ((memberRes as unknown as { rows?: { email: string | null }[] }).rows ?? [])[0]?.email ?? null;
  return memberEmail;
}

/** Whether this email belongs to TGV staff (the Office roster is the authority). */
export function isRosterStaffEmail(memberEmail: string): boolean {
  const rosterEmails = new Set(
    Object.values(readRoster()).map((r) => r.email.toLowerCase()),
  );
  return rosterEmails.has(memberEmail.toLowerCase());
}

/** How many owner rows the site has. */
export async function countSiteOwners(siteId: string): Promise<number> {
  const ownersRes = await db.execute(sql`
    SELECT count(*)::int AS n FROM public.villager WHERE site_id = ${siteId}`);
  const owners = Number(
    ((ownersRes as unknown as { rows?: { n: number }[] }).rows ?? [])[0]?.n ?? 0,
  );
  return owners;
}

/** DELETE the staffer's owner row (and, best-effort, their switcher pref row). */
export async function deleteStaffOwnerRow(
  memberId: string,
  siteId: string,
): Promise<{ deleted: number; error: string | null }> {
  let deleted = 0;
  let error: string | null = null;
  try {
    const del = await db.execute(sql`
      DELETE FROM public.villager
       WHERE member_id = ${memberId} AND site_id = ${siteId}`);
    deleted = Number((del as unknown as { rowCount?: number }).rowCount ?? 0);
    // Switcher pref row goes with it, so the staffer's dashboard drops the site
    // instead of showing a ghost. Best-effort.
    await db.execute(sql`
      DELETE FROM public.member_site_prefs
       WHERE member_id = ${memberId} AND site_id = ${siteId}`).catch(() => {});
  } catch {
    error = "db_write_failed";
  }
  return { deleted, error };
}

/** Durable revoke marker (adminAuditLog). Non-fatal on failure. */
export async function recordStaffOwnerRevoke(
  actorId: string,
  memberId: string,
  siteId: string,
  memberEmail: string,
  gate: { username: string },
): Promise<void> {
  try {
    await db.insert(schema.adminAuditLog).values({
      actorUserId: actorId,
      action: "staff_owner.revoked_from_office",
      targetType: "member_user",
      targetId: memberId,
      before: { siteId, role: "owner", staffEmail: memberEmail },
      after: {},
      note: `TGV editing service revoked (site ${siteId}) by ${gate.username}`,
    });
  } catch (e) {
    console.error("[staff-owner-revoke] audit insert failed (non-fatal)", e);
  }
}
