// The words on every tenant's dashboard modals (dashboard_copy_canon + dashboard_copy_languages).
// Office WRITES; tgv.com reads the same tables (src/lib/dashboard/copyCanon.ts). Moved out of
// api/admin/dashboard-copy/route.ts verbatim (t359, split-rules R7).
//
// Raw SQL via db.execute(): these tables aren't in the drizzle schema. Audit rows go through
// schema.adminAuditLog.
import "server-only";
import { sql } from "drizzle-orm";
import Anthropic from "@anthropic-ai/sdk";
import { db, schema } from "@/lib/db-drizzle";
import { DASHBOARD_COPY_REGISTRY } from "@tgv/module-component-library/helpers/dashboardCopy/registry";
import { rowsOf, knownField } from "./dashboard.helpers";

type CopyRow = { modal_key: string; field_key: string; value: string; source: string };
type LangRow = {
  lang: string;
  label: string;
  seed_status: string;
  seed_error: string | null;
  seeded_at: string | Date | null;
};

/** Every language, and this language's fields as { modalKey: { fieldKey: { value, source } } }. */
export async function getDashboardCopy(lang: string) {
  const langs = rowsOf<LangRow>(
    await db.execute(sql`
      SELECT lang, label, seed_status, seed_error, seeded_at
      FROM public.dashboard_copy_languages
      ORDER BY (lang = 'en') DESC, label ASC`),
  );

  const rows = rowsOf<CopyRow>(
    await db.execute(sql`
      SELECT modal_key, field_key, value, source
      FROM public.dashboard_copy_canon
      WHERE lang = ${lang}`),
  );

  const fields: Record<string, Record<string, { value: string; source: string }>> = {};
  for (const r of rows) {
    (fields[r.modal_key] ??= {})[r.field_key] = { value: r.value, source: r.source };
  }

  return { languages: langs, fields };
}

/** Upsert one field as source 'human'; an EMPTY value deletes the row (revert). Audited. */
export async function setDashboardCopyField(
  lang: string,
  modalKey: string,
  fieldKey: string,
  value: string,
  actorUserId: string,
  username: string,
) {
  return db.transaction(async (tx) => {
    const prev =
      rowsOf<{ value: string }>(
        await tx.execute(sql`
          SELECT value FROM public.dashboard_copy_canon
          WHERE lang = ${lang} AND modal_key = ${modalKey} AND field_key = ${fieldKey}`),
      )[0]?.value ?? null;

    if (!value.trim()) {
      // REVERT. Deleting rather than storing "" is what makes the shipped English the single
      // source of the default — an empty string in the table would render an empty dashboard.
      await tx.execute(sql`
        DELETE FROM public.dashboard_copy_canon
        WHERE lang = ${lang} AND modal_key = ${modalKey} AND field_key = ${fieldKey}`);
    } else {
      await tx.execute(sql`
        INSERT INTO public.dashboard_copy_canon
          (lang, modal_key, field_key, value, source, updated_at, updated_by)
        VALUES (${lang}, ${modalKey}, ${fieldKey}, ${value}, 'human', now(), ${username})
        ON CONFLICT (lang, modal_key, field_key) DO UPDATE SET
          value = EXCLUDED.value,
          source = 'human',
          updated_at = now(),
          updated_by = EXCLUDED.updated_by`);
    }

    await tx.insert(schema.adminAuditLog).values({
      actorUserId,
      action: value.trim() ? "platform.dashboard_copy_set" : "platform.dashboard_copy_reset",
      targetType: "dashboard_copy",
      targetId: `${lang}:${modalKey}.${fieldKey}`,
      before: { value: prev },
      after: { value: value.trim() ? value : null },
      note: `Dashboard copy ${lang} ${modalKey}.${fieldKey} by ${username}`,
    });

    return { ok: true as const, lang, modalKey, fieldKey, value: value.trim() ? value : null };
  });
}

export type SeedLanguageResult =
  | { kind: "no_key" }
  | { kind: "nothing_left" }
  | { kind: "failed"; message: string }
  | { kind: "seeded"; seeded: number };

/**
 * Add a language and auto-seed it with Claude. Every seeded row is `source = 'machine'`, and a
 * re-seed skips rows already marked 'human' so a native speaker's correction survives.
 */
export async function seedDashboardCopyLanguage(
  lang: string,
  label: string,
  actorUserId: string,
  username: string,
): Promise<SeedLanguageResult> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    // The language still gets created — an operator can hand-write it. Only the seed is lost.
    await db.execute(sql`
      INSERT INTO public.dashboard_copy_languages (lang, label, seed_status, seed_error, created_by)
      VALUES (${lang}, ${label}, 'failed', 'ANTHROPIC_API_KEY not configured', ${username})
      ON CONFLICT (lang) DO NOTHING`);
    return { kind: "no_key" };
  }

  await db.execute(sql`
    INSERT INTO public.dashboard_copy_languages (lang, label, seed_status, created_by)
    VALUES (${lang}, ${label}, 'seeding', ${username})
    ON CONFLICT (lang) DO UPDATE SET
      label = EXCLUDED.label,
      seed_status = 'seeding',
      seed_error = NULL`);

  // What already exists in this language, so a re-seed leaves human corrections alone.
  const existing = new Set(
    rowsOf<CopyRow>(
      await db.execute(sql`
        SELECT modal_key, field_key, value, source
        FROM public.dashboard_copy_canon WHERE lang = ${lang}`),
    )
      .filter((r) => r.source === "human")
      .map((r) => `${r.modal_key}.${r.field_key}`),
  );

  // The payload: every registered English string not already fixed by a human. Flat id → text,
  // because a flat map is the one shape a model returns reliably and a nested one is not.
  const payload: Record<string, string> = {};
  const context: Record<string, string> = {};
  for (const m of DASHBOARD_COPY_REGISTRY) {
    for (const f of m.fields) {
      const id = `${m.key}.${f.key}`;
      if (existing.has(id)) continue;
      payload[id] = f.default;
      context[id] = `${m.label} (${m.tab}) — ${f.label} [${f.kind}]${f.note ? ` — ${f.note}` : ""}`;
    }
  }

  if (!Object.keys(payload).length) {
    await db.execute(sql`
      UPDATE public.dashboard_copy_languages
      SET seed_status = 'ready', seeded_at = now(), seed_error = NULL WHERE lang = ${lang}`);
    return { kind: "nothing_left" };
  }

  let translated: Record<string, string> = {};
  try {
    const anthropic = new Anthropic({ apiKey: key });
    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8000,
      system:
        "You translate UI copy for a web dashboard. You will receive a JSON object of id → English " +
        "string, and a JSON object of id → context describing where each string appears and what " +
        "kind of element it is. Translate every value into the requested language, keeping the " +
        "tone of product UI: plain, warm, second person, no marketing language. Preserve typographic " +
        "punctuation (’ — …) exactly as in the source. Keep button and label strings short enough to " +
        "fit the same control. Do NOT translate product or brand names. Reply with ONLY a JSON " +
        "object of the same ids mapped to the translated strings — no prose, no code fence.",
      messages: [
        {
          role: "user",
          content:
            `Target language: ${label} (${lang}).\n\n` +
            `CONTEXT:\n${JSON.stringify(context, null, 2)}\n\n` +
            `STRINGS:\n${JSON.stringify(payload, null, 2)}`,
        },
      ],
    });
    const text = msg.content
      .filter((c): c is Anthropic.TextBlock => c.type === "text")
      .map((c) => c.text)
      .join("");
    // A model that ignores "no code fence" is a formatting slip, not a failure — strip it.
    const json = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    translated = JSON.parse(json) as Record<string, string>;
  } catch (e) {
    const message = String((e as Error)?.message ?? e).slice(0, 500);
    await db.execute(sql`
      UPDATE public.dashboard_copy_languages
      SET seed_status = 'failed', seed_error = ${message} WHERE lang = ${lang}`);
    return { kind: "failed", message };
  }

  let seeded = 0;
  for (const [id, value] of Object.entries(translated)) {
    if (typeof value !== "string" || !value.trim()) continue;
    const dot = id.indexOf(".");
    if (dot < 1) continue;
    const modalKey = id.slice(0, dot);
    const fieldKey = id.slice(dot + 1);
    // The model's own output is untrusted input: only registered ids are written, so a
    // hallucinated key cannot create a row.
    if (!knownField(modalKey, fieldKey)) continue;
    await db.execute(sql`
      INSERT INTO public.dashboard_copy_canon
        (lang, modal_key, field_key, value, source, updated_at, updated_by)
      VALUES (${lang}, ${modalKey}, ${fieldKey}, ${value.slice(0, 4000)}, 'machine', now(), ${username})
      ON CONFLICT (lang, modal_key, field_key) DO UPDATE SET
        value = EXCLUDED.value,
        source = 'machine',
        updated_at = now(),
        updated_by = EXCLUDED.updated_by
      WHERE public.dashboard_copy_canon.source <> 'human'`);
    seeded += 1;
  }

  await db.execute(sql`
    UPDATE public.dashboard_copy_languages
    SET seed_status = 'ready', seeded_at = now(), seed_error = NULL WHERE lang = ${lang}`);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: "platform.dashboard_copy_seed",
    targetType: "dashboard_copy_language",
    targetId: lang,
    before: null,
    after: { lang, label, seeded },
    note: `Auto-seeded ${seeded} dashboard copy strings into ${label} (${lang}) by ${username}`,
  });

  return { kind: "seeded", seeded };
}
