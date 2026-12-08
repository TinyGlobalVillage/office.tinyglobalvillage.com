// Yellow Pages founding-members master toggle (PLATFORM-side, tgv_app). Mirrors applyFoundingToggle()
// in @tgv/module-yellow-pages/server/founding.ts — any change there MUST be applied here too. Office
// cannot import that server code, so the yellow_pages_* statements are raw SQL via db.execute().
// Moved out of api/admin/members/founding/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

type FoundingRow = {
  site_id: string;
  label: string;
  source: "founding" | "site" | "tenant";
  active: boolean;
  revoked_at: Date | string | null;
};

/**
 * Every member that could be toggled: founding rows, known tenant Sites (role bindings) and platform
 * deployments (villager_sites), each as { site_id, label, source, active, revoked_at }.
 */
export async function listFoundingCandidates(): Promise<FoundingRow[]> {
  const res = await db.execute(sql`
    SELECT f.site_id::text       AS site_id,
           f.label                 AS label,
           'founding'::text        AS source,
           (f.revoked_at IS NULL)  AS active,
           f.revoked_at            AS revoked_at
    FROM public.yellow_pages_founding_members f
    UNION ALL
    SELECT b.site_id::text,
           regexp_replace(b.role_name, '_app$', ''),
           'site'::text,
           false,
           NULL::timestamptz
    FROM public.yellow_pages_role_bindings b
    WHERE NOT EXISTS (
      SELECT 1 FROM public.yellow_pages_founding_members f
      WHERE f.site_id = b.site_id
    )
    UNION ALL
    SELECT m.id::text,
           m.client_name || ' — ' || m.domain,
           'tenant'::text,
           false,
           NULL::timestamptz
    FROM public.villager_sites m
    WHERE NOT EXISTS (
      SELECT 1 FROM public.yellow_pages_founding_members f
      WHERE f.site_id = m.id
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.yellow_pages_role_bindings b
      WHERE b.site_id = m.id
    )
    ORDER BY source ASC, label ASC
  `);
  // node-postgres returns a QueryResult — normalize to the bare rows array.
  const rows = (res as unknown as { rows?: FoundingRow[] }).rows ?? [];
  return rows;
}

/**
 * ON = upsert + un-revoke + promote 'token' listings to 'founding'. OFF = stamp revoked_at + demote
 * 'founding' listings to 'token', restoring the one free listing. Audited, in one transaction.
 */
export async function setFoundingMember(
  siteId: string,
  on: boolean,
  label: string | null,
  note: string | null,
  actorUserId: string,
  username: string,
) {
  return db.transaction(async (tx) => {
    // Previous state for the audit `before` jsonb.
    const prevRes = await tx.execute(sql`
      SELECT revoked_at FROM public.yellow_pages_founding_members
      WHERE site_id = ${siteId}
    `);
    const prevRows =
      (prevRes as unknown as { rows?: { revoked_at: unknown }[] }).rows ?? [];
    const prevActive = prevRows.length > 0 && prevRows[0].revoked_at === null;

    if (on) {
      const insRes = await tx.execute(sql`
        INSERT INTO public.yellow_pages_founding_members (site_id, label, note, created_by)
        VALUES (${siteId}, ${label ?? "founding member"}, ${note}, ${username})
        ON CONFLICT (site_id) DO UPDATE SET
          revoked_at = NULL,
          label = COALESCE(${label}, public.yellow_pages_founding_members.label),
          note = COALESCE(${note}, public.yellow_pages_founding_members.note)
        RETURNING label
      `);
      const newLabel =
        ((insRes as unknown as { rows?: { label: string }[] }).rows ?? [])[0]
          ?.label ??
        label ??
        "founding member";
      await tx.execute(sql`
        UPDATE public.yellow_pages_listings
        SET billing = 'founding', updated_at = now()
        WHERE site_id = ${siteId} AND billing = 'token'
      `);
      await tx.insert(schema.adminAuditLog).values({
        actorUserId,
        action: "yellow_pages.set_founding_member",
        targetType: "yp_member",
        targetId: siteId,
        before: { active: prevActive },
        after: { active: true, label: newLabel },
        note: `Founding toggle ON by Office admin ${username}`,
      });
      return { ok: true as const, active: true };
    }

    const updRes = await tx.execute(sql`
      UPDATE public.yellow_pages_founding_members
      SET revoked_at = now()
      WHERE site_id = ${siteId} AND revoked_at IS NULL
      RETURNING label
    `);
    const updRows =
      (updRes as unknown as { rows?: { label: string }[] }).rows ?? [];
    if (updRows.length === 0) {
      return { ok: false as const, reason: "not_founding" as const };
    }
    await tx.execute(sql`
      UPDATE public.yellow_pages_listings
      SET billing = 'token', updated_at = now()
      WHERE site_id = ${siteId} AND billing = 'founding'
    `);
    // Every member keeps ONE free listing: if the demote left them with none
    // (founding since before their first create → all rows were 'founding'),
    // promote the oldest. yp_listings_one_free_per_member backstops the race.
    await tx.execute(sql`
      UPDATE public.yellow_pages_listings
      SET billing = 'free', updated_at = now()
      WHERE id = (
        SELECT id FROM public.yellow_pages_listings
        WHERE site_id = ${siteId} AND billing = 'token'
        ORDER BY created_at ASC LIMIT 1)
      AND NOT EXISTS (
        SELECT 1 FROM public.yellow_pages_listings
        WHERE site_id = ${siteId} AND billing = 'free')
    `);
    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "yellow_pages.set_founding_member",
      targetType: "yp_member",
      targetId: siteId,
      before: { active: prevActive },
      after: { active: false, label: updRows[0].label },
      note: `Founding toggle OFF by Office admin ${username}`,
    });
    return { ok: true as const, active: false };
  });
}
