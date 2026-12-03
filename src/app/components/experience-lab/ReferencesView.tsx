"use client";
// P2 — reference extraction. A reference (link, uploaded picture or text) is
// read through the eight lenses; the output is a list of design rules that
// transfer to another project, not a mood board.
import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { EXTRACTION_LENSES } from "@tgv/module-page-editor/editor/experience/index";
import { Input, Label, SubtleButton, TextArea } from "@/app/styled";
import { TrashIcon } from "@/app/components/icons";
import { showNotice } from "@/app/components/dialogService";
import { rgb, t } from "@/app/theme";
import { downsizeImage, errorText, labFetch, useLabItems, type LabItem } from "./labApi";
import { AiButton, Card, CopyButton, Field, FieldHint, Grow, H2, Hint, ItemRail, Row, SaveButton, Select, Split, Stack } from "./labUi";

type RefKind = "link" | "upload" | "text";
type RefData = { kind: RefKind; source: string; notes: string; assetId?: string; lenses: Record<string, string>; rules: string[] };

const blank = (): RefData => ({ kind: "link", source: "", notes: "", lenses: {}, rules: [] });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const Thumb = styled.img`max-width: 100%; max-height: 260px; border-radius: 10px; border: 1px solid ${t("border")}; display: block;`;
const Drop = styled.button`
  padding: 22px; border-radius: 12px; border: 1px dashed rgba(${rgb.violet}, 0.45); background: rgba(${rgb.violet}, 0.05);
  color: ${t("textMuted")}; font-size: 13px; cursor: pointer; width: 100%;
  &:hover { background: rgba(${rgb.violet}, 0.1); }
`;

export function referenceText(title: string, d: RefData): string {
  const lenses = EXTRACTION_LENSES.filter((l) => d.lenses[l.id]?.trim()).map((l) => `${l.name}: ${d.lenses[l.id].trim()}`);
  const rules = d.rules.filter((r) => r.trim()).map((r, i) => `${i + 1}. ${r.trim()}`);
  return [
    `REFERENCE — ${title || "Untitled"}`,
    d.kind === "link" && d.source ? d.source : null,
    "", ...(lenses.length ? ["LENSES", ...lenses, ""] : []),
    "DESIGN RULES", ...(rules.length ? rules : ["(none yet)"]),
  ].filter((l) => l !== null).join("\n");
}

export default function ReferencesView({ id, onId, aiOn }: { id: string | null; onId: (id: string | null) => void; aiOn: boolean }) {
  const { items, error, save, remove } = useLabItems<RefData>("references");
  const briefs = useLabItems<unknown>("briefs");
  const [title, setTitle] = useState("");
  const [data, setData] = useState<RefData>(blank);
  const [briefId, setBriefId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<{ id: string | null; title: string; data: RefData; briefId: string | null }>({ id: null, title: "", data: blank(), briefId: null });
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const open = (it: LabItem<RefData> | null) => {
    const d = { ...blank(), ...(it?.data ?? {}) };
    d.lenses = { ...(d.lenses ?? {}) };
    d.rules = Array.isArray(d.rules) ? [...d.rules] : [];
    setTitle(it?.title ?? "");
    setData(d);
    setBriefId(it?.parentId ?? null);
    setLoaded({ id: it?.id ?? null, title: it?.title ?? "", data: d, briefId: it?.parentId ?? null });
  };

  useEffect(() => {
    if (!items || id === loaded.id) return;
    open(id ? items.find((x) => x.id === id) ?? null : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, items]);

  const dirty = title !== loaded.title || briefId !== loaded.briefId || !same(data, loaded.data);
  const patch = (p: Partial<RefData>) => setData((d) => ({ ...d, ...p }));

  const doSave = async (next: RefData = data): Promise<string | null> => {
    setBusy(true);
    try {
      const clean = { ...next, rules: next.rules.map((r) => r.trim()).filter(Boolean) };
      const item = await save({ id: loaded.id, title: title.trim() || "Untitled reference", data: clean, parentId: briefId });
      setTitle(item.title);
      setData(clean);
      setLoaded({ id: item.id, title: item.title, data: clean, briefId });
      onId(item.id);
      return item.id;
    } catch (e) {
      void showNotice({ title: "Couldn’t save", message: errorText(e), intent: "danger" });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      void showNotice({ title: "Not a picture", message: "Add a JPEG, PNG or WebP picture." });
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", new File([await downsizeImage(file)], "reference.jpg", { type: "image/jpeg" }));
      const j = await labFetch<{ id: string }>("assets", { method: "POST", body: form });
      patch({ kind: "upload", assetId: j.id, source: file.name });
      if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (e) {
      void showNotice({ title: "Couldn’t add the picture", message: errorText(e), intent: "danger" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const draft = async () => {
    setAiBusy(true);
    try {
      const refId = dirty || !loaded.id ? await doSave() : loaded.id;
      if (!refId) return;
      const j = await labFetch<{ draft: { lenses: Record<string, string>; rules: string[] } }>("ai/lenses", {
        method: "POST", body: JSON.stringify({ referenceId: refId }),
      });
      setData((d) => ({ ...d, lenses: { ...d.lenses, ...j.draft.lenses }, rules: [...d.rules.filter((r) => r.trim()), ...j.draft.rules] }));
    } catch (e) {
      void showNotice({ title: "No draft", message: errorText(e), intent: "danger" });
    } finally {
      setAiBusy(false);
    }
  };

  const hasSomething = data.kind === "upload" ? !!data.assetId : !!(data.source.trim() || data.notes.trim());

  return (
    <Split>
      <ItemRail
        label="Saved references" noun="reference" items={items} error={error} activeId={loaded.id}
        onOpen={(it) => onId(it.id)} onNew={() => { onId(null); open(null); }}
        onDelete={async (delId) => { await remove(delId); if (delId === loaded.id) { onId(null); open(null); } }}
      />
      <Stack>
        <Card>
          <Row>
            <H2>Reference</H2>
            <Grow />
            <CopyButton label="Copy design rules" text={() => referenceText(title, data)} />
            <SaveButton busy={busy} dirty={dirty} saved={!!loaded.id} onClick={() => void doSave()} />
          </Row>
          <Hint>Look beyond other websites: architecture, cinema, editorial design, fashion, nature, installation art. One reference at a time.</Hint>
          <Field>
            <Label>Name</Label>
            <Input $accent="violet" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What this reference is" maxLength={200} />
          </Field>
          <PillBar
            segments={[{ key: "link", label: "Link" }, { key: "upload", label: "Picture" }, { key: "text", label: "Text" }]}
            active={data.kind} onChange={(k) => patch({ kind: k as RefKind })} accent={rgb.violet} ariaLabel="Kind of reference" kind="choice"
          />
          {data.kind === "link" && (
            <Field>
              <Label>Address</Label>
              <Input $accent="violet" type="url" inputMode="url" value={data.source} onChange={(e) => patch({ source: e.target.value })} placeholder="https://…" maxLength={2000} />
            </Field>
          )}
          {data.kind === "upload" && (
            <>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => void upload(e.target.files?.[0])} />
              {data.assetId ? (
                <Row style={{ alignItems: "flex-start" }}>
                  <Thumb src={`/api/experience-lab/assets/${data.assetId}`} alt={title || "Reference picture"} />
                  <SubtleButton type="button" onClick={() => fileRef.current?.click()} disabled={uploading} style={{ padding: "0.45rem 0.9rem", fontSize: "0.8rem" }}>
                    {uploading ? "Adding…" : "Replace picture"}
                  </SubtleButton>
                </Row>
              ) : (
                <Drop
                  type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
                  onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files?.[0]); }}
                >
                  {uploading ? "Adding the picture…" : "Drop a picture here, or click to choose one"}
                </Drop>
              )}
            </>
          )}
          <Field>
            <Label>{data.kind === "text" ? "The reference, in words" : "Notes"}</Label>
            <TextArea
              $accent="violet" rows={data.kind === "text" ? 5 : 3} value={data.notes} onChange={(e) => patch({ notes: e.target.value })} maxLength={4000}
              placeholder={data.kind === "text" ? "Describe it: a building, a film scene, a garment, a place…" : "What caught your eye, and why it matters for this project."}
            />
          </Field>
          <Field>
            <Label>For brief</Label>
            <Select value={briefId ?? ""} onChange={(e) => setBriefId(e.target.value || null)} aria-label="Brief this reference belongs to">
              <option value="">No brief</option>
              {(briefs.items ?? []).map((b) => <option key={b.id} value={b.id}>{b.title || "Untitled brief"}</option>)}
            </Select>
          </Field>
        </Card>

        <Card>
          <Row>
            <H2>Eight lenses</H2>
            <Grow />
            <AiButton show={aiOn} busy={aiBusy} disabled={!hasSomething} onClick={() => void draft()}>Draft the lenses</AiButton>
          </Row>
          <Hint>Answer what you can. {aiOn ? "A draft reads the picture or the linked page and fills the lenses and rules for you to edit." : "Each answer points at a decision you can reuse."}</Hint>
          {EXTRACTION_LENSES.map((l) => (
            <Field key={l.id}>
              <Label>{l.name}</Label>
              <FieldHint>{l.question}</FieldHint>
              <TextArea
                $accent="violet" rows={2} value={data.lenses[l.id] ?? ""} maxLength={1500}
                onChange={(e) => setData((d) => ({ ...d, lenses: { ...d.lenses, [l.id]: e.target.value } }))}
              />
            </Field>
          ))}
        </Card>

        <Card>
          <Row>
            <H2>Design rules</H2>
            <Grow />
            <SubtleButton type="button" onClick={() => patch({ rules: [...data.rules, ""] })} style={{ padding: "0.4rem 0.9rem", fontSize: "0.8rem" }}>Add a rule</SubtleButton>
          </Row>
          <Hint>The output of a reference: decisions someone could apply to a different project. One sentence each, as an instruction.</Hint>
          {data.rules.length === 0 && <FieldHint>No rules yet. Add one from what the lenses showed you.</FieldHint>}
          {data.rules.map((r, i) => (
            <Row key={i} style={{ flexWrap: "nowrap" }}>
              <Input
                $accent="violet" value={r} aria-label={`Rule ${i + 1}`} maxLength={400} placeholder="Hold one element at three times the scale of everything else."
                onChange={(e) => patch({ rules: data.rules.map((x, j) => (j === i ? e.target.value : x)) })}
              />
              <IconButton label="Remove rule" tone="danger" onClick={() => patch({ rules: data.rules.filter((_, j) => j !== i) })}><TrashIcon size={14} /></IconButton>
            </Row>
          ))}
        </Card>
      </Stack>
    </Split>
  );
}
