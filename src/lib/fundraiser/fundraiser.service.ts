// Staff view of every fundraiser on tgv.com (Fundraiser tile): the list with totals, and the
// staff close / lift. Reads tgv_db DIRECTLY (shared with tgv.com; fundraiser_* tables granted to
// tgv_app). Send-to addresses are sealed with a key only tgv.com holds and are never read here.
// Moved out of api/admin/fundraiser/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

const tgvBase = () => (process.env.TGV_BASE_URL ?? "https://tinyglobalvillage.com").replace(/\/$/, "");

/** The beta switch's state, one row per fundraiser (newest live first), and the totals. */
export async function listFundraisers() {
  const flag = (await db.execute(sql`select state from public.platform_feature_flags where feature_key = 'fundraiser'`)).rows[0] as { state?: string } | undefined;
  // What a received item counts for is the coordinator's value: cost new + tax, plus shipping when
  // the donor covered it — once per item, the same rule as the meter in @tgv/module-fundraiser/core.
  const rows = (
    await db.execute(sql`
      select f.id, f.slug, f.title, f.status, f.currency, f.ends_at, f.created_at, f.closed_by_staff,
             m.name as coordinator_name, m.email as coordinator_email,
             f.cash_goal_cents + coalesce(i.need_cents, 0) as goal_cents,
             coalesce(i.items, 0) as items,
             coalesce(g.cash_cents, 0) as cash_cents,
             coalesce(g.fee_cents, 0) as fee_cents,
             coalesce(k.in_kind_cents, 0) as in_kind_cents,
             coalesce(k.received, 0) as received,
             coalesce(g.waiting, 0) as waiting,
             coalesce(g.on_the_way, 0) as on_the_way
        from public.fundraisers f
        join public.members m on m.id = f.member_id
        left join lateral (
          select count(*)::int as items,
                 sum(cost_new_cents + coalesce(shipping_cents, 0) + tax_cents)::bigint as need_cents
            from public.fundraiser_items where fundraiser_id = f.id
        ) i on true
        left join lateral (
          select sum(amount_cents) filter (where status = 'paid' and kind in ('cash', 'shipping'))::bigint as cash_cents,
                 sum(fee_cents) filter (where status = 'paid' and kind in ('cash', 'shipping'))::bigint as fee_cents,
                 count(*) filter (where status = 'offered')::int as waiting,
                 count(*) filter (where status in ('accepted', 'accepted_end', 'shipped'))::int as on_the_way
            from public.fundraiser_gifts where fundraiser_id = f.id
        ) g on true
        left join lateral (
          select count(*)::int as received,
                 sum(x.cost_new_cents + x.tax_cents + case when x.pays_shipping then coalesce(x.shipping_cents, 0) else 0 end)::bigint as in_kind_cents
            from (
              select distinct on (it.id) it.cost_new_cents, it.tax_cents, it.shipping_cents, gf.pays_shipping
                from public.fundraiser_gifts gf
                join public.fundraiser_items it on it.id = gf.item_id
               where gf.fundraiser_id = f.id and gf.kind in ('item', 'lend') and gf.status = 'received'
               order by it.id, gf.received_at
            ) x
        ) k on true
       order by (f.status = 'live') desc, f.updated_at desc
       limit 500
    `)
  ).rows as Record<string, unknown>[];

  const n = (v: unknown) => Number(v ?? 0);
  const fundraisers = rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    status: String(r.status),
    currency: String(r.currency),
    endsAt: r.ends_at ? new Date(r.ends_at as string).toISOString() : null,
    createdAt: new Date(r.created_at as string).toISOString(),
    closedByStaff: (r.closed_by_staff as string | null) ?? null,
    coordinator: { name: String(r.coordinator_name ?? ""), email: String(r.coordinator_email ?? "") },
    goalCents: n(r.goal_cents),
    cashCents: n(r.cash_cents),
    feeCents: n(r.fee_cents),
    inKindCents: n(r.in_kind_cents),
    items: n(r.items),
    received: n(r.received),
    waiting: n(r.waiting),
    onTheWay: n(r.on_the_way),
    url: `${tgvBase()}/en/fundraiser/${String(r.slug)}`,
  }));
  const totals = {
    fundraisers: fundraisers.length,
    live: fundraisers.filter((f) => f.status === "live").length,
    cashCents: fundraisers.reduce((s, f) => s + f.cashCents, 0),
    feeCents: fundraisers.reduce((s, f) => s + f.feeCents, 0),
    inKindCents: fundraisers.reduce((s, f) => s + f.inKindCents, 0),
    received: fundraisers.reduce((s, f) => s + f.received, 0),
    waiting: fundraisers.reduce((s, f) => s + f.waiting, 0),
  };
  return { flag: flag?.state ?? "on", totals, fundraisers };
}

type FundraiserHold = { status: string; closed_by_staff: string | null };

/**
 * Staff-close a fundraiser (`close: true`) or lift that hold (`close: false`), audited. Closing holds
 * it closed; lifting only removes the hold — the coordinator decides when to reopen. Null when the
 * fundraiser doesn't exist.
 */
export async function setFundraiserStaffClose(
  id: string,
  close: boolean,
  actorUserId: string,
  username: string,
): Promise<FundraiserHold | null> {
  const before = (await db.execute(sql`select status, closed_by_staff from public.fundraisers where id = ${id}::uuid`)).rows[0] as
    | FundraiserHold
    | undefined;
  if (!before) return null;

  // Closing holds it closed; lifting only removes the hold — the coordinator decides when to reopen.
  const after = (
    close
      ? await db.execute(sql`update public.fundraisers set status = 'closed', closed_by_staff = ${username}, updated_at = now() where id = ${id}::uuid returning status, closed_by_staff`)
      : await db.execute(sql`update public.fundraisers set closed_by_staff = null, updated_at = now() where id = ${id}::uuid returning status, closed_by_staff`)
  ).rows[0] as FundraiserHold;

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: close ? "fundraiser.staff_close" : "fundraiser.staff_close_lifted",
    targetType: "fundraiser",
    targetId: id,
    before: before as unknown as Record<string, unknown>,
    after: after as unknown as Record<string, unknown>,
    note: `${close ? "Staff-closed" : "Staff close lifted on"} fundraiser — by ${username}`,
  });
  return after;
}
