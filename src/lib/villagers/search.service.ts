// Villagers pickers — operator search of members and of tenant deployments (villager_sites), for
// /api/admin/villagers/members and /api/admin/villagers/tenants. Raw SQL (members lives in
// @tgv/module-registry, not Office's drizzle schema — avoids the cross-bundle is(Column) crash).
// Moved out of the routes verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

/** Up to 25 members whose email or name matches `like` (an ILIKE pattern). */
export async function searchMembers(like: string) {
  const res = await db.execute(sql`
    select id, email, name, role
      from members
     where email ilike ${like} or coalesce(name, '') ilike ${like}
     order by coalesce(last_login_at, created_at) desc nulls last
     limit 25
  `);
  return res.rows;
}

/** Up to 25 tenant deployments whose name or domain matches `like` (an ILIKE pattern). */
export async function searchTenants(like: string) {
  const res = await db.execute(sql`
    select id, client_name, domain, env, stripe_mode, connected_account_id,
           contact->>'email' as contact_email
      from villager_sites
     where client_name ilike ${like} or domain ilike ${like}
     order by created_at desc
     limit 25
  `);
  return res.rows;
}
