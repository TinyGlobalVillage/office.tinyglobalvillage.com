// Tenant list for the "Request Tenant Access" picker (admin-mutation-consent / villager-dashboard-canon
// P6). Moved out of api/admin/consent/tenants/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

/** Members (tenants) from tgv_db, by name, capped at 200. */
export async function listConsentTenants() {
  const res = await db.execute(sql`
    select id, coalesce(client_name, domain, 'Tenant') as name, deploy_status
      from villager_sites
     order by coalesce(client_name, domain) asc
     limit 200`);
  return res.rows;
}
