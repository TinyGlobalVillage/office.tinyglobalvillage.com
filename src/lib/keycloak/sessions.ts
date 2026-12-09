// Sign-out-everywhere for one Keycloak user: ends every Keycloak SSO session AND revokes the
// shared public-schema member_sessions rows (the cookie tgv.com + Office validate). Tenant-schema
// session replicas are outside Office's DB grants; with the SSO session gone those apps mint no
// NEW sessions. Backs /api/hardening/keycloak/users/[id]/logout-all. Moved out of the route
// verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";
import type { kcAdmin } from "@/lib/keycloak/admin";

/** kcOk = Keycloak ended the SSO sessions; localRevoked = rows deleted, -1 = local revoke failed. */
export async function logoutAllSessionsEverywhere(
  kc: NonNullable<typeof kcAdmin>,
  id: string,
): Promise<{ kcOk: boolean; localRevoked: number }> {
  const kcOk = await kc.logoutAllSessions(id);

  // Local revoke — raw SQL (registry tables via Drizzle select crash under
  // Turbopack; raw execute is the house idiom for them).
  let localRevoked = 0;
  try {
    const res = await db.execute(
      sql`DELETE FROM member_sessions WHERE user_id IN
          (SELECT id FROM members WHERE keycloak_sub = ${id})`,
    );
    localRevoked = res.rowCount ?? 0;
  } catch {
    localRevoked = -1; // signalled to the UI as "local revoke failed"
  }
  return { kcOk, localRevoked };
}
