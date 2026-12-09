// Member cash-out queue — the shared tgv_db `withdrawals` table read DIRECTLY for
// /api/admin/wallet/queue (resilient if tgv.com is down). READ-ONLY: queue transitions reverse the
// cash ledger and run tgv.com's engine, never here. `withdrawals` is tgv.com-only (not in Office's
// drizzle schema), so raw db.execute(sql). Money surface: moved out of the route strictly verbatim
// (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

/** Withdrawals newest first; `statuses` null = every status. */
export async function listWithdrawals(statuses: string[] | null, limit: number) {
  // Build the IN list explicitly via sql.join — embedding a JS array directly in a drizzle sql
  // template renders a tuple, not a parameter list (feedback_drizzle_sql_template_arrays_enums).
  const where = statuses
    ? sql`where status in (${sql.join(statuses.map((s) => sql`${s}`), sql`, `)})`
    : sql``;

  const res = await db.execute(sql`
    select id, member_id, env, amount_tokens, amount_cents, status, rail,
           external_ref, note, requested_at, updated_at
      from withdrawals
      ${where}
     order by requested_at desc
     limit ${limit}
  `);

  return res.rows;
}
