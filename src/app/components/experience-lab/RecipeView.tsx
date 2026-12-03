"use client";
// P3 — the recipe builder. One pick per library, a beat editor for the chosen
// narrative, pinned (LOCKED) picks, and the exports: the recipe, the
// production prompt built from it, and the master protocol on its own.
import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import {
  BEAT_FIELDS, COMPOSITIONS, INTERACTION_LEVELS, MEDIA_DIRECTIONS, MOTION_EFFECTS, NARRATIVES, RESPONSIVE_STRATEGIES,
  VISUAL_LANGUAGES, blankRecipe, beatsFor, buildProductionPrompt, findComposition, findMotionEffect, findNarrative,
  findResponsiveStrategy, masterProtocolText, recipeText, validateRecipe,
  type ExperienceRecipe, type LibraryEntry, type NarrativeBeat,
} from "@tgv/module-page-editor/editor/experience/index";
import { Input, Label, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { t } from "@/app/theme";
import { errorText, useLabItems, type LabItem } from "./labApi";
import {
  Card, Choice, ChoiceGrid, ChoiceName, ChoiceSub, CopyButton, ErrorText, Field, FieldHint, Grow, H2, Hint, ItemRail, Pre, Row,
  SaveButton, Select, Split, Stack, Tag,
} from "./labUi";

type PickKey = "narrative" | "visualLanguage" | "compositions" | "motion" | "interactionLevel" | "media" | "responsive";

const BEAT_LABEL: Record<(typeof BEAT_FIELDS)[number], [string, string]> = {
  purpose: ["Purpose", "Why this beat exists."],
  visualFocus: ["Visual focus", "What the eye lands on."],
  message: ["Message", "The one thing it says."],
  emotionalTone: ["Emotional tone", "How it should feel."],
  interaction: ["Interaction", "What the visitor can do."],
  transition: ["Transition", "How it hands over to the next beat."],
};

const BeatBox = styled.div`border: 1px solid ${t("border")}; border-radius: 10px; padding: 12px; display: grid; gap: 10px;`;
const BeatGrid = styled.div`display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));`;
const ClassList = styled.ul`margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 12.5px; line-height: 1.5;`;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** A saved recipe may predate a library change: fill what is missing. */
function normalise(raw: Partial<ExperienceRecipe> | undefined): ExperienceRecipe {
  const base = blankRecipe();
  const r = { ...base, ...(raw ?? {}) } as ExperienceRecipe;
  r.compositions = Array.isArray(r.compositions) ? r.compositions : base.compositions;
  r.motion = Array.isArray(r.motion) ? r.motion : base.motion;
  r.locked = Array.isArray(r.locked) ? r.locked : [];
  const names = findNarrative(r.narrative)?.beats ?? [];
  const had = Array.isArray(r.beats) ? r.beats : [];
  r.beats = beatsFor(r.narrative).map((b, i) => ({ ...b, ...(had[i] ?? {}), name: names[i] ?? b.name }));
  return r;
}

function PickHead({ title, hint, locked, onLock }: { title: string; hint: string; locked: boolean; onLock: (on: boolean) => void }) {
  return (
    <Row>
      <H2>{title}</H2>
      {locked ? <Tag $c="gold">LOCKED</Tag> : <Tag $c="green">FREE</Tag>}
      <Grow />
      <FieldHint>{hint}</FieldHint>
      <Lightswitch on={locked} onChange={onLock} title="Lock this pick" ariaLabel={`Lock ${title}`} />
    </Row>
  );
}

function Options<T extends LibraryEntry>({
  list, isOn, onPick, sub, min,
}: { list: readonly T[]; isOn: (e: T) => boolean; onPick: (e: T) => void; sub?: (e: T) => string; min?: number }) {
  return (
    <ChoiceGrid $min={min}>
      {list.map((e) => (
        <Choice key={e.id} type="button" $on={isOn(e)} aria-pressed={isOn(e)} onClick={() => onPick(e)}>
          <Row style={{ gap: 6 }}><Tag>{e.id}</Tag><ChoiceName>{e.name}</ChoiceName></Row>
          <ChoiceSub>{sub ? sub(e) : e.summary}</ChoiceSub>
        </Choice>
      ))}
    </ChoiceGrid>
  );
}

export default function RecipeView({
  id, onId, seed, onSeedUsed,
}: {
  id: string | null; onId: (id: string | null) => void;
  seed: { recipe: ExperienceRecipe; briefId: string | null } | null; onSeedUsed: () => void;
}) {
  const { items, error, save, remove } = useLabItems<ExperienceRecipe>("recipes");
  const briefs = useLabItems<ExperienceRecipe["brief"]>("briefs");
  const [recipe, setRecipe] = useState<ExperienceRecipe>(() => normalise(undefined));
  const [briefId, setBriefId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<{ id: string | null; recipe: ExperienceRecipe; briefId: string | null }>(() => ({ id: null, recipe: normalise(undefined), briefId: null }));
  const [busy, setBusy] = useState(false);
  const [exportKind, setExportKind] = useState<"recipe" | "prompt" | "protocol">("prompt");

  const open = (it: LabItem<ExperienceRecipe> | null) => {
    const r = normalise(it?.data);
    setRecipe(r);
    setBriefId(it?.parentId ?? null);
    setLoaded({ id: it?.id ?? null, recipe: r, briefId: it?.parentId ?? null });
  };

  // A recipe started from a brief arrives unsaved: show it as a new recipe.
  useEffect(() => {
    if (!seed) return;
    setRecipe(normalise(seed.recipe));
    setBriefId(seed.briefId);
    setLoaded({ id: null, recipe: normalise(undefined), briefId: null });
    onSeedUsed();
  }, [seed, onSeedUsed]);

  useEffect(() => {
    if (!items || seed || id === loaded.id) return;
    open(id ? items.find((x) => x.id === id) ?? null : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, items]);

  const dirty = briefId !== loaded.briefId || !same(recipe, loaded.recipe);
  const patch = (p: Partial<ExperienceRecipe>) => setRecipe((r) => ({ ...r, ...p }));
  const locked = (k: PickKey) => (recipe.locked ?? []).includes(k);
  const setLock = (k: PickKey, on: boolean) =>
    patch({ locked: on ? [...new Set([...(recipe.locked ?? []), k])] : (recipe.locked ?? []).filter((x) => x !== k) });
  const toggleIn = (list: string[], v: string, keepOne = false) =>
    list.includes(v) ? (keepOne && list.length === 1 ? list : list.filter((x) => x !== v)) : [...list, v];

  const setNarrative = (nid: string) => {
    const had = recipe.beats ?? [];
    patch({ narrative: nid, beats: beatsFor(nid).map((b, i) => ({ ...(had[i] ?? b), name: b.name })) });
  };
  const setBeat = (i: number, p: Partial<NarrativeBeat>) =>
    patch({ beats: (recipe.beats ?? []).map((b, j) => (j === i ? { ...b, ...p } : b)) });

  const linkBrief = (bid: string | null) => {
    setBriefId(bid);
    const b = (briefs.items ?? []).find((x) => x.id === bid);
    patch({ brief: b?.data ?? undefined });
  };

  const problems = useMemo(() => validateRecipe(recipe), [recipe]);

  const doSave = async () => {
    if (problems.length) {
      void showNotice({ title: "Not ready to save", message: problems[0] });
      return;
    }
    setBusy(true);
    try {
      const item = await save({ id: loaded.id, title: recipe.project.trim(), data: recipe, parentId: briefId });
      setLoaded({ id: item.id, recipe, briefId });
      onId(item.id);
    } catch (e) {
      void showNotice({ title: "Couldn’t save", message: errorText(e), intent: "danger" });
    } finally {
      setBusy(false);
    }
  };

  const derived = useMemo(() => {
    const n = findNarrative(recipe.narrative);
    const purposes = [...new Set(recipe.motion.map((m) => findMotionEffect(m)?.purpose).filter(Boolean))];
    return [
      n ? `Beats: ${n.beats.length}, from ${n.id} ${n.name} (${n.beats.join(" → ")}).` : null,
      purposes.length ? `Motion purposes: ${purposes.join(", ")}, from the chosen effects.` : null,
      recipe.brief?.tension ? `Creative tension: ${recipe.brief.tension[0]} × ${recipe.brief.tension[1]}, from the brief.` : null,
    ].filter((x): x is string => !!x);
  }, [recipe]);
  const conditional = useMemo(() => {
    const perScreen = recipe.compositions.map((cid) => {
      const c = findComposition(cid);
      if (!c) return null;
      const tab = findResponsiveStrategy(c.responsive.tablet)?.name ?? c.responsive.tablet;
      const mob = findResponsiveStrategy(c.responsive.mobile)?.name ?? c.responsive.mobile;
      return `${c.id} ${c.name}: tablet → ${tab.toLowerCase()}; phone → ${mob.toLowerCase()}.`;
    }).filter((x): x is string => !!x);
    const reduced = recipe.motion.map((mid) => {
      const m = findMotionEffect(mid);
      return m ? `${m.id} ${m.name}: with reduced motion → ${m.spec.accessibility.reducedMotion}.` : null;
    }).filter((x): x is string => !!x);
    return [...perScreen, ...reduced];
  }, [recipe]);

  const exportText = exportKind === "recipe" ? recipeText(recipe) : exportKind === "protocol" ? masterProtocolText() : buildProductionPrompt(recipe);

  return (
    <Split>
      <ItemRail
        label="Saved recipes" noun="recipe" items={items} error={error} activeId={loaded.id}
        onOpen={(it) => onId(it.id)} onNew={() => { onId(null); open(null); }}
        onDelete={async (delId) => { await remove(delId); if (delId === loaded.id) { onId(null); open(null); } }}
      />
      <Stack>
        <Card>
          <Row>
            <H2>Experience recipe</H2>
            <Grow />
            <SaveButton busy={busy} dirty={dirty} saved={!!loaded.id} onClick={() => void doSave()} />
          </Row>
          <Hint>One pick from each library. Lock a pick to pin it: locked decisions are marked in the exports and must not change without approval.</Hint>
          <Field>
            <Label>Project</Label>
            <Input $accent="violet" value={recipe.project} onChange={(e) => patch({ project: e.target.value })} placeholder="The project this recipe is for" maxLength={200} />
          </Field>
          <Field>
            <Label>Creative intention</Label>
            <TextArea $accent="violet" rows={2} value={recipe.creativeIntention} onChange={(e) => patch({ creativeIntention: e.target.value })} placeholder="One sentence: what the experience should feel like." maxLength={600} />
          </Field>
          <Field>
            <Label>Brief</Label>
            <Select value={briefId ?? ""} onChange={(e) => linkBrief(e.target.value || null)} aria-label="Brief this recipe is built from">
              <option value="">{recipe.brief && !briefId ? "Brief carried in this recipe" : "No brief"}</option>
              {(briefs.items ?? []).map((b) => <option key={b.id} value={b.id}>{b.title || "Untitled brief"}</option>)}
            </Select>
          </Field>
          {problems.map((p) => <ErrorText key={p} role="alert">{p}</ErrorText>)}
        </Card>

        <Card>
          <PickHead title="Narrative" hint="Pick one" locked={locked("narrative")} onLock={(on) => setLock("narrative", on)} />
          <Options list={NARRATIVES} isOn={(e) => e.id === recipe.narrative} onPick={(e) => setNarrative(e.id)} sub={(e) => `${e.beats.join(" → ")}. Ideal for ${e.idealFor.join(", ")}.`} min={260} />
        </Card>

        <Card>
          <H2>Beats</H2>
          <Hint>Each beat of the narrative spells out what it is for. Leave a field empty and it stays out of the prompt.</Hint>
          {(recipe.beats ?? []).map((b, i) => (
            <BeatBox key={`${recipe.narrative}-${i}`}>
              <Row><Tag>{i + 1}</Tag><ChoiceName>{b.name}</ChoiceName></Row>
              <BeatGrid>
                {BEAT_FIELDS.map((f) => (
                  <Field key={f}>
                    <Label>{BEAT_LABEL[f][0]}</Label>
                    <TextArea $accent="violet" rows={2} value={b[f] ?? ""} placeholder={BEAT_LABEL[f][1]} maxLength={600} onChange={(e) => setBeat(i, { [f]: e.target.value })} />
                  </Field>
                ))}
                <Field>
                  <Label>Composition</Label>
                  <Select value={b.composition ?? ""} onChange={(e) => setBeat(i, { composition: e.target.value || undefined })} aria-label={`Composition for ${b.name}`}>
                    <option value="">Not chosen</option>
                    {COMPOSITIONS.map((c) => <option key={c.id} value={c.id}>{c.id} — {c.name}</option>)}
                  </Select>
                </Field>
              </BeatGrid>
            </BeatBox>
          ))}
        </Card>

        <Card>
          <PickHead title="Visual language" hint="Pick one" locked={locked("visualLanguage")} onLock={(on) => setLock("visualLanguage", on)} />
          <Options list={VISUAL_LANGUAGES} isOn={(e) => e.id === recipe.visualLanguage} onPick={(e) => patch({ visualLanguage: e.id })} min={240} />
        </Card>

        <Card>
          <PickHead title="Compositions" hint="One or more" locked={locked("compositions")} onLock={(on) => setLock("compositions", on)} />
          <Options list={COMPOSITIONS} isOn={(e) => recipe.compositions.includes(e.id)} onPick={(e) => patch({ compositions: toggleIn(recipe.compositions, e.id, true) })} />
        </Card>

        <Card>
          <PickHead title="Motion vocabulary" hint="Any number" locked={locked("motion")} onLock={(on) => setLock("motion", on)} />
          <Options list={MOTION_EFFECTS} isOn={(e) => recipe.motion.includes(e.id)} onPick={(e) => patch({ motion: toggleIn(recipe.motion, e.id) })} sub={(e) => `${e.summary} Purpose: ${e.purpose}.`} />
        </Card>

        <Card>
          <PickHead title="Interaction level" hint="Pick one" locked={locked("interactionLevel")} onLock={(on) => setLock("interactionLevel", on)} />
          <Options list={INTERACTION_LEVELS} isOn={(e) => e.level === recipe.interactionLevel} onPick={(e) => patch({ interactionLevel: e.level })} min={170} />
        </Card>

        <Card>
          <PickHead title="Media direction" hint="Pick one" locked={locked("media")} onLock={(on) => setLock("media", on)} />
          <Options list={MEDIA_DIRECTIONS} isOn={(e) => e.id === recipe.media} onPick={(e) => patch({ media: e.id })} />
        </Card>

        <Card>
          <PickHead title="Responsive strategy" hint="Pick one" locked={locked("responsive")} onLock={(on) => setLock("responsive", on)} />
          <Options list={RESPONSIVE_STRATEGIES} isOn={(e) => e.id === recipe.responsive} onPick={(e) => patch({ responsive: e.id })} sub={(e) => `${e.summary} Good for ${e.goodFor}; watch out: ${e.watchOut}.`} min={260} />
        </Card>

        <Card>
          <H2>Parameter classes</H2>
          <Hint>Locked and free are yours to set above. Derived and conditional follow from the picks.</Hint>
          <ClassList>
            <li><Tag $c="gold">LOCKED</Tag> {(recipe.locked ?? []).length ? (recipe.locked ?? []).join(", ") : "Nothing pinned yet."}</li>
            {derived.map((d) => <li key={d}><Tag $c="cyan">DERIVED</Tag> {d}</li>)}
            {conditional.map((c) => <li key={c}><Tag $c="pink">CONDITIONAL</Tag> {c}</li>)}
          </ClassList>
        </Card>

        <Card>
          <Row>
            <H2>Export</H2>
            <Grow />
            <CopyButton label="Copy experience recipe" text={() => recipeText(recipe)} />
            <CopyButton label="Copy production prompt" text={() => buildProductionPrompt(recipe)} />
          </Row>
          <Row>
            <Label>Showing</Label>
            <Select value={exportKind} onChange={(e) => setExportKind(e.target.value as typeof exportKind)} aria-label="What to show" style={{ maxWidth: 280 }}>
              <option value="prompt">Production prompt (recipe + protocol)</option>
              <option value="recipe">Experience recipe</option>
              <option value="protocol">Master protocol only</option>
            </Select>
            <Grow />
            <CopyButton label="Copy what is shown" text={() => exportText} />
          </Row>
          <Pre tabIndex={0} aria-label="Export text">{exportText}</Pre>
        </Card>
      </Stack>
    </Split>
  );
}
