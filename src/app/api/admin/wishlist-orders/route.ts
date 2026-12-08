// /api/admin/wishlist-orders — the fulfilment queue for wishlist "Add to cart" purchases (Gio 2026-11-23,
// @tgv/module-wishlist): a visitor paid TGV for an item on someone's wishlist; staff order it from the
// store and ship it to the list owner.
//
//   GET   every paid TGV order, newest first, with what to buy (item, store link, quantity, price paid).
//   POST  { id, status: new|ordered|shipped|done, tracking?, note? }   move an order along.
//
// Reads tgv_db DIRECTLY (wishlist_* tables granted to tgv_app by tgv.com 0278). The ship-to address is
// sealed with tgv.com's key, so it is opened on tgv.com: each row links to /api/admin/wishlist-order
// there (TGV admins). STAFF ONLY (requireStaff); every move writes an admin_audit_log row.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { resolveAdminActorId } from "@/lib/admin-actor";
import {
  STATUSES,
  getWishlistOrderState,
  listWishlistOrders,
  moveWishlistOrder,
} from "@/lib/wishlist/orders.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json(await listWishlistOrders());
  } catch (e) {
    return NextResponse.json({ error: "read_failed", detail: String((e as Error)?.message ?? e).slice(0, 300) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { id?: unknown; status?: unknown; tracking?: unknown; note?: unknown } | null;
  const id = typeof body?.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id) ? body.id : null;
  const status = STATUSES.find((s) => s === body?.status) ?? null;
  if (!id || !status) return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  const tracking = typeof body?.tracking === "string" ? body.tracking.trim().slice(0, 120) || null : null;
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 1000) : "";

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });
  const before = await getWishlistOrderState(id);
  if (!before) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await moveWishlistOrder(id, status, tracking, note, before as Record<string, unknown>, actorUserId, gate);
  return NextResponse.json({ ok: true });
}
