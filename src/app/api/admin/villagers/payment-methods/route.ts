// /api/admin/villagers/payment-methods — operator view of a member's saved cards.
//
// GET ?memberId=<uuid>
//   → { ok, cards: [{ id, brand, last4, expMonth, expYear, cardholderName, isDefault,
//        chargeAuthorizedAt }], hasCards }
//   chargeAuthorizedAt (null = "needs authorization") gates the operator "Charge saved card" action.
//
// Resolves the platform member → legacy card store entirely inside tgv_db:
//   public.members.email  →  public.users (email bridge)  →  public.payment_methods
// (the same email bridge the HQ members modal uses; payment_methods is keyed on the
// legacy users.id, not members.id).
//
// DISPLAY ONLY: brand + last4 are all that exist (full PAN is never stored). No money
// moves here — charging a saved card is a separate, explicitly-gated operator action.
// Read-only; raw SQL via db.execute() (cross-bundle is(Column) — memory
// feedback_drizzle_turbopack_select_fields). requireAdmin guards it.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listMemberCards } from "@/lib/villagers/payment-methods.service";

export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const memberId = (
    new URL(req.url).searchParams.get("memberId") ?? ""
  ).trim();
  if (!UUID_RE.test(memberId)) {
    return NextResponse.json(
      { ok: false, error: "memberId must be a uuid" },
      { status: 400 },
    );
  }

  const cards = await listMemberCards(memberId);

  return NextResponse.json({ ok: true, cards, hasCards: cards.length > 0 });
}
