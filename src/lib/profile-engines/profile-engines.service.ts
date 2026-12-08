// Profile-engine grants (plan 31/32): tick or untick one member's bespoke Profile tab and audit it.
// The site is DERIVED from the catalog by the caller, never accepted from the client;
// setMemberEngineGrant checks the catalog again. Moved out of api/admin/profile-engines/route.ts
// verbatim (t359, split-rules R7).
import "server-only";
import { pgPool } from "@/lib/pg-pool";
import { db, schema } from "@/lib/db-drizzle";
import { setMemberEngineGrant } from "@tgv/module-dashboard/profile-engines/grants";

/** Write the grant (and refusionist's member_orakle_prefs for cospro, via grants.ts), then audit it. */
export async function setProfileEngineGrant(
  input: { memberId: string; engine: string; site: string; enabled: boolean },
  actorUserId: string,
  username: string,
) {
  const { memberId, engine, site, enabled } = input;
  const res = await setMemberEngineGrant(pgPool, {
    memberId,
    engine,
    site,
    enabled,
    actor: username,
  });
  if (!res.ok) return res;

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: enabled ? "platform.profile_engine_grant" : "platform.profile_engine_revoke",
    targetType: "profile_engine",
    targetId: `${engine}:${memberId}`,
    before: { enabled: !enabled },
    after: { enabled },
    note: `Profile engine '${engine}' (${site}) ${enabled ? "granted to" : "revoked from"} member ${memberId} by ${username}`,
  });

  return res;
}
