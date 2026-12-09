// Member lookups for Office's Doc Editor mount (/api/user/docs): the signed-in member's email (so a
// document shared with that ADDRESS opens here too) and a live member by email (sharing). Moved out
// of the route verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

const firstRow = <T,>(r: unknown): T | undefined =>
  ((r as { rows?: T[] }).rows ?? (r as T[]))[0];

/** The member's email row, if the member exists. */
export async function docsMemberEmail(userId: string) {
  const me = firstRow<{ email: string | null }>(
    await db.execute(sql`SELECT email FROM public.members WHERE id = ${userId} LIMIT 1`),
  );
  return me;
}

/** The live member with this email, if any. */
export async function docsMemberByEmail(email: string) {
  const row = firstRow<{ id: string }>(
    await db.execute(sql`
      SELECT id FROM public.members WHERE lower(email) = ${email.toLowerCase()} AND deleted_at IS NULL LIMIT 1`),
  );
  return row;
}
