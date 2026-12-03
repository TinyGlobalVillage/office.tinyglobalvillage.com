"use client";
// P2 — the creative brief: seven fields and a creative tension. Saved per
// owner. With the AI helper on, a brief can ask for recommended recipe picks
// and start a recipe from them.
import { useEffect, useMemo, useState } from "react";
import {
  BRIEF_FIELDS, TENSION_PAIRS, blankRecipe, beatsFor, briefText, emptyBrief, entryLabel,
  findComposition, findInteractionLevel, findMediaDirection, findMotionEffect, findNarrative, findResponsiveStrategy,
  findVisualLanguage, INTERACTION_LEVELS, type CreativeBrief, type ExperienceRecipe,
} from "@tgv/module-page-editor/editor/experience/index";
import { Input, Label, PillButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { errorText, labFetch, useLabItems, type LabItem } from "./labApi";
import { AiButton, Card, CopyButton, Field, FieldHint, Grow, H2, Hint, ItemRail, Row, SaveButton, Split, Stack, Tag } from "./labUi";

type Pick = { id: string; reason: string };
type Recommendation = {
  creativeIntention: string; narrative: Pick; visualLanguage: Pick; compositions: Pick[]; motion: Pick[];
  interaction: Pick; media: Pick; responsive: Pick;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export default function BriefView({
  id, onId, aiOn, onStartRecipe,
}: {
  id: string | null; onId: (id: string | null) => void; aiOn: boolean;
  onStartRecipe: (recipe: ExperienceRecipe, briefId: string | null) => void;
}) {
  const { items, error, save, remove } = useLabItems<CreativeBrief>("briefs");
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState<CreativeBrief>(emptyBrief);
  const [loaded, setLoaded] = useState<{ id: string | null; title: string; brief: CreativeBrief }>({ id: null, title: "", brief: emptyBrief() });
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [freeA, setFreeA] = useState("");
  const [freeB, setFreeB] = useState("");

  const open = (it: LabItem<CreativeBrief> | null) => {
    const b = { ...emptyBrief(), ...(it?.data ?? {}) };
    setTitle(it?.title ?? "");
    setBrief(b);
    setLoaded({ id: it?.id ?? null, title: it?.title ?? "", brief: b });
    setRec(null);
    const known = b.tension && TENSION_PAIRS.some((p) => p[0] === b.tension![0] && p[1] === b.tension![1]);
    setFreeA(b.tension && !known ? b.tension[0] : "");
    setFreeB(b.tension && !known ? b.tension[1] : "");
  };

  // Arrive on a link (?id=) or follow the rail.
  useEffect(() => {
    if (!items || id === loaded.id) return;
    open(id ? items.find((x) => x.id === id) ?? null : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, items]);

  const dirty = title !== loaded.title || !same(brief, loaded.brief);
  const setField = (key: keyof CreativeBrief, value: string) => setBrief((b) => ({ ...b, [key]: value }));
  const setTension = (pair: [string, string] | undefined) => setBrief((b) => ({ ...b, tension: pair }));
  const isPair = (p: readonly [string, string]) => brief.tension?.[0] === p[0] && brief.tension?.[1] === p[1];

  const doSave = async (): Promise<string | null> => {
    setBusy(true);
    try {
      const item = await save({ id: loaded.id, title: title.trim() || brief.subject.trim().slice(0, 60) || "Untitled brief", data: brief });
      setTitle(item.title);
      setLoaded({ id: item.id, title: item.title, brief });
      onId(item.id);
      return item.id;
    } catch (e) {
      void showNotice({ title: "Couldn’t save", message: errorText(e), intent: "danger" });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const recommend = async () => {
    setAiBusy(true);
    try {
      const j = await labFetch<{ draft: Recommendation }>("ai/recommend", { method: "POST", body: JSON.stringify({ brief }) });
      setRec(j.draft);
    } catch (e) {
      void showNotice({ title: "No recommendation", message: errorText(e), intent: "danger" });
    } finally {
      setAiBusy(false);
    }
  };

  const startRecipe = async (fromRec: boolean) => {
    const briefId = dirty || !loaded.id ? await doSave() : loaded.id;
    const recipe = blankRecipe(title.trim() || brief.subject.trim().slice(0, 60));
    recipe.brief = brief;
    if (fromRec && rec) {
      recipe.creativeIntention = rec.creativeIntention;
      recipe.narrative = rec.narrative.id;
      recipe.visualLanguage = rec.visualLanguage.id;
      recipe.compositions = [...new Set(rec.compositions.map((c) => c.id))];
      recipe.motion = [...new Set(rec.motion.map((m) => m.id))];
      recipe.interactionLevel = INTERACTION_LEVELS.find((l) => l.id === rec.interaction.id)?.level ?? 2;
      recipe.media = rec.media.id;
      recipe.responsive = rec.responsive.id;
    }
    recipe.beats = beatsFor(recipe.narrative);
    onStartRecipe(recipe, briefId);
  };

  const recRows = useMemo(() => {
    if (!rec) return [];
    return [
      ["Narrative", entryLabel(findNarrative(rec.narrative.id), rec.narrative.id), rec.narrative.reason],
      ["Visual language", entryLabel(findVisualLanguage(rec.visualLanguage.id), rec.visualLanguage.id), rec.visualLanguage.reason],
      ...rec.compositions.map((c) => ["Composition", entryLabel(findComposition(c.id), c.id), c.reason]),
      ...rec.motion.map((m) => ["Motion", entryLabel(findMotionEffect(m.id), m.id), m.reason]),
      ["Interaction", entryLabel(findInteractionLevel(INTERACTION_LEVELS.find((l) => l.id === rec.interaction.id)?.level), rec.interaction.id), rec.interaction.reason],
      ["Media", entryLabel(findMediaDirection(rec.media.id), rec.media.id), rec.media.reason],
      ["Responsive", entryLabel(findResponsiveStrategy(rec.responsive.id), rec.responsive.id), rec.responsive.reason],
    ] as [string, string, string][];
  }, [rec]);

  return (
    <Split>
      <ItemRail
        label="Saved briefs" noun="brief" items={items} error={error} activeId={loaded.id}
        onOpen={(it) => onId(it.id)} onNew={() => { onId(null); open(null); }}
        onDelete={async (delId) => { await remove(delId); if (delId === loaded.id) { onId(null); open(null); } }}
      />
      <Stack>
        <Card>
          <Row>
            <H2>Creative brief</H2>
            <Grow />
            <CopyButton label="Copy creative brief" text={() => `${title.trim() || "Creative brief"}\n\n${briefText(brief)}`} />
            <SaveButton busy={busy} dirty={dirty} saved={!!loaded.id} onClick={() => void doSave()} />
          </Row>
          <Hint>Define the experience before the interface. Short, specific answers work best; the anti-reference matters as much as the rest.</Hint>
          <Field>
            <Label>Name</Label>
            <Input $accent="violet" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What this brief is called in the list" maxLength={200} />
          </Field>
          {BRIEF_FIELDS.map((f) => (
            <Field key={f.key}>
              <Label>{f.label}</Label>
              <TextArea
                $accent="violet" rows={2} value={(brief[f.key] as string) ?? ""} placeholder={f.hint}
                onChange={(e) => setField(f.key, e.target.value)} maxLength={2000}
              />
            </Field>
          ))}
        </Card>

        <Card>
          <H2>Creative tension</H2>
          <Hint>Two qualities not ordinarily paired make a more interesting start than naming a style. Pick a pair, or write your own.</Hint>
          <Row>
            {TENSION_PAIRS.map((p) => (
              <PillButton
                key={p.join("-")} type="button" $color="violet" $active={isPair(p)} aria-pressed={isPair(p)}
                onClick={() => { setFreeA(""); setFreeB(""); setTension(isPair(p) ? undefined : [p[0], p[1]]); }}
              >
                {p[0]} × {p[1]}
              </PillButton>
            ))}
          </Row>
          <Row>
            <Input
              $accent="violet" value={freeA} placeholder="One quality" aria-label="Your own tension, first quality" style={{ maxWidth: 200 }} maxLength={60}
              onChange={(e) => { setFreeA(e.target.value); setTension(e.target.value.trim() && freeB.trim() ? [e.target.value.trim(), freeB.trim()] : undefined); }}
            />
            <span aria-hidden>×</span>
            <Input
              $accent="violet" value={freeB} placeholder="Its unlikely partner" aria-label="Your own tension, second quality" style={{ maxWidth: 200 }} maxLength={60}
              onChange={(e) => { setFreeB(e.target.value); setTension(freeA.trim() && e.target.value.trim() ? [freeA.trim(), e.target.value.trim()] : undefined); }}
            />
            {brief.tension && <Tag>{brief.tension[0]} × {brief.tension[1]}</Tag>}
          </Row>
        </Card>

        <Card>
          <H2>Next: a recipe</H2>
          <Hint>A recipe makes one pick from each library for this brief. Start one by hand{aiOn ? ", or ask for recommended picks first." : "."}</Hint>
          <Row>
            <PillButton type="button" $color="violet" onClick={() => void startRecipe(false)} style={{ padding: "0.5rem 0.9rem" }}>Start a recipe from this brief</PillButton>
            <AiButton show={aiOn} busy={aiBusy} disabled={!brief.subject.trim()} onClick={() => void recommend()}>Recommend picks</AiButton>
          </Row>
          {aiOn && !brief.subject.trim() && <FieldHint>Fill in the subject to ask for recommendations.</FieldHint>}
          {rec && (
            <Stack $gap={10}>
              <Hint style={{ color: "inherit" }}><strong>Creative intention.</strong> {rec.creativeIntention}</Hint>
              {recRows.map(([kind, name, reason], i) => (
                <div key={`${kind}-${i}`} style={{ display: "grid", gap: 2 }}>
                  <Row><Label>{kind}</Label><Tag>{name}</Tag></Row>
                  <Hint>{reason}</Hint>
                </div>
              ))}
              <Row>
                <PillButton type="button" $color="orange" onClick={() => void startRecipe(true)} style={{ padding: "0.5rem 0.9rem" }}>Start a recipe with these picks</PillButton>
                <FieldHint>An AI draft: every pick stays editable in the recipe.</FieldHint>
              </Row>
            </Stack>
          )}
        </Card>
      </Stack>
    </Split>
  );
}
