// GLOBAL dashboard feature killswitch (platform_feature_flags, 3-state off/admin/on). Office only
// WRITES these; each tenant dashboard enforces them. Moved out of api/admin/dashboard-config/route.ts
// verbatim (t359, split-rules R7).
//
// Raw SQL via db.execute() — this table isn't in the drizzle schema, and @tgv registry tables trip
// the cross-bundle is(Column) check anyway. Audit writes use schema.adminAuditLog.
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

type FlagRow = {
  feature_key: string;
  state: "off" | "admin" | "on";
  updated_at: string | Date | null;
  updated_by: string | null;
};

export const STATES = ["off", "admin", "on"] as const;
export type FlagState = (typeof STATES)[number];

/** Every platform_feature_flags row, by key. */
export async function listFeatureFlags(): Promise<FlagRow[]> {
  const res = await db.execute(sql`
    SELECT feature_key, state, updated_at, updated_by
    FROM public.platform_feature_flags
    ORDER BY feature_key ASC
  `);
  return (res as unknown as { rows?: FlagRow[] }).rows ?? [];
}

/** Upsert one flag's state and audit the change, in one transaction. */
export async function setFeatureFlag(
  featureKey: string,
  state: FlagState,
  actorUserId: string,
  username: string,
) {
  return db.transaction(async (tx) => {
    const prevRes = await tx.execute(sql`
      SELECT state FROM public.platform_feature_flags WHERE feature_key = ${featureKey}
    `);
    const prevState =
      ((prevRes as unknown as { rows?: { state: string }[] }).rows ?? [])[0]?.state ?? null;

    await tx.execute(sql`
      INSERT INTO public.platform_feature_flags (feature_key, state, updated_at, updated_by)
      VALUES (${featureKey}, ${state}, now(), ${username})
      ON CONFLICT (feature_key) DO UPDATE SET
        state = EXCLUDED.state,
        updated_at = now(),
        updated_by = EXCLUDED.updated_by
    `);

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "platform.feature_flag_set",
      targetType: "feature_flag",
      targetId: featureKey,
      before: { state: prevState },
      after: { state },
      note: `Dashboard feature '${featureKey}' set ${prevState ?? "(none)"} → ${state} by ${username}`,
    });

    return { ok: true as const, featureKey, state };
  });
}
