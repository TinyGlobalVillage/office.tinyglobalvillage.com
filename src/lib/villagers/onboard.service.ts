// Onboard Villager — the services behind the Office "Onboard Villager" modal and its gear:
//   · the AI Template Designer beta flag (platform_feature_flags 'ai_template_designer') —
//     /api/admin/villagers/onboard-config
//   · live plans + add-ons (platform_products / platform_addons) — /api/admin/villagers/onboard-plans
//   · published curated templates (shared_templates) — /api/admin/villagers/onboard-templates
//   · the forward to tgv.com's internal orchestrator + its audit row — /api/admin/villagers/onboard
// Reads the shared tgv_db directly (raw SQL via db.execute, villagers pattern). Moved out of the
// routes verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

const KEY = "ai_template_designer";

const rowsOf = (r: unknown): Record<string, unknown>[] =>
  ((r as { rows?: Record<string, unknown>[] }).rows ?? []) as Record<string, unknown>[];

function tgvBase(): string {
  return (process.env.TGV_BASE_URL ?? "https://tinyglobalvillage.com").replace(/\/$/, "");
}

/** The AI Template Designer flag's state ('off' | 'admin' | 'on'; no row = 'on'). */
export async function getAiTemplateDesignerState(): Promise<string> {
  const r = await db.execute(sql`
    SELECT state FROM public.platform_feature_flags WHERE feature_key = ${KEY}`);
  const state = String(rowsOf(r)[0]?.state ?? "on");
  return state;
}

/** Upsert the AI Template Designer flag + write the audit row. */
export async function setAiTemplateDesignerState(
  state: string,
  gate: { username: string },
  actorUserId: string,
): Promise<void> {
  const prev = await db.execute(sql`
    SELECT state FROM public.platform_feature_flags WHERE feature_key = ${KEY}`);
  await db.execute(sql`
    INSERT INTO public.platform_feature_flags (feature_key, state, updated_by, updated_at)
    VALUES (${KEY}, ${state}, ${gate.username}, now())
    ON CONFLICT (feature_key) DO UPDATE SET
      state = EXCLUDED.state, updated_by = EXCLUDED.updated_by, updated_at = now()`);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: "onboard.ai_designer_flag_set",
    targetType: "platform_feature_flag",
    targetId: KEY,
    before: { state: rowsOf(prev)[0]?.state ?? null },
    after: { state },
    note: `AI Template Designer flag set to '${state}' by ${gate.username}`,
  });
}

/** Active live plans + add-ons for the modal's intent section. */
export async function listOnboardPlans() {
  const plans = await db.execute(sql`
    SELECT id, name, description, unit_amount, unit_amount_yearly, currency
      FROM public.platform_products
     WHERE active = true AND env = 'live'
     ORDER BY sort ASC, name ASC`);
  const addons = await db.execute(sql`
    SELECT id, key, name, description, monthly_amount_cents, lifetime_amount_cents, max_quantity
      FROM public.platform_addons
     WHERE active = true AND env = 'live'
     ORDER BY sort ASC, name ASC`);

  return {
    plans: rowsOf(plans),
    addons: rowsOf(addons),
  };
}

/** Published curated templates, thumbnails served from tgv.com. */
export async function listOnboardTemplates() {
  const res = await db.execute(sql`
    SELECT id, template_id, label, description, category, tags, thumbnail
      FROM public.shared_templates
     WHERE status = 'published' AND deleted_at IS NULL
     ORDER BY category = 'home' DESC, label ASC`);
  const rows = ((res as unknown as { rows?: Record<string, unknown>[] }).rows ?? []) as Array<{
    id: string;
    template_id: string;
    label: string;
    description: string | null;
    category: string | null;
    tags: string[] | null;
    thumbnail: string | null;
  }>;

  const base = tgvBase();
  return rows.map((r) => ({
    id: r.id,
    templateId: r.template_id,
    label: r.label,
    description: r.description,
    category: r.category,
    tags: r.tags ?? [],
    // Thumbnails are stored app-relative (/templates/thumbs/<id>.png) — serve
    // them from tgv.com so Office can render them cross-origin.
    thumbnail: r.thumbnail ? `${base}${r.thumbnail.startsWith("/") ? "" : "/"}${r.thumbnail}` : null,
  }));
}

/** POST the onboarding intent to tgv.com's orchestrator. null = tgv.com unreachable. */
export async function forwardOnboardToTgv(
  bodyText: string,
  secret: string,
  actorId: string,
): Promise<Response | null> {
  let res: Response;
  try {
    res = await fetch(`${tgvBase()}/api/internal/onboard-villager`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-internal-secret": secret,
        "x-operator-actor-id": actorId,
      },
      cache: "no-store",
      body: bodyText,
    });
  } catch {
    return null;
  }
  return res;
}

/** Audit a successful Office onboarding. Non-fatal on failure. */
export async function recordOfficeOnboard(
  bodyText: string,
  data: Record<string, unknown>,
  staffGrant: { username: string; email: string } | null,
  actorId: string,
  gate: { username: string },
): Promise<void> {
  try {
    const intent = JSON.parse(bodyText) as Record<string, unknown>;
    await db.insert(schema.adminAuditLog).values({
      actorUserId: actorId,
      action: "member.onboarded_from_office",
      targetType: "member_user",
      targetId: String(data.memberId ?? ""),
      before: {},
      after: {
        email: intent.email ?? null,
        subdomain: data.subdomain ?? null,
        siteId: data.siteId ?? null,
        template: data.templatePicked ?? null,
        waiverUntil: intent.waiverUntil ?? null,
        enrollmentSent: data.enrollmentSent ?? false,
        staffGrant: staffGrant
          ? { ...staffGrant, granted: !!data.staffGranted, error: data.staffGrantError ?? null }
          : null,
      },
      note: `Villager onboarded from Office by ${gate.username}`,
    });
  } catch (e) {
    console.error("[villagers/onboard] audit insert failed (non-fatal)", e);
  }
}
