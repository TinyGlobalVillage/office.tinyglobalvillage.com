// The fleet's dashboard LAYOUT policy (dashboard_layout_canon): the overwritten/custom switch and
// the reset of the published tree. Moved out of api/admin/dashboard-layout/route.ts verbatim
// (t359, split-rules R7).
//
// NOTHING HERE DELETES A MEMBER'S ARRANGEMENT — `overwritten` makes the canon win at RENDER time and
// leaves member_dashboard_layout alone.
//
// Raw SQL via db.execute(): this table isn't in Office's drizzle schema, and @tgv registry tables
// trip the cross-bundle is(Column) check anyway.
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

export const MODES = ["overwritten", "custom"] as const;
export type Mode = (typeof MODES)[number];

function rowsOf(r: unknown): any[] {
  return Array.isArray(r) ? r : ((r as { rows?: any[] })?.rows ?? []);
}

export async function readLayoutState() {
  const res = await db.execute(sql`
    SELECT mode, (layout IS NOT NULL) AS has_layout, updated_by, updated_at
    FROM public.dashboard_layout_canon
    WHERE id = 1
    LIMIT 1`);
  const row = rowsOf(res)[0];
  const counted = await db.execute(sql`SELECT count(*)::int AS n FROM public.member_dashboard_layout`);
  return {
    // No row yet (the DDL hasn't run) reads as the built-in default rather than as an error: the
    // fleet is already rendering the registry canon in that state, so saying anything else here
    // would misreport what people are actually looking at.
    mode: (row?.mode === "custom" ? "custom" : "overwritten") as Mode,
    hasLayout: Boolean(row?.has_layout),
    updatedBy: row?.updated_by ?? null,
    updatedAt: row?.updated_at ?? null,
    personalLayouts: Number(rowsOf(counted)[0]?.n ?? 0),
  };
}

/** Flip the overwritten/custom switch and audit it. */
export async function setLayoutMode(mode: Mode, actorUserId: string, username: string) {
  return db.transaction(async (tx) => {
    const prev = rowsOf(await tx.execute(sql`SELECT mode FROM public.dashboard_layout_canon WHERE id = 1`))[0]?.mode ?? null;

    await tx.execute(sql`
      INSERT INTO public.dashboard_layout_canon (id, mode, updated_at, updated_by)
      VALUES (1, ${mode}, now(), ${username})
      ON CONFLICT (id) DO UPDATE SET
        mode = EXCLUDED.mode,
        updated_at = now(),
        updated_by = EXCLUDED.updated_by`);

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "platform.dashboard_layout_mode_set",
      targetType: "dashboard_layout",
      targetId: "canon",
      before: { mode: prev },
      after: { mode },
      note:
        mode === "overwritten"
          ? `Dashboard layout set to OVERWRITTEN by ${username} — every dashboard renders the canon; personal layouts are ignored, not deleted.`
          : `Dashboard layout set to CUSTOM by ${username} — members with a saved layout get their own arrangement back.`,
    });

    return { mode, previous: prev };
  });
}

/** Clear the published tree (the fleet falls back to the registry layout) and audit it. */
export async function clearLayoutCanon(actorUserId: string, username: string) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`UPDATE public.dashboard_layout_canon SET layout = NULL, updated_at = now(), updated_by = ${username} WHERE id = 1`);
    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "platform.dashboard_layout_canon_cleared",
      targetType: "dashboard_layout",
      targetId: "canon",
      before: { hasLayout: true },
      after: { hasLayout: false },
      note: `Published dashboard layout cleared by ${username} — the fleet falls back to the layout built from the feature registry.`,
    });
  });
}
