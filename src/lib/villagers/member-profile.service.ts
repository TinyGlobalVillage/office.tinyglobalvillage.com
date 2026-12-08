// Member profile — the operator's read of ONE member (villager) for
// /api/admin/villagers/member-profile: members core, the member's tenants (villager +
// villager_clients → villager_sites, with per-site Yellow Pages founding status) and the
// member_billing operator-intent row. Read-only; raw SQL via db.execute() (cross-bundle
// is(Column) — memory feedback_drizzle_turbopack_select_fields). Moved out of the route
// verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

export type MemberRow = {
  id: string;
  email: string;
  name: string | null;
  role: string | null;
  username: string | null;
  created_at: string | Date;
  last_login_at: string | Date | null;
};
export type SiteRow = {
  id: string;
  client_name: string | null;
  domain: string | null;
  tier: string | null;
  deploy_status: string | null;
  junction_role: string | null;
  junction_status: string | null;
  founding_active: boolean;
};
export type BillingRow = {
  plan_interval: string | null;
  charge_start_at: string | Date | null;
  custom_amount_cents: number | null;
  waiver_until: string | Date | null;
  notify_to_pay: boolean;
  updated_at: string | Date | null;
  updated_by: string | null;
};

/** The member core row, or null when no member has this id. */
export async function getProfileMember(memberId: string): Promise<MemberRow | null> {
  const memberRes = await db.execute(sql`
    SELECT id::text AS id, email, name, role, username, created_at, last_login_at
    FROM public.members
    WHERE id = ${memberId}
  `);
  const member =
    ((memberRes as unknown as { rows?: MemberRow[] }).rows ?? [])[0] ?? null;
  return member;
}

/** The member's sites + billing intent (null until set). */
export async function getProfileSitesAndBilling(
  memberId: string,
): Promise<{ sites: SiteRow[]; billing: BillingRow | null }> {
  const sitesRes = await db.execute(sql`
    SELECT m.id::text                                        AS id,
           m.client_name                                     AS client_name,
           m.domain                                          AS domain,
           m.tier                                            AS tier,
           m.deploy_status                                   AS deploy_status,
           j.role                                            AS junction_role,
           j.status                                          AS junction_status,
           (f.site_id IS NOT NULL AND f.revoked_at IS NULL) AS founding_active
    FROM (
      SELECT member_id, site_id, 'owner' AS role, status, created_at FROM public.villager
      UNION ALL
      SELECT member_id, site_id,
             CASE WHEN is_staff THEN 'staff' ELSE 'customer' END AS role,
             status, created_at
      FROM public.villager_clients
    ) j
    JOIN public.villager_sites m ON m.id = j.site_id
    LEFT JOIN public.yellow_pages_founding_members f ON f.site_id = m.id
    WHERE j.member_id = ${memberId}
    ORDER BY m.created_at ASC
  `);
  const sites = (sitesRes as unknown as { rows?: SiteRow[] }).rows ?? [];

  const billingRes = await db.execute(sql`
    SELECT plan_interval, charge_start_at, custom_amount_cents,
           waiver_until, notify_to_pay, updated_at, updated_by
    FROM public.member_billing
    WHERE member_id = ${memberId}
  `);
  const billing =
    ((billingRes as unknown as { rows?: BillingRow[] }).rows ?? [])[0] ?? null;

  return { sites, billing };
}
