"use client";
// Governance — the doc: read it by section, edit any section in place, and look back at or restore earlier versions.
// A save goes to every lane at once (the engine sends the update).
import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import DdmSelect from "@tgv/module-component-library/components/ui/DdmSelect";
import Markdown from "@tgv/module-component-library/components/ui/Markdown";
import { PillButton } from "@/app/styled";
import { askConfirm, showNotice } from "@/app/components/dialogService";
import { Item, Name, Row } from "@/app/components/PanelCard.styles";
import { PanelBar, PanelList, PanelMeta, PanelNote } from "@/app/components/PanelPage";
import { timeAgo } from "@/app/lib/timeAgo";
import { rgb, t } from "@/app/theme";
import GovForm from "./GovForm";
import { ProposeLaw } from "./GovLog";
import { getGov, postGov, type Doc, type Version } from "./governanceShared";

export const Page = styled(Markdown)`
  --md-accent-rgb: ${rgb.gold}; --md-ink: ${t("text")}; --md-warm: ${t("text")};
  max-width: 820px;
`;
const Block = styled.section`
  position: relative; border-radius: 10px; padding: 0 10px; margin: 0 -10px;
  > button { position: absolute; top: 0; right: 10px; opacity: 0.35; }
  &:hover > button, > button:focus-visible { opacity: 1; }
  @media (hover: none) { > button { opacity: 1; } }
`;
const Diff = styled.pre`margin: 0; font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;`;
const Line = styled.span<{ $k: string }>`
  display: block; padding: 0 8px; border-left: 3px solid transparent;
  ${(p) => (p.$k === "+" ? `background: rgba(${rgb.green}, 0.13); border-color: rgba(${rgb.green}, 0.7);` : p.$k === "-" ? `background: rgba(${rgb.red}, 0.12); border-color: rgba(${rgb.red}, 0.7); text-decoration: line-through; opacity: 0.75;` : "")}
`;

/** The doc cut at its main headings: each piece is edited on its own. */
function blocksOf(doc: Doc) {
  const lines = doc.text.replace(/\n$/, "").split("\n");
  const starts = doc.sections.filter((s) => s.level === 2).map((s) => ({ anchor: s.anchor, title: s.title, from: s.line - 1 }));
  const all = [{ anchor: "", title: "the introduction", from: 0 }, ...starts];
  return all.map((b, i) => ({ ...b, to: all[i + 1]?.from ?? lines.length })).filter((b) => b.to > b.from)
    .map((b) => ({ ...b, text: lines.slice(b.from, b.to).join("\n") }));
}

export default function GovDoc({ doc, at, onChanged }: { doc: Doc; at: string; onChanged: () => Promise<void> }) {
  const [editing, setEditing] = useState<string | null>(null); // a section's anchor
  const [panel, setPanel] = useState<"versions" | "propose" | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const blocks = useMemo(() => blocksOf(doc), [doc]);

  useEffect(() => {
    if (at) root.current?.querySelector(`[data-anchor="${CSS.escape(at)}"]`)?.scrollIntoView({ block: "start" });
  }, [at]);

  const save = async (index: number, values: Record<string, string>) => {
    const next = blocks.map((b, i) => (i === index ? values.text.trim() + "\n" : b.text)).join("\n") + "\n";
    try {
      await postGov({ do: "save", base: doc.base, text: next.replace(/\n+$/, "\n"), why: values.why });
    } catch (e) {
      if ((e as Error).message.startsWith("CONFLICT")) {
        await onChanged(); // the form keeps the person's words; the doc under it is now the newer one
        throw new Error("Someone changed the doc while you were writing. Your text is still in the box: check the newer version, then save again.");
      }
      throw e;
    }
    setEditing(null);
    await onChanged();
  };

  return (
    <div ref={root} style={{ display: "grid", gap: 12 }}>
      <PanelBar>
        {doc.canDecide && <PillButton type="button" $color="gold" $active={panel === "propose"} onClick={() => setPanel(panel === "propose" ? null : "propose")}>Propose a law</PillButton>}
        <PillButton type="button" $color="cyan" $active={panel === "versions"} aria-expanded={panel === "versions"} onClick={() => setPanel(panel === "versions" ? null : "versions")}>Versions</PillButton>
        {doc.version && <PanelMeta>changed {timeAgo(doc.version.at)}{doc.version.by ? ` by ${doc.version.by}` : ""}</PanelMeta>}
      </PanelBar>
      {panel === "propose" && <ProposeLaw sections={doc.sections} onCancel={() => setPanel(null)} onDone={async () => { setPanel(null); await onChanged(); }} />}
      {panel === "versions" ? <Versions canDecide={!!doc.canDecide} onChanged={onChanged} /> : blocks.map((b, i) => (
        <Block key={b.anchor || "top"} aria-label={b.title}>
          {editing === b.anchor ? (
            <GovForm
              submit="Save for every lane" onCancel={() => setEditing(null)} onSubmit={(v) => save(i, v)}
              fields={[{ key: "text", label: `Editing ${b.title}`, kind: "area", value: b.text.trimEnd(), required: true, rows: Math.min(26, b.text.split("\n").length + 4) }, { key: "why", label: "What changed (optional)", max: 200 }]}
            />
          ) : (
            <>
              <Page body={b.text} />
              {doc.canDecide && editing === null && <PillButton type="button" $color="gold" aria-label={`Edit ${b.title}`} onClick={() => setEditing(b.anchor)}>Edit</PillButton>}
            </>
          )}
        </Block>
      ))}
    </div>
  );
}

function Versions({ canDecide, onChanged }: { canDecide: boolean; onChanged: () => Promise<void> }) {
  const [list, setList] = useState<Version[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pair, setPair] = useState<{ from: string; to: string } | null>(null);
  const [lines, setLines] = useState<{ k: string; t: string }[] | null>(null);

  const load = () => getGov<{ versions: Version[] }>("versions").then((j) => setList(j.versions)).catch((e: Error) => setError(e.message));
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    if (!pair) return;
    let live = true;
    setLines(null);
    getGov<{ lines: { k: string; t: string }[] }>("compare", { at: pair.from, to: pair.to })
      .then((j) => { if (live) setLines(j.lines); })
      .catch((e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [pair]);

  const restore = async (v: Version) => {
    if (!(await askConfirm({ title: "Restore this version?", message: `The doc goes back to “${v.what}” (${v.at.slice(0, 10)}) and every lane gets it. Today’s version stays in this list.`, confirmLabel: "Restore" }))) return;
    try {
      await postGov({ do: "restore", at: v.sha });
      setPair(null);
      await Promise.all([load(), onChanged()]);
    } catch (e) {
      showNotice({ title: "Couldn’t restore", message: (e as Error).message });
    }
  };

  if (error) return <PanelNote role="alert">{error}</PanelNote>;
  if (!list) return <PanelNote>Loading versions…</PanelNote>;
  const options = [{ key: "", label: "Now" }, ...list.map((v) => ({ key: v.sha, label: `${v.at.slice(0, 16).replace("T", " ")} · ${v.what}` }))];
  return (
    <>
      {pair && (
        <Item><div style={{ gridColumn: "1 / -1", display: "grid", gap: 10, minWidth: 0 }}>
          <Row>
            <DdmSelect ariaLabel="From version" value={pair.from} onChange={(from) => setPair({ ...pair, from })} options={options.slice(1)} />
            to
            <DdmSelect ariaLabel="To version" value={pair.to} onChange={(to) => setPair({ ...pair, to })} options={options} />
            <PillButton type="button" $color="cyan" onClick={() => setPair(null)}>Close</PillButton>
          </Row>
          {!lines ? <PanelNote>Comparing…</PanelNote> : !lines.length ? <PanelNote>These two are the same.</PanelNote>
            : <Diff>{lines.map((l, i) => <Line key={i} $k={l.k}>{l.k === "@" ? "⋯" : l.t || " "}</Line>)}</Diff>}
        </div></Item>
      )}
      <PanelList>
        {list.map((v, i) => (
          <Item key={v.sha}>
            <div style={{ minWidth: 0 }}>
              <Name>{v.what}</Name>
              <PanelNote>{v.by ?? "a lane"} · {timeAgo(v.at)}{i === 0 ? " · in use now" : ""}</PanelNote>
            </div>
            <Row>
              {(i > 0 || list.length > 1) && <PillButton type="button" $color="cyan" onClick={() => setPair(i ? { from: v.sha, to: "" } : { from: list[1].sha, to: "" })}>{i ? "Compare" : "What changed"}</PillButton>}
              {canDecide && i > 0 && <PillButton type="button" $color="gold" onClick={() => void restore(v)}>Restore</PillButton>}
            </Row>
          </Item>
        ))}
      </PanelList>
    </>
  );
}
