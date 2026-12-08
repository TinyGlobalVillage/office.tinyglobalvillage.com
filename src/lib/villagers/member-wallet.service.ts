// Member wallet — a member's 3-bucket token balances, both lanes (live + test), for
// /api/admin/villagers/member-wallet. Reads tgv_db `token_ledger` directly (raw SQL — tgv.com-owned
// table, not in Office's schema). Balance = SUM(delta) per (env, bucket). Read-only. Money surface:
// moved out of the route strictly verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

const zero = () => ({ cash: 0, available: 0, retainer: 0 });

export type WalletBalances = Record<"live" | "test", { cash: number; available: number; retainer: number }>;

export async function getMemberWalletBalances(memberId: string): Promise<WalletBalances> {
  const res = await db.execute(sql`
    select env, bucket, coalesce(sum(delta), 0)::int as sum
      from token_ledger
     where member_id = ${memberId}
     group by env, bucket
  `);

  const balances: Record<"live" | "test", { cash: number; available: number; retainer: number }> = {
    live: zero(),
    test: zero(),
  };
  for (const r of res.rows as Array<{ env: string; bucket: string; sum: number }>) {
    const lane = r.env === "test" ? "test" : "live";
    if (r.bucket === "cash" || r.bucket === "available" || r.bucket === "retainer") {
      balances[lane][r.bucket] = Number(r.sum) || 0;
    }
  }
  return balances;
}
