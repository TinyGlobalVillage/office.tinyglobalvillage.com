// GET /api/admin/villagers/member-wallet?memberId=<uuid> — a member's 3-bucket token balances,
// both lanes (live + test), for the Villagers Member Wallet screen.
//
// Reads tgv_db `token_ledger` directly (raw SQL — tgv.com-owned table, not in Office's schema;
// mirrors the cash-out queue route). Balance = SUM(delta) per (env, bucket). Operator-only.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getMemberWalletBalances } from "@/lib/villagers/member-wallet.service";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const memberId = (new URL(req.url).searchParams.get("memberId") ?? "").trim();
  if (!UUID_RE.test(memberId)) {
    return NextResponse.json({ error: "memberId must be a uuid" }, { status: 400 });
  }

  const balances = await getMemberWalletBalances(memberId);
  return NextResponse.json({ memberId, balances });
}
