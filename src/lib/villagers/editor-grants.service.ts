// Editor grants — the TGV page editor's two permission tables, read + written by the Villagers
// routes /api/admin/villagers/layer-grant (public.editor_layer_grants, "design mode") and
// /api/admin/villagers/page-grant (public.editor_page_grants, edit/publish). Raw SQL via
// db.execute() (memory feedback_drizzle_turbopack_select_fields). Moved out of the routes
// verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

export const PAGE_GRANT_PERMS = ["edit", "publish"] as const;
export type PageGrantPerm = (typeof PAGE_GRANT_PERMS)[number];

/** Every member id with a design-mode grant, newest first. */
export async function listLayerGrantMemberIds(): Promise<string[]> {
  const res = await db.execute(sql`
    SELECT member_id::text AS member_id
    FROM public.editor_layer_grants
    ORDER BY created_at DESC
  `);
  const rows =
    (res as unknown as { rows?: { member_id: string }[] }).rows ?? [];
  return rows.map((r) => r.member_id);
}

/** Grant (INSERT, idempotent) or revoke (DELETE) design mode. Returns the write outcome. */
export async function setLayerGrant(
  memberId: string,
  granted: boolean,
  grantedBy: string | null,
): Promise<{ ok: boolean; error: string | null }> {
  let ok = false;
  let error: string | null = null;
  try {
    if (granted) {
      await db.execute(sql`
        INSERT INTO public.editor_layer_grants (member_id, granted_by)
        VALUES (${memberId}, ${grantedBy})
        ON CONFLICT (member_id) DO NOTHING
      `);
    } else {
      await db.execute(sql`
        DELETE FROM public.editor_layer_grants
        WHERE member_id = ${memberId}
      `);
    }
    ok = true;
  } catch {
    // Most likely an unknown member (FK) — surface a clean error, not a 500 page.
    error = "db_write_failed";
  }
  return { ok, error };
}

/** Every (member, perm) page-editor grant, newest first. */
export async function listPageGrants(): Promise<{ memberId: string; perm: PageGrantPerm }[]> {
  const res = await db.execute(sql`
    SELECT member_id::text AS member_id, perm
    FROM public.editor_page_grants
    ORDER BY created_at DESC
  `);
  const rows =
    (res as unknown as { rows?: { member_id: string; perm: PageGrantPerm }[] }).rows ??
    [];
  return rows.map((r) => ({ memberId: r.member_id, perm: r.perm }));
}

/** Grant (INSERT, idempotent) or revoke (DELETE) one page-editor perm. Returns the write outcome. */
export async function setPageGrant(
  memberId: string,
  perm: PageGrantPerm,
  granted: boolean,
  grantedBy: string | null,
): Promise<{ ok: boolean; error: string | null }> {
  let ok = false;
  let error: string | null = null;
  try {
    if (granted) {
      await db.execute(sql`
        INSERT INTO public.editor_page_grants (member_id, perm, granted_by)
        VALUES (${memberId}, ${perm}, ${grantedBy})
        ON CONFLICT (member_id, perm) DO NOTHING
      `);
    } else {
      await db.execute(sql`
        DELETE FROM public.editor_page_grants
        WHERE member_id = ${memberId} AND perm = ${perm}
      `);
    }
    ok = true;
  } catch {
    // Most likely an unknown member (FK) or a pre-0135 schema — clean error,
    // not a 500 page.
    error = "db_write_failed";
  }
  return { ok, error };
}
