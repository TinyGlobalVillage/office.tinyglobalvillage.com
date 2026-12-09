// Member saved cards — operator view of a member's payment_methods for
// /api/admin/villagers/payment-methods. Resolves member → legacy card store inside tgv_db:
//   public.members.email  →  public.users (email bridge)  →  public.payment_methods
// DISPLAY ONLY (brand + last4; full PAN is never stored); no money moves here. Read-only; raw SQL
// via db.execute(). Money surface: moved out of the route strictly verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

type CardRow = {
  id: string;
  brand: string | null;
  last4: string | null;
  exp_month: number | null;
  exp_year: number | null;
  cardholder_name: string | null;
  is_default: boolean;
  charge_authorized_at: string | Date | null;
};

export async function listMemberCards(memberId: string) {
  const res = await db.execute(sql`
    SELECT pm.id::text            AS id,
           pm.brand               AS brand,
           pm.last4               AS last4,
           pm.exp_month           AS exp_month,
           pm.exp_year            AS exp_year,
           pm.cardholder_name     AS cardholder_name,
           pm.is_default          AS is_default,
           pm.charge_authorized_at AS charge_authorized_at
    FROM public.members mu
    JOIN public.users u            ON lower(u.email) = lower(mu.email)
    JOIN public.payment_methods pm ON pm.user_id = u.id
    WHERE mu.id = ${memberId}
    ORDER BY pm.is_default DESC, pm.created_at ASC
  `);
  const rows = (res as unknown as { rows?: CardRow[] }).rows ?? [];
  const cards = rows.map((r) => ({
    id: r.id,
    brand: r.brand,
    last4: r.last4,
    expMonth: r.exp_month,
    expYear: r.exp_year,
    cardholderName: r.cardholder_name,
    isDefault: r.is_default,
    // ISO string when authorized, null = "needs authorization" (can't be charged).
    chargeAuthorizedAt: r.charge_authorized_at
      ? new Date(r.charge_authorized_at).toISOString()
      : null,
  }));

  return cards;
}
