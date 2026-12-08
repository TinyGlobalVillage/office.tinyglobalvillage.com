// Guest → member claim path (F20) — the operator services behind /api/villagers/guest-claims:
// guest customers (customer_member_id IS NULL) with their last-claim status, read straight off the
// shared tables, and issuing a claim link via tgv.com's internal endpoint (tgv.com owns the claim
// engine + branded mail transport). Moved out of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

const TGV_ORIGIN = "https://tinyglobalvillage.com";

/** Up to 200 guest customers, newest first, with their latest claim link. */
export async function listGuestCustomers() {
  const rows = await db.execute(sql`
    SELECT c.id, c.status, c.first_purchase_at, c.created_at,
           vs.domain AS seller_domain,
           gc.created_at AS last_claim_sent_at,
           gc.claimed_at
      FROM customers c
      LEFT JOIN villager_sites vs ON vs.id = c.seller_site_id
      LEFT JOIN LATERAL (
        SELECT created_at, claimed_at FROM guest_claims
         WHERE customer_id = c.id ORDER BY created_at DESC LIMIT 1
      ) gc ON true
     WHERE c.customer_member_id IS NULL
     ORDER BY c.created_at DESC
     LIMIT 200`);
  return rows.rows;
}

/** Ask tgv.com to issue + email a claim link. */
export async function issueGuestClaim(
  customerId: string,
  email: string,
  createdBy: string | null,
): Promise<{ ok: boolean; error: string | null }> {
  let ok = false;
  let error: string | null = null;
  try {
    const res = await fetch(`${TGV_ORIGIN}/api/internal/send-guest-claim/`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": process.env.INTERNAL_API_SECRET ?? "",
      },
      body: JSON.stringify({ customerId, email, createdBy }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    ok = res.ok && data.ok === true;
    if (!ok) error = data.error ?? `http_${res.status}`;
  } catch {
    error = "tgv_unreachable";
  }
  return { ok, error };
}
