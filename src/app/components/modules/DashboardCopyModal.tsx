"use client";

// DashboardCopyModal — edit the words on any tenant dashboard modal, fleet-wide.
//
// Gio 2026-09-05, in order:
//   • "i want an interface to be able to edit the text on any modal of the dashboard"
//   • "platform wide, and have them be all on one ADDM SBDM organized by tabs under ADDM's that
//     can be clicked open one by one"      → SBDM #1, collapsibleGroups, groups = dashboard tabs
//   • "yes one office editable canon"      → no per-tenant override; this writes the fleet's copy
//   • "lets have 2 DDM SBDM's one for the modal selection and the second for the language
//     selector, Default english"           → SBDM #2, value defaults to 'en'
//   • "when a language is first selected … it auto-fires an engine … that translates it using
//     claude ai to auto-seed every field that was in english"   → picking an unseeded language
//     POSTs the seed and then reloads that language's rows
//   • asked whether modals expose curated keys or every literal: "A"  → the registry, not a scrape
//
// English is editable too: a row under `lang = 'en'` is an operator rewriting the platform's own
// English, and clearing a field deletes the row so the shipped default comes back. That is why
// every input's placeholder is the shipped English — the box is never blank about what it will
// render if you leave it empty.

import { useCallback, useEffect, useMemo, useState } from "react";
import SBDM from "@tgv/module-component-library/components/ui/SBDM";
import {
  DASHBOARD_COPY_REGISTRY,
  COPY_SPEC_BY_KEY,
} from "@tgv/module-component-library/helpers/dashboardCopy/registry";
import { Overlay, Panel, Title, Lead, Pickers, Fields, Field, LabelRow, Label, Badge, BadgeHuman, Input, Area, Hint, Revert, Actions, Info, Err, Ok, Btn, BtnGhost } from "./DashboardCopyModal.styles";

/** Languages an operator can add. Curated rather than free-text: the seed prompt names the
 *  language to Claude, so "Português (Brasil)" has to be a label somebody chose, not a typo. */
const LANGUAGE_CATALOG: { lang: string; label: string }[] = [
  { lang: "en", label: "English" },
  { lang: "es", label: "Español" },
  { lang: "fr", label: "Français" },
  { lang: "de", label: "Deutsch" },
  { lang: "pt", label: "Português" },
  { lang: "it", label: "Italiano" },
  { lang: "nl", label: "Nederlands" },
  { lang: "nb", label: "Norsk bokmål" },
  { lang: "sv", label: "Svenska" },
  { lang: "da", label: "Dansk" },
  { lang: "pl", label: "Polski" },
  { lang: "ja", label: "日本語" },
  { lang: "ko", label: "한국어" },
  { lang: "zh", label: "中文" },
  { lang: "ar", label: "العربية" },
  { lang: "hi", label: "हिन्दी" },
];

type LangRow = { lang: string; label: string; seed_status: string; seed_error: string | null };
type FieldMap = Record<string, Record<string, { value: string; source: string }>>;

export default function DashboardCopyModal({ onClose }: { onClose: () => void }) {
  const [lang, setLang] = useState("en");
  const [modalKey, setModalKey] = useState(DASHBOARD_COPY_REGISTRY[0]?.key ?? "");
  const [languages, setLanguages] = useState<LangRow[]>([]);
  const [fields, setFields] = useState<FieldMap>({});
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<null | "loading" | "seeding" | "saving">("loading");
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const spec = COPY_SPEC_BY_KEY[modalKey];

  /** Load one language's saved rows and reset the draft to them. */
  const load = useCallback(async (l: string) => {
    setBusy("loading");
    setErr(null);
    try {
      const res = await fetch(`/api/admin/dashboard-copy?lang=${encodeURIComponent(l)}`);
      const data = (await res.json()) as {
        ok?: boolean;
        languages?: LangRow[];
        fields?: FieldMap;
        error?: string;
      };
      if (!data.ok) throw new Error(data.error ?? "Load failed");
      setLanguages(data.languages ?? []);
      setFields(data.fields ?? {});
      setDraft({});
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    } finally {
      setBusy(null);
    }
  }, []);

  useEffect(() => {
    void load("en");
  }, [load]);

  /** The value showing in a field's box: the unsaved edit, else the saved row, else "" (which
   *  renders the shipped English as a placeholder). */
  const shown = (fieldKey: string) => {
    const id = `${modalKey}.${fieldKey}`;
    if (id in draft) return draft[id];
    return fields[modalKey]?.[fieldKey]?.value ?? "";
  };

  const dirty = useMemo(() => Object.keys(draft).length > 0, [draft]);

  async function saveAll() {
    setBusy("saving");
    setErr(null);
    try {
      for (const [id, value] of Object.entries(draft)) {
        const dot = id.indexOf(".");
        const res = await fetch("/api/admin/dashboard-copy", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            modalKey: id.slice(0, dot),
            fieldKey: id.slice(dot + 1),
            value,
          }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!data.ok) throw new Error(data.error ?? "Save failed");
      }
      await load(lang);
      setNote("Saved — every tenant picks it up on their next dashboard load.");
      setTimeout(() => setNote(null), 4000);
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
      setBusy(null);
    }
  }

  /** Pick a language. An unseeded one fires the translator first (Gio's "auto-fires an engine"). */
  async function pickLanguage(next: string) {
    if (next === lang) return;
    const known = languages.find((l) => l.lang === next);
    setLang(next);
    if (next === "en" || (known && known.seed_status === "ready")) {
      await load(next);
      return;
    }
    setBusy("seeding");
    setErr(null);
    setNote(null);
    try {
      const label = LANGUAGE_CATALOG.find((c) => c.lang === next)?.label ?? next;
      const res = await fetch("/api/admin/dashboard-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: next, label }),
      });
      const data = (await res.json()) as { ok?: boolean; seeded?: number; error?: string };
      if (!data.ok) throw new Error(data.error ?? "Seed failed");
      setNote(
        `Auto-translated ${data.seeded ?? 0} strings into ${label}. Machine-written — have a native speaker read them.`,
      );
    } catch (e) {
      setErr(String((e as Error)?.message ?? e));
    }
    await load(next);
  }

  const modalItems = DASHBOARD_COPY_REGISTRY.map((m) => ({
    key: m.key,
    label: m.label,
    group: m.tab,
  }));

  // Added languages first (they hold real work), then the rest of the catalog to add from.
  const langItems = [
    ...languages.map((l) => ({
      key: l.lang,
      label: l.seed_status === "failed" ? `${l.label} — seed failed` : l.label,
      group: "Added",
    })),
    ...LANGUAGE_CATALOG.filter((c) => !languages.some((l) => l.lang === c.lang)).map((c) => ({
      key: c.lang,
      label: c.label,
      group: "Add a language",
    })),
  ];

  return (
    <Overlay onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <Title>Dashboard copy — fleet canon</Title>
        <Lead>
          Every tenant’s dashboard reads these words. Leave a box empty and the shipped English
          (shown greyed inside it) is what renders.
        </Lead>

        <Pickers>
          <SBDM
            items={modalItems}
            value={modalKey}
            onSelect={setModalKey}
            placeholder="Pick a modal…"
            searchPlaceholder="Search modals…"
            ariaLabel="Dashboard modal"
            collapsibleGroups
            minTriggerWidth={220}
          />
          <SBDM
            items={langItems}
            value={lang}
            onSelect={(k) => void pickLanguage(k)}
            placeholder="Language"
            searchPlaceholder="Search languages…"
            ariaLabel="Language"
            collapsibleGroups
            minTriggerWidth={180}
            footnote="Picking a new language auto-translates every English string with Claude, then you can correct it."
          />
        </Pickers>

        {busy === "seeding" && <Info>Translating the whole registry — this takes a few seconds…</Info>}
        {err && <Err>{err}</Err>}
        {note && <Ok>{note}</Ok>}

        <Fields>
          {!spec && <Info>Pick a modal to edit.</Info>}
          {spec?.fields.map((f) => {
            const saved = fields[modalKey]?.[f.key];
            const multiline = f.kind === "lead" || f.kind === "helper" || f.kind === "empty";
            const id = `${modalKey}.${f.key}`;
            return (
              <Field key={f.key}>
                <LabelRow>
                  <Label>{f.label}</Label>
                  {saved?.source === "machine" && <Badge>auto-translated</Badge>}
                  {saved?.source === "human" && <BadgeHuman>edited</BadgeHuman>}
                </LabelRow>
                {multiline ? (
                  <Area
                    rows={3}
                    value={shown(f.key)}
                    placeholder={f.default}
                    onChange={(e) => setDraft((d) => ({ ...d, [id]: e.target.value }))}
                  />
                ) : (
                  <Input
                    value={shown(f.key)}
                    placeholder={f.default}
                    onChange={(e) => setDraft((d) => ({ ...d, [id]: e.target.value }))}
                  />
                )}
                {f.note && <Hint>{f.note}</Hint>}
                {(saved || id in draft) && (
                  <Revert
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, [id]: "" }))}
                    title="Clear the override and fall back to the shipped English"
                  >
                    Revert to default
                  </Revert>
                )}
              </Field>
            );
          })}
        </Fields>

        <Actions>
          <Btn type="button" disabled={!dirty || !!busy} onClick={() => void saveAll()}>
            {busy === "saving" ? "Saving…" : "Save copy"}
          </Btn>
          <BtnGhost type="button" onClick={onClose}>
            Close
          </BtnGhost>
        </Actions>
      </Panel>
    </Overlay>
  );
}
