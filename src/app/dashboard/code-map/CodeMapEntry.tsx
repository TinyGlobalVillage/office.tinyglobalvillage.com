"use client";
// Code Map — one entry: what it is called, what it is, where it lives; copy the path, write our description.
import { useState } from "react";
import styled from "styled-components";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { GlowButton, SubtleButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { ArrowRightIcon, CheckIcon, CopyIcon, EditIcon } from "@/app/components/icons";
import { colors, rgb, t, type GlowColor } from "@/app/theme";
import { kindGlow, type Entry } from "./codeMapShared";

const Item = styled.article`
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; padding: 10px 12px; align-items: start;
  border: 1px solid ${t("border")}; border-radius: 10px; background: ${t("inputBg")};
  &:hover { border-color: rgba(${rgb.cyan}, 0.35); }
`;
const Top = styled.div`display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px;`;
const Name = styled.h3`margin: 0; font-weight: 700; font-size: 14px; overflow-wrap: anywhere;`;
const Chip = styled.span<{ $c: GlowColor }>`
  padding: 1px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: ${(p) => colors[p.$c]}; background: rgba(${(p) => rgb[p.$c]}, 0.12); border: 1px solid rgba(${(p) => rgb[p.$c]}, 0.3);
`;
const Desc = styled.p`
  margin: 3px 0 0; font-size: 13px; opacity: 0.72; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
`;
const Drift = styled(Desc)`color: ${colors.red}; opacity: 0.85;`;
const Human = styled.p`margin: 4px 0 0; font-size: 13px; padding-left: 8px; border-left: 2px solid ${colors.gold}; white-space: pre-wrap; overflow-wrap: anywhere;`;
const By = styled.span`font-size: 11px; opacity: 0.55; margin-left: 6px;`;
const Where = styled.code`display: block; margin-top: 4px; font-size: 11.5px; opacity: 0.55; overflow-wrap: anywhere;`;
const Tools = styled.div`display: flex; gap: 2px;`;
const Row = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;

export default function CodeMapEntry({ entry, onSaved }: { entry: Entry; onSaved: (e: Entry) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.human ?? "");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const where = `${entry.path}:${entry.line}`;
  const art = entry.kind === "artifact" ? entry.artifact : null;
  const openUrl = /^https?:\/\//i.test(art?.url ?? "") ? (art?.url as string) : null;
  // an artifact's generated line repeats its verdict and link; show the readable parts instead
  const descr = art ? [art.category, art.author, (art.updated ?? "").slice(0, 10)].filter(Boolean).join(" · ") : entry.descr;
  // why it drifted, without the colour codes (the full list is in `where --artifacts`)
  const drift = (art?.reasons ?? []).map((r) => r.replace(/\s*\([^()]*(\([^()]*\))?[^()]*\)/g, "")).join(" · ");

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/code-map/describe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: entry.sid, text: draft }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error ?? "failed");
      onSaved({ ...entry, human: j.human, human_by: j.human_by, human_at: j.human_at });
      setEditing(false);
    } catch (e) {
      showNotice({ title: "Couldn’t save", message: String((e as Error).message) });
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(where);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      showNotice({ title: "Couldn’t copy", message: where });
    }
  };
  const cancel = () => { setEditing(false); setDraft(entry.human ?? ""); };

  return (
    <Item>
      <div style={{ minWidth: 0 }}>
        <Top>
          <Name>{entry.name}</Name>
          <Chip $c={kindGlow(entry.kind)}>{entry.kind}</Chip>
          {art?.verdict && <Chip $c={art.verdict === "on-style" ? "green" : art.verdict === "drifted" ? "red" : "violet"}>{art.verdict}</Chip>}
          {entry.lane && <Chip $c="violet">new in {entry.lane}</Chip>}
          {entry.lanes.map((l) => <Chip key={l} $c="violet">changed in {l}</Chip>)}
        </Top>
        {editing ? (
          <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
            <TextArea
              rows={3} autoFocus value={draft} maxLength={2000} $accent="gold"
              placeholder="What is this, in our words? (leave empty to remove)"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") { e.stopPropagation(); cancel(); }
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void save();
              }}
            />
            <Row>
              <GlowButton type="button" $color="gold" disabled={busy} onClick={save}>Save</GlowButton>
              <SubtleButton type="button" onClick={cancel}>Cancel</SubtleButton>
            </Row>
          </div>
        ) : entry.human ? (
          <Human>
            {entry.human}
            {entry.human_by && <By>— {entry.human_by}{entry.human_at ? `, ${entry.human_at.slice(0, 10)}` : ""}</By>}
          </Human>
        ) : descr ? (
          <Desc>{descr}</Desc>
        ) : null}
        {drift && !editing && <Drift>{drift}</Drift>}
        <Where>{where}</Where>
      </div>
      <Tools>
        {openUrl && (
          <IconButton label="Open artifact" onClick={() => window.open(openUrl, "_blank", "noopener,noreferrer")}>
            <ArrowRightIcon size={15} />
          </IconButton>
        )}
        <IconButton label={copied ? "Copied" : "Copy path"} onClick={copy}>
          {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
        </IconButton>
        <IconButton label={entry.human ? "Edit description" : "Add description"} onClick={() => setEditing(true)}>
          <EditIcon size={15} />
        </IconButton>
      </Tools>
    </Item>
  );
}
