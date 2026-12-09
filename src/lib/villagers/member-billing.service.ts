// Member billing INTENT — the operator's onboarding decisions for a member (public.member_billing),
// written by /api/admin/villagers/member-billing. Moves NO money and creates NO Stripe objects;
// the billing engine (tgv.com) reads this table as the contract. Raw SQL via db.execute(); audit
// via schema.adminAuditLog. Moved out of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

type BillingSnapshot = {
  plan_interval: string | null;
  charge_start_at: string | Date | null;
  custom_amount_cents: number | null;
  waiver_until: string | Date | null;
  notify_to_pay: boolean;
};

export type MemberBillingIntent = {
  planInterval: "monthly" | "yearly" | null;
  chargeStartAt: string | null;
  customAmountCents: number | null;
  waiverUntil: string | null;
  notifyToPay: boolean;
};

/** Upsert a member's billing intent + write the audit row, in one transaction. */
export async function setMemberBillingIntent(
  memberId: string,
  { planInterval, chargeStartAt, customAmountCents, waiverUntil, notifyToPay }: MemberBillingIntent,
  gate: { username: string },
  actorUserId: string,
): Promise<{ ok: true }> {
  return db.transaction(async (tx) => {
    const prevRes = await tx.execute(sql`
      SELECT plan_interval, charge_start_at, custom_amount_cents,
             waiver_until, notify_to_pay
      FROM public.member_billing WHERE member_id = ${memberId}
    `);
    const before =
      ((prevRes as unknown as { rows?: BillingSnapshot[] }).rows ?? [])[0] ?? null;

    await tx.execute(sql`
      INSERT INTO public.member_billing
        (member_id, plan_interval, charge_start_at, custom_amount_cents,
         waiver_until, notify_to_pay, updated_by, updated_at)
      VALUES
        (${memberId}, ${planInterval}, ${chargeStartAt}::timestamptz,
         ${customAmountCents}::integer, ${waiverUntil}::timestamptz,
         ${notifyToPay}, ${gate.username}, now())
      ON CONFLICT (member_id) DO UPDATE SET
        plan_interval       = EXCLUDED.plan_interval,
        charge_start_at     = EXCLUDED.charge_start_at,
        custom_amount_cents = EXCLUDED.custom_amount_cents,
        waiver_until        = EXCLUDED.waiver_until,
        notify_to_pay       = EXCLUDED.notify_to_pay,
        updated_by          = EXCLUDED.updated_by,
        updated_at          = now()
    `);

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "member.billing_intent_set",
      targetType: "member_user",
      targetId: memberId,
      before: before ?? {},
      after: {
        planInterval,
        chargeStartAt,
        customAmountCents,
        waiverUntil,
        notifyToPay,
      },
      note: `Member billing intent set by Office admin ${gate.username}`,
    });

    return { ok: true as const };
  });
}
