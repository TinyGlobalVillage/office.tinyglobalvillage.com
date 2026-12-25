"use client";
// Governance — the table of contents, and the files the doc rests on (each rule it names, plus every agent's startup file).
import { useEffect, useState } from "react";
import styled from "styled-components";
import { By, Chip, Desc, Item, Name, Top, Where } from "@/app/components/PanelCard.styles";
import { PanelBar, PanelFilter, PanelList, PanelNote } from "@/app/components/PanelPage";
import { timeAgo } from "@/app/lib/timeAgo";
import { Page } from "./GovDoc";
import { getGov, type Doc, type RuleFile } from "./governanceShared";

const Open = styled(Item).attrs({ as: "button", type: "button" })<{ $in?: number }>`
  font: inherit; color: inherit; text-align: left; cursor: pointer; width: 100%; grid-template-columns: minmax(0, 1fr);
  ${(p) => (p.$in ? `margin-left: ${p.$in * 18}px; width: calc(100% - ${p.$in * 18}px);` : "")}
`;
const ROLE = { doc: { label: "The doc", glow: "gold" }, rule: { label: "Rules", glow: "cyan" }, startup: { label: "Startup file", glow: "violet" } } as const;

export function GovContents({ doc, onOpen }: { doc: Doc; onOpen: (anchor: string) => void }) {
  return (
    <PanelList as="nav" aria-label="Table of contents">
      {doc.sections.map((s) => (
        <Open key={s.anchor} $in={Math.max(0, s.level - 2)} onClick={() => onOpen(s.anchor)}>
          <Name as="span">{s.title}</Name>
          {s.about && <Desc as="span">{s.about}</Desc>}
        </Open>
      ))}
    </PanelList>
  );
}

export default function GovFiles({ file, onOpen }: { file: string; onOpen: (path: string) => void }) {
  const [files, setFiles] = useState<RuleFile[] | null>(null);
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { getGov<{ files: RuleFile[] }>("files").then((j) => setFiles(j.files)).catch((e: Error) => setError(e.message)); }, []);
  useEffect(() => {
    if (!file) return;
    let live = true;
    setText(null);
    setError(null);
    getGov<{ text: string }>("files", { path: file }).then((j) => { if (live) setText(j.text); }).catch((e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [file]);

  if (file) {
    return (
      <>
        <PanelBar><PanelFilter type="button" aria-label="Back to every file" onClick={() => onOpen("")}>{file.split("/").pop()}</PanelFilter></PanelBar>
        {error ? <PanelNote role="alert">{error}</PanelNote> : text === null ? <PanelNote>Opening…</PanelNote> : <Page body={text} />}
      </>
    );
  }
  if (error) return <PanelNote role="alert">{error}</PanelNote>;
  if (!files) return <PanelNote>Loading files…</PanelNote>;
  return (
    <PanelList>
      {files.map((f) => (
        <Open key={f.path} onClick={() => onOpen(f.path)}>
          <Top><Name as="span">{f.title}</Name><Chip $c={ROLE[f.role].glow}>{ROLE[f.role].label}</Chip><By>changed {timeAgo(f.changedAt)}</By></Top>
          <Where>{f.path}</Where>
        </Open>
      ))}
    </PanelList>
  );
}
