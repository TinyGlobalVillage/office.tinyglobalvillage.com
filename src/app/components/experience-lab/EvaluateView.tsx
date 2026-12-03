"use client";
// P5 — the quality evaluator. Ten criteria rated 0–10 make a score out of
// 100; a must-pass criterion rated low is flagged whatever the total. The
// refinement helper turns a symptom into a cause and a change. With the AI
// helper on, a page can be shot at three screen sizes (or pictures dropped)
// and the rubric drafted from them.
import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { DIAGNOSES, QUALITY_CRITERIA, RATING_MAX, scoreQuality } from "@tgv/module-page-editor/editor/experience/index";
import { Input, Label, PillButton, SubtleButton, TextArea } from "@/app/styled";
import { TrashIcon } from "@/app/components/icons";
import { showNotice } from "@/app/components/dialogService";
import { colors, rgb, t } from "@/app/theme";
import { blobToDataUrl, downsizeImage, errorText, labFetch, useLabItems, type LabItem } from "./labApi";
import { AiButton, Card, CopyButton, Field, FieldHint, Grow, H2, Hint, ItemRail, Row, SaveButton, Select, Split, Stack, Tag } from "./labUi";

type EvalData = { pageUrl: string; ratings: Record<string, number>; notes: Record<string, string>; summary: string; symptom?: string };
type Shot = { screen: string; dataUrl: string };

const SCREENS = ["desktop", "tablet", "mobile"] as const;
const SCREEN_LABEL: Record<string, string> = { desktop: "Desktop", tablet: "Tablet", mobile: "Phone" };

/** What to change for each likely cause the framework names. */
const REMEDY: Record<string, string> = {
  "lacks depth": "Separate foreground, middle and background: overlap two layers, or put atmosphere behind the focal element.",
  "lacks hierarchy": "Choose one dominant element per screen and make it clearly larger or heavier. Quiet everything else.",
  "lacks rhythm": "Set one repeating interval (a spacing, a column, a beat) and break it once, on purpose.",
  "lacks alignment": "Bring elements onto shared edges or a grid. Remove positions that relate to nothing.",
  "lacks a strong concept": "Go back to the brief’s central metaphor and tension. Replace one stock pattern with something only this subject would have.",
  "too much movement": "Give every animation a purpose and remove those without one. Lengthen the pauses between the rest.",
  "inconsistent materiality": "Hold the visual language’s materials everywhere: one surface treatment, one light source.",
};

const blank = (): EvalData => ({ pageUrl: "", ratings: {}, notes: {}, summary: "" });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const Score = styled.div`display: flex; align-items: baseline; gap: 6px; font-weight: 800;`;
const Big = styled.span`font-size: 40px; line-height: 1; color: ${colors.violet};`;
const CritRow = styled.div`display: grid; grid-template-columns: minmax(0, 1fr) 190px; gap: 6px 16px; padding: 12px 0; border-top: 1px solid ${t("border")}; @media (max-width: 700px) { grid-template-columns: 1fr; }`;
const Range = styled.input`width: 100%; accent-color: ${colors.violet};`;
const Shots = styled.div`display: grid; gap: 10px; grid-template-columns: repeat(3, minmax(0, 1fr)); @media (max-width: 700px) { grid-template-columns: 1fr; }`;
const ShotBox = styled.div`border: 1px dashed rgba(${rgb.violet}, 0.4); border-radius: 10px; padding: 8px; display: grid; gap: 6px; align-content: start; min-height: 120px;`;
const ShotImg = styled.img`width: 100%; max-height: 260px; object-fit: cover; object-position: top; border-radius: 6px; display: block;`;
const ShotPick = styled.button`background: none; border: none; color: ${t("textMuted")}; font-size: 12.5px; cursor: pointer; padding: 18px 6px; width: 100%; &:hover { color: ${colors.violet}; }`;

export function evaluationText(title: string, d: EvalData): string {
  const s = scoreQuality(d.ratings);
  const name = (id: string) => QUALITY_CRITERIA.find((c) => c.id === id)?.name ?? id;
  return [
    `EVALUATION — ${title || "Untitled"}`,
    d.pageUrl || null,
    `Score: ${s.total}/100 (${s.rated} of ${QUALITY_CRITERIA.length} rated)`,
    s.mustFix.length ? `Must fix: ${s.mustFix.map(name).join(", ")}` : null,
    s.weakest ? `Refine first: ${name(s.weakest)}` : null,
    "",
    ...QUALITY_CRITERIA.map((c) => {
      const r = d.ratings[c.id];
      const note = d.notes[c.id]?.trim();
      return `${c.name}: ${typeof r === "number" ? `${r}/${RATING_MAX}` : "not rated"}${note ? ` — ${note}` : ""}`;
    }),
    ...(d.summary.trim() ? ["", d.summary.trim()] : []),
  ].filter((l) => l !== null).join("\n");
}

export default function EvaluateView({
  id, onId, aiOn, canCapture,
}: { id: string | null; onId: (id: string | null) => void; aiOn: boolean; canCapture: boolean }) {
  const { items, error, save, remove } = useLabItems<EvalData>("evaluations");
  const recipes = useLabItems<unknown>("recipes");
  const [title, setTitle] = useState("");
  const [data, setData] = useState<EvalData>(blank);
  const [recipeId, setRecipeId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<{ id: string | null; title: string; data: EvalData; recipeId: string | null }>({ id: null, title: "", data: blank(), recipeId: null });
  const [busy, setBusy] = useState(false);
  const [shots, setShots] = useState<Record<string, string>>({});
  const [capturing, setCapturing] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pickFor = useRef<string>("desktop");

  const open = (it: LabItem<EvalData> | null) => {
    const d = { ...blank(), ...(it?.data ?? {}) };
    d.ratings = { ...(d.ratings ?? {}) };
    d.notes = { ...(d.notes ?? {}) };
    setTitle(it?.title ?? "");
    setData(d);
    setRecipeId(it?.parentId ?? null);
    setLoaded({ id: it?.id ?? null, title: it?.title ?? "", data: d, recipeId: it?.parentId ?? null });
    setShots({});
  };

  useEffect(() => {
    if (!items || id === loaded.id) return;
    open(id ? items.find((x) => x.id === id) ?? null : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, items]);

  const dirty = title !== loaded.title || recipeId !== loaded.recipeId || !same(data, loaded.data);
  const score = useMemo(() => scoreQuality(data.ratings), [data.ratings]);
  const critName = (cid: string) => QUALITY_CRITERIA.find((c) => c.id === cid)?.name ?? cid;

  const rate = (cid: string, v: number | null) =>
    setData((d) => {
      const ratings = { ...d.ratings };
      if (v === null) delete ratings[cid];
      else ratings[cid] = v;
      return { ...d, ratings };
    });

  const doSave = async () => {
    setBusy(true);
    try {
      const item = await save({ id: loaded.id, title: title.trim() || data.pageUrl.trim() || "Untitled evaluation", data, parentId: recipeId });
      setTitle(item.title);
      setLoaded({ id: item.id, title: item.title, data, recipeId });
      onId(item.id);
    } catch (e) {
      void showNotice({ title: "Couldn’t save", message: errorText(e), intent: "danger" });
    } finally {
      setBusy(false);
    }
  };

  const capture = async () => {
    setCapturing(true);
    try {
      const j = await labFetch<{ shots: Shot[] }>("capture", { method: "POST", body: JSON.stringify({ url: data.pageUrl }) });
      setShots(Object.fromEntries(j.shots.map((s) => [s.screen, s.dataUrl])));
    } catch (e) {
      void showNotice({ title: "Couldn’t capture the page", message: errorText(e), detail: "You can add a picture for each screen by hand instead.", intent: "danger" });
    } finally {
      setCapturing(false);
    }
  };

  const addShot = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      const dataUrl = await blobToDataUrl(await downsizeImage(file, 2400, 0.78));
      setShots((s) => ({ ...s, [pickFor.current]: dataUrl }));
    } catch (e) {
      void showNotice({ title: "Couldn’t read the picture", message: errorText(e), intent: "danger" });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const draft = async () => {
    setAiBusy(true);
    try {
      const j = await labFetch<{ draft: { ratings: Record<string, number | null>; notes: Record<string, string>; summary: string } }>("ai/rubric", {
        method: "POST",
        body: JSON.stringify({
          pageUrl: data.pageUrl, recipeId,
          shots: SCREENS.filter((s) => shots[s]).map((s) => ({ screen: SCREEN_LABEL[s], dataUrl: shots[s] })),
        }),
      });
      setData((d) => {
        const ratings = { ...d.ratings };
        for (const c of QUALITY_CRITERIA) {
          const v = j.draft.ratings[c.id];
          if (typeof v === "number") ratings[c.id] = Math.min(RATING_MAX, Math.max(0, Math.round(v)));
        }
        return { ...d, ratings, notes: { ...d.notes, ...j.draft.notes }, summary: j.draft.summary || d.summary };
      });
    } catch (e) {
      void showNotice({ title: "No draft", message: errorText(e), intent: "danger" });
    } finally {
      setAiBusy(false);
    }
  };

  const diagnosis = DIAGNOSES.find((d) => d.symptom === data.symptom);
  const shotCount = SCREENS.filter((s) => shots[s]).length;

  return (
    <Split>
      <ItemRail
        label="Saved evaluations" noun="evaluation" items={items} error={error} activeId={loaded.id}
        onOpen={(it) => onId(it.id)} onNew={() => { onId(null); open(null); }}
        onDelete={async (delId) => { await remove(delId); if (delId === loaded.id) { onId(null); open(null); } }}
      />
      <Stack>
        <Card>
          <Row>
            <H2>Evaluation</H2>
            <Grow />
            <CopyButton label="Copy evaluation" text={() => evaluationText(title, data)} />
            <SaveButton busy={busy} dirty={dirty} saved={!!loaded.id} onClick={() => void doSave()} />
          </Row>
          <Field>
            <Label>Name</Label>
            <Input $accent="violet" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What is being evaluated" maxLength={200} />
          </Field>
          <Field>
            <Label>Page address</Label>
            <Input $accent="violet" type="url" inputMode="url" value={data.pageUrl} onChange={(e) => setData((d) => ({ ...d, pageUrl: e.target.value }))} placeholder="https://…" maxLength={500} />
          </Field>
          <Field>
            <Label>Recipe</Label>
            <Select value={recipeId ?? ""} onChange={(e) => setRecipeId(e.target.value || null)} aria-label="Recipe this page was built from">
              <option value="">No recipe</option>
              {(recipes.items ?? []).map((r) => <option key={r.id} value={r.id}>{r.title || "Untitled recipe"}</option>)}
            </Select>
          </Field>
        </Card>

        {aiOn && (
          <Card>
            <Row>
              <H2>Pictures of the page</H2>
              <Grow />
              {canCapture && (
                <SubtleButton type="button" disabled={capturing || !data.pageUrl.trim()} onClick={() => void capture()} style={{ padding: "0.5rem 0.9rem", fontSize: "0.8rem" }}>
                  {capturing ? "Capturing three screens…" : "Capture from the address"}
                </SubtleButton>
              )}
              <AiButton show busy={aiBusy} disabled={shotCount === 0} onClick={() => void draft()}>Draft the rubric</AiButton>
            </Row>
            <Hint>
              {canCapture
                ? "Capture shoots the public page at desktop, tablet and phone widths. You can also add a picture to any screen by hand."
                : "This server has no browser to capture with. Add a picture for each screen by hand."}
              {" "}Pictures are used for the draft and not stored.
            </Hint>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void addShot(e.target.files?.[0])} />
            <Shots>
              {SCREENS.map((s) => (
                <ShotBox
                  key={s} onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); pickFor.current = s; void addShot(e.dataTransfer.files?.[0]); }}
                >
                  <Row>
                    <Label>{SCREEN_LABEL[s]}</Label>
                    <Grow />
                    {shots[s] && (
                      <IconButton label="Remove picture" tone="danger" onClick={() => setShots((all) => { const n = { ...all }; delete n[s]; return n; })}><TrashIcon size={13} /></IconButton>
                    )}
                  </Row>
                  {shots[s]
                    ? <ShotImg src={shots[s]} alt={`The page on a ${SCREEN_LABEL[s].toLowerCase()} screen`} />
                    : <ShotPick type="button" onClick={() => { pickFor.current = s; fileRef.current?.click(); }}>Drop a picture, or click to choose</ShotPick>}
                </ShotBox>
              ))}
            </Shots>
          </Card>
        )}

        <Card>
          <Row>
            <H2>Rubric</H2>
            <Grow />
            <Score aria-live="polite"><Big>{score.total}</Big><span>/ 100</span></Score>
          </Row>
          <Row>
            <FieldHint>{score.rated} of {QUALITY_CRITERIA.length} rated. Unrated criteria count as 0.</FieldHint>
            {score.mustFix.map((m) => <Tag key={m} $c="red">Must fix: {critName(m)}</Tag>)}
            {score.weakest && score.rated > 1 && <Tag $c="gold">Refine first: {critName(score.weakest)}</Tag>}
          </Row>
          <div>
            {QUALITY_CRITERIA.map((c) => {
              const v = data.ratings[c.id];
              const rated = typeof v === "number";
              return (
                <CritRow key={c.id}>
                  <div style={{ display: "grid", gap: 6, minWidth: 0 }}>
                    <Row style={{ gap: 6 }}>
                      <Tag>{c.id}</Tag><strong style={{ fontSize: 13.5 }}>{c.name}</strong>
                      {c.mustPass && <Tag $c="red">Must pass</Tag>}
                    </Row>
                    <FieldHint>{c.question}</FieldHint>
                    <TextArea
                      $accent="violet" rows={2} value={data.notes[c.id] ?? ""} placeholder="What you saw" maxLength={1200} aria-label={`Note for ${c.name}`}
                      onChange={(e) => setData((d) => ({ ...d, notes: { ...d.notes, [c.id]: e.target.value } }))}
                    />
                  </div>
                  <div style={{ display: "grid", gap: 4, alignContent: "start" }}>
                    <Row>
                      <strong style={{ fontSize: 18, color: rated ? colors.violet : undefined, opacity: rated ? 1 : 0.4 }}>{rated ? v : "–"}</strong>
                      <FieldHint>/ {RATING_MAX}</FieldHint>
                      <Grow />
                      {rated && <SubtleButton type="button" onClick={() => rate(c.id, null)} style={{ padding: "0.2rem 0.6rem", fontSize: "0.7rem" }}>Clear</SubtleButton>}
                    </Row>
                    <Range
                      type="range" min={0} max={RATING_MAX} step={1} value={rated ? v : 0} aria-label={`Rating for ${c.name}`}
                      aria-valuetext={rated ? `${v} of ${RATING_MAX}` : "Not rated"} onChange={(e) => rate(c.id, Number(e.target.value))}
                    />
                  </div>
                </CritRow>
              );
            })}
          </div>
          <Field>
            <Label>Summary</Label>
            <TextArea $accent="violet" rows={3} value={data.summary} onChange={(e) => setData((d) => ({ ...d, summary: e.target.value }))} placeholder="The weakest aspect, and the first thing to change." maxLength={2000} />
          </Field>
        </Card>

        <Card>
          <H2>Refinement helper</H2>
          <Hint>Diagnose before changing anything: fix the cause, never add another decorative element. How does the page feel?</Hint>
          <Row>
            {DIAGNOSES.map((d) => (
              <PillButton
                key={d.symptom} type="button" $color="violet" $active={data.symptom === d.symptom} aria-pressed={data.symptom === d.symptom}
                onClick={() => setData((x) => ({ ...x, symptom: x.symptom === d.symptom ? undefined : d.symptom }))}
              >
                {d.symptom}
              </PillButton>
            ))}
          </Row>
          {diagnosis && diagnosis.likelyCauses.map((cause) => (
            <div key={cause} style={{ display: "grid", gap: 2 }}>
              <Row><Label>Likely cause</Label><Tag $c="gold">{cause}</Tag></Row>
              <Hint style={{ color: "inherit" }}>{REMEDY[cause] ?? "Look for the decision that causes it and change that one decision."}</Hint>
            </div>
          ))}
        </Card>
      </Stack>
    </Split>
  );
}
