// GET /api/admin/villagers/ecosystem-analytics?env=live — an ANONYMIZED roll-up of the whole TGV
// token + money economy, for the Villagers Ecosystem Analytics tile.
//
// Every figure here is an AGGREGATE (sum / count / distinct-count) over tgv_db `token_ledger` and
// `withdrawals` — no member_id, email, or name ever leaves this route. That's the "anonymized
// ecosystem roll-up" contract: an operator sees the shape of the economy (tokens in circulation,
// gift volume, referral rewards, service payments, cash paid out), never an individual's wallet.
//
// Reads tgv_db directly (raw SQL — tgv.com-owned tables, not in Office's schema; mirrors the
// member-wallet + cash-out queue routes). Operator-only (requireAdmin). Lane-scoped (live | test).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getEcosystemAnalytics } from "@/lib/villagers/ecosystem-analytics.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const env = new URL(req.url).searchParams.get("env") === "test" ? "test" : "live";

  return NextResponse.json(await getEcosystemAnalytics(env));
}
