// Staff-tunable runtime values for the member dashboards (dashboard_runtime_settings KV, jsonb).
// Office only WRITES these; each tenant dashboard READS them server-side. Moved out of
// api/admin/dashboard-settings/route.ts verbatim (t359, split-rules R7).
//
// Raw SQL via db.execute() — this table isn't in the drizzle schema. Audit writes use
// schema.adminAuditLog.
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

type SettingRow = {
  setting_key: string;
  value: unknown;
  updated_at: string | Date | null;
  updated_by: string | null;
};

/** Every dashboard_runtime_settings row, by key. */
export async function listDashboardSettings(): Promise<SettingRow[]> {
  const res = await db.execute(sql`
    SELECT setting_key, value, updated_at, updated_by
    FROM public.dashboard_runtime_settings
    ORDER BY setting_key ASC
  `);
  return (res as unknown as { rows?: SettingRow[] }).rows ?? [];
}

/** Upsert one (already validated) setting and audit it, in one transaction. */
export async function setDashboardSetting(
  settingKey: string,
  value: unknown,
  actorUserId: string,
  username: string,
) {
  const valueJson = JSON.stringify(value);

  return db.transaction(async (tx) => {
    const prevRes = await tx.execute(sql`
      SELECT value FROM public.dashboard_runtime_settings WHERE setting_key = ${settingKey}
    `);
    const prevValue =
      ((prevRes as unknown as { rows?: { value: unknown }[] }).rows ?? [])[0]?.value ?? null;

    await tx.execute(sql`
      INSERT INTO public.dashboard_runtime_settings (setting_key, value, updated_at, updated_by)
      VALUES (${settingKey}, ${valueJson}::jsonb, now(), ${username})
      ON CONFLICT (setting_key) DO UPDATE SET
        value = EXCLUDED.value,
        updated_at = now(),
        updated_by = EXCLUDED.updated_by
    `);

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "platform.dashboard_setting_set",
      targetType: "dashboard_setting",
      targetId: settingKey,
      before: { value: prevValue },
      after: { value },
      note: `Dashboard setting '${settingKey}' set ${JSON.stringify(prevValue)} → ${valueJson} by ${username}`,
    });

    return { ok: true as const, settingKey, value };
  });
}
