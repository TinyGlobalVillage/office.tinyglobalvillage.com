"use client";
// Code Map — one entry: what it is called, what it is, where it lives; copy the path, write our description.
import { useState } from "react";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { GlowButton, SubtleButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { ArrowRightIcon, CheckIcon, CopyIcon, EditIcon } from "@/app/components/icons";
import { Item, Top, Name, Chip, Desc, Drift, Human, By, Where, Tools, Row } from "@/app/components/PanelCard.styles";
import { kindGlow, type Entry } from "./codeMapShared";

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
