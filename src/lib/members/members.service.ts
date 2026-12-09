// Member directory and member-auth services for the Members page and the MemberAuthControlModal HCM
// tile: the villager_sites roster, the platform-wide member list with 2FA status, the member-auth
// audit feed and the admin-mediated 2FA reset. Moved out of api/admin/members/route.ts,
// api/admin/member-users/{,audit-feed/}route.ts and api/admin/members/[id]/reset-2fa/route.ts
// verbatim (t359, split-rules R7).
import "server-only";
import { desc, eq, and, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import { kcAdmin } from "@/lib/keycloak/admin";
import { readKeycloakConfig } from "@/lib/keycloak/config";

/** Every villager_sites row, newest first. */
export async function listVillagerSites() {
  return db
    .select()
    .from(schema.villagerSites)
    .orderBy(desc(schema.villagerSites.createdAt));
}

/**
 * Every live member with a derived 2FA-status indicator, session count, last admin reset and the
 * sites they are tied to (t495 platform-wide directory).
 */
export async function listMemberUsers() {
  // passkeyCount RETIRED with the local stack (F19, 2026-07-03): Keycloak
  // owns credentials now. kcLinked (keycloak_sub set) is the row-level
  // signal; per-user credential detail lives on the Keycloak HCM tile.
  const sessionCounts = db
    .select({
      userId: schema.memberSessions.userId,
      count: sql<number>`count(*)::int`.as("session_count"),
    })
    .from(schema.memberSessions)
    .groupBy(schema.memberSessions.userId)
    .as("session_counts");

  const lastResets = db
    .select({
      targetId: schema.adminAuditLog.targetId,
      lastResetAt: sql<Date>`max(${schema.adminAuditLog.createdAt})`.as("last_reset_at"),
    })
    .from(schema.adminAuditLog)
    .where(
      and(
        eq(schema.adminAuditLog.action, "member_2fa_reset"),
        eq(schema.adminAuditLog.targetType, "member_user"),
      ),
    )
    .groupBy(schema.adminAuditLog.targetId)
    .as("last_resets");

  const rows = await db
    .select({
      id: schema.members.id,
      email: schema.members.email,
      name: schema.members.name,
      totpEnrolledAt: schema.members.totpEnrolledAt,
      recoveryCodesRemaining: sql<number>`coalesce(array_length(${schema.members.recoveryCodesHash}, 1), 0)::int`,
      lastLoginAt: schema.members.lastLoginAt,
      createdAt: schema.members.createdAt,
      kcLinked: sql<boolean>`(${schema.members.keycloakSub} is not null)`,
      sessionCount: sql<number>`coalesce(${sessionCounts.count}, 0)::int`,
      lastResetAt: lastResets.lastResetAt,
      // t495 — the platform-wide directory: rank inputs + every site the person is tied to.
      username: schema.members.username,
      role: schema.members.role,
      golden: sql<boolean>`"members"."golden"`,
      sites: sql<Array<{ site: string; tie: string }>>`coalesce((
        SELECT json_agg(json_build_object('site', coalesce(vs.custom_domain, vs.domain, vs.subdomain), 'tie', t.tie) ORDER BY t.tie)
          FROM (
            SELECT v.site_id, 'owner' AS tie FROM villager v WHERE v.member_id = ${schema.members.id} AND v.status = 'active'
            UNION ALL
            SELECT c.site_id, CASE WHEN c.is_staff THEN 'staff' ELSE 'customer' END
              FROM villager_clients c WHERE c.member_id = ${schema.members.id} AND c.status = 'active'
          ) t JOIN villager_sites vs ON vs.id = t.site_id
      ), '[]'::json)`,
    })
    .from(schema.members)
    .leftJoin(sessionCounts, eq(sessionCounts.userId, schema.members.id))
    // admin_audit_log.target_id is text; members.id is uuid. Cast to uuid
    // for the join (the subquery already filters targetType='member_user', so
    // every target_id here is a member uuid string).
    .leftJoin(lastResets, eq(sql`${lastResets.targetId}::uuid`, schema.members.id))
    .where(sql`${schema.members.deletedAt} IS NULL`)
    .orderBy(desc(schema.members.createdAt));

  return rows;
}

const MEMBER_AUTH_ACTIONS = ["member_2fa_reset"] as const;

/** admin_audit_log member-auth actions, newest-first, in the AuditLogTimeline row shape. */
export async function listMemberAuthAuditFeed(limit: number) {
  const rows = await db
    .select({
      id: schema.adminAuditLog.id,
      createdAt: schema.adminAuditLog.createdAt,
      action: schema.adminAuditLog.action,
      targetType: schema.adminAuditLog.targetType,
      targetId: schema.adminAuditLog.targetId,
      note: schema.adminAuditLog.note,
      after: schema.adminAuditLog.after,
      actorUserId: schema.adminAuditLog.actorUserId,
    })
    .from(schema.adminAuditLog)
    .where(
      and(
        inArray(schema.adminAuditLog.action, MEMBER_AUTH_ACTIONS as unknown as string[]),
        eq(schema.adminAuditLog.targetType, "member_user"),
      ),
    )
    .orderBy(desc(schema.adminAuditLog.createdAt))
    .limit(limit);

  const shaped = rows.map((r) => {
    const after = (r.after ?? {}) as { passkeysDeleted?: number; sessionsDeleted?: number };
    const detailParts: string[] = [];
    if (typeof after.passkeysDeleted === "number") detailParts.push(`${after.passkeysDeleted} passkeys`);
    if (typeof after.sessionsDeleted === "number") detailParts.push(`${after.sessionsDeleted} sessions`);
    return {
      id: r.id,
      ts: r.createdAt.toISOString(),
      kind: r.action,
      label: r.action.replaceAll("_", " "),
      detail: r.note ?? (detailParts.length > 0 ? detailParts.join(" · ") : null),
      ip: null,
      by: r.actorUserId,
      outcome: "ok",
    };
  });

  return shaped;
}

export type ResetMember2faResult =
  | { error: "not_found" | "email_mismatch" | "kc_unconfigured" | "kc_failed" }
  | { kcCredentialsDeleted: number; kcEnrollmentEmailSent: boolean; sessionsDeleted: number };

/**
 * Admin-mediated credential recovery: Keycloak credentials + SSO sessions + enrollment email FIRST
 * (bail before local state if the IdP fails), then TOTP/recovery codes and local sessions with the
 * audit row in one transaction. `confirmEmail` must match the target's email.
 */
export async function resetMember2fa(
  id: string,
  confirmEmail: string,
  actorUserId: string,
  username: string,
): Promise<ResetMember2faResult> {
  const targetRows = await db
    .select()
    .from(schema.members)
    .where(eq(schema.members.id, id))
    .limit(1);
  const target = targetRows[0];
  if (!target) {
    return { error: "not_found" };
  }
  if (target.email.toLowerCase() !== confirmEmail) {
    return { error: "email_mismatch" };
  }

  const before = {
    hadTotp: target.totpSecret !== null,
    totpEnrolledAt: target.totpEnrolledAt,
    recoveryCodesRemaining: target.recoveryCodesHash.length,
    kcLinked: target.keycloakSub !== null,
  };

  // 1) Keycloak side FIRST (not transactional with the DB — if the IdP is
  //    unreachable we bail before touching local state, so a half-reset can't
  //    strand the member). Wipe credentials, end SSO sessions, re-send the
  //    enrollment email so they can re-enroll.
  let kcCredentialsDeleted = 0;
  let kcEnrollmentEmailSent = false;
  if (target.keycloakSub) {
    if (!kcAdmin) {
      return { error: "kc_unconfigured" };
    }
    try {
      const creds = await kcAdmin.listCredentials(target.keycloakSub);
      for (const c of creds) {
        if (await kcAdmin.deleteCredential(target.keycloakSub, c.id)) {
          kcCredentialsDeleted += 1;
        }
      }
      await kcAdmin.logoutAllSessions(target.keycloakSub);
      const { enrollmentEmail } = readKeycloakConfig();
      kcEnrollmentEmailSent = await kcAdmin.sendEnrollmentEmail({
        sub: target.keycloakSub,
        clientId: enrollmentEmail.clientId,
        redirectUri: enrollmentEmail.redirectUri,
        lifespanSeconds: Math.floor(enrollmentEmail.lifespanHours * 3600),
      });
    } catch {
      return { error: "kc_failed" };
    }
  }

  // 2+3) Local state, atomically, with the audit row.
  const result = await db.transaction(async (tx) => {
    await tx
      .update(schema.members)
      .set({
        totpSecret: null,
        totpEnrolledAt: null,
        recoveryCodesHash: [],
        updatedAt: new Date(),
      })
      .where(eq(schema.members.id, id));

    const deletedSessions = await tx
      .delete(schema.memberSessions)
      .where(eq(schema.memberSessions.userId, id))
      .returning({ sessionToken: schema.memberSessions.sessionToken });

    const after = {
      kcCredentialsDeleted,
      kcEnrollmentEmailSent,
      sessionsDeleted: deletedSessions.length,
    };

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "member_2fa_reset",
      targetType: "member_user",
      targetId: id,
      before,
      after,
      note: `Reset by Office admin ${username} for ${target.email}`,
    });

    return after;
  });

  return result;
}
