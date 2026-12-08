// Wishlist fulfilment queue (@tgv/module-wishlist) — paid TGV wishlist orders read straight off
// tgv_db (wishlist_* tables granted to tgv_app by tgv.com 0278) and moved along by staff, each move
// writing an admin_audit_log row. Backs /api/admin/wishlist-orders. Moved out of the route verbatim
// (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

const tgvBase = () => (process.env.TGV_BASE_URL ?? "https://tinyglobalvillage.com").replace(/\/$/, "");
export const STATUSES = ["new", "ordered", "shipped", "done"] as const;
export type Status = (typeof STATUSES)[number];

/** Every paid TGV order, newest first, with what to buy + per-status totals. Throws on read failure. */
export async function listWishlistOrders() {
  const rows = (
    await db.execute(sql`
      select c.id, c.quantity, c.amount_cents, c.fee_cents, c.currency, c.env, c.fulfil_status, c.tracking_number, c.staff_note,
             c.purchased_at, c.buyer_name, c.buyer_email, c.note,
             i.name as item, i.source_url, i.store_name, i.image_url,
             w.title as list_title, w.slug as list_slug, m.name as owner_name, m.email as owner_email
        from public.wishlist_claims c
        join public.wishlist_items i on i.id = c.item_id
        join public.wishlists w on w.id = c.wishlist_id
        join public.members m on m.id = w.member_id
       where c.kind = 'tgv' and c.status = 'purchased'
       order by (c.fulfil_status = 'done'), c.purchased_at desc
       limit 300`)
  ).rows as Record<string, unknown>[];
  const base = tgvBase();
  const orders = rows.map((r) => ({
    id: String(r.id),
    status: (r.fulfil_status as Status) ?? "new",
    quantity: Number(r.quantity),
    amountCents: Number(r.amount_cents),
    feeCents: Number(r.fee_cents),
    currency: String(r.currency),
    test: r.env === "test",
    tracking: (r.tracking_number as string) ?? "",
    staffNote: String(r.staff_note ?? ""),
    purchasedAt: r.purchased_at ? new Date(r.purchased_at as string).toISOString() : null,
    buyer: { name: String(r.buyer_name ?? ""), email: String(r.buyer_email ?? ""), note: String(r.note ?? "") },
    item: { name: String(r.item), sourceUrl: (r.source_url as string) ?? null, store: String(r.store_name ?? ""), imageUrl: (r.image_url as string) ?? null },
    list: { title: String(r.list_title), url: `${base}/en/wishlist/${r.list_slug}` },
    owner: { name: String(r.owner_name ?? ""), email: String(r.owner_email ?? "") },
    addressUrl: `${base}/api/admin/wishlist-order?id=${r.id}`,
  }));
  const count = (s: Status) => orders.filter((o) => o.status === s).length;
  return { orders, totals: { new: count("new"), ordered: count("ordered"), shipped: count("shipped"), done: count("done") } };
}

/** The order's current fulfilment fields, or undefined when it is not a purchased TGV order. */
export async function getWishlistOrderState(id: string) {
  return (await db.execute(sql`select fulfil_status, tracking_number, staff_note from public.wishlist_claims where id = ${id}::uuid and kind = 'tgv' and status = 'purchased'`)).rows[0];
}

/** Move an order to `status` and write the audit row. */
export async function moveWishlistOrder(
  id: string,
  status: Status,
  tracking: string | null,
  note: string,
  before: Record<string, unknown>,
  actorUserId: string,
  gate: { username: string },
): Promise<void> {
  const after = (
    await db.execute(sql`update public.wishlist_claims set fulfil_status = ${status}, tracking_number = ${tracking}, staff_note = ${note}, updated_at = now()
                          where id = ${id}::uuid returning fulfil_status, tracking_number, staff_note`)
  ).rows[0];
  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: "wishlist.order_status",
    targetType: "wishlist_claim",
    targetId: id,
    before,
    after: after as Record<string, unknown>,
    note: `Wishlist order → ${status} — by ${gate.username}`,
  });
}
