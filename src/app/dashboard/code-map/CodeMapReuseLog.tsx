"use client";
// Code Map — the reuse log: code a lane kept although it closely matches code we already have, with its
// one-line reason. Admins edit, approve or reject; a rejected line is a cleanup job for a lane.
// Rules: claude-globals/procedures/governance.md. API: /api/code-map/reuse.
import { useState } from "react";
import styled from "styled-components";
import { GlowButton, PillButton, SubtleButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { By, Chip, Human, Item, Name, Row, Top, Where } from "./codeMapCard.styles";
import { REUSE_STATUSES, type ReuseEntry, type ReuseLog, type ReuseStatus } from "./codeMapShared";

const Form = styled.div`display: grid; gap: 8px; margin-top: 8px;`;
const Label = styled.label`display: grid; gap: 4px; font-size: 12px;`;
const List = styled.div`display: grid; gap: 8px;`;
const Actions = styled(Row)`margin-top: 8px;`;
const Say = styled.p`margin: 4px 0 0; font-size: 13px; opacity: 0.72; white-space: pre-wrap; overflow-wrap: anywhere;`;

type Patch = { status?: ReuseStatus; reason?: string; note?: string };
const day = (at: string | null) => (at ? `, ${at.slice(0, 10)}` : "");

function LogEntry({ entry, canDecide, onChanged }: { entry: ReuseEntry; canDecide: boolean; onChanged: () => Promise<void> }) {
  const [form, setForm] = useState<"edit" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const state = REUSE_STATUSES.find((s) => s.status === entry.status) ?? REUSE_STATUSES[0];

  const open = (which: "edit" | "reject") => { setReason(entry.reason ?? ""); setNote(entry.note ?? ""); setForm(which); };
  const send = async (patch: Patch) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/code-map/reuse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: entry.id, ...patch }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error ?? "failed");
      setForm(null);
      await onChanged();
    } catch (e) {
      showNotice({ title: "Couldn’t save", message: String((e as Error).message) });
    } finally {
      setBusy(false);
    }
  };
  const submit = () => void send(form === "reject" ? { status: "rejected", note } : { reason, note });
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); setForm(null); }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
  };

  return (
    <Item>
      <div style={{ minWidth: 0 }}>
        <Top>
          <Name>{entry.new_name ?? entry.new_path.split("/").pop()}</Name>
          <Chip $c={state.glow}>{state.label}</Chip>
          <Chip $c="violet">{entry.kind === "name" ? "same name" : `${entry.lines} copied lines`}</Chip>
        </Top>
        {form !== "edit" && entry.reason && <Human>{entry.reason}<By>— {entry.reason_by}, lane {entry.lane}{day(entry.created_at)}</By></Human>}
        {!form && (entry.note || entry.decided_by) && <Say>{entry.note ?? state.label}<By>— {entry.decided_by ?? "note"}{day(entry.decided_at)}</By></Say>}
        <Where>new: {entry.new_path}:{entry.new_line}</Where>
        <Where>exists: {entry.old_path}:{entry.old_line}{entry.others.length ? ` (+${entry.others.length} more)` : ""}</Where>
        {form ? (
          <Form onKeyDown={onKeyDown}>
            {form === "edit" && (
              <Label>Why the existing code can’t serve
                <TextArea rows={2} autoFocus value={reason} maxLength={600} $accent="gold" onChange={(e) => setReason(e.target.value)} />
              </Label>
            )}
            <Label>{form === "reject" ? "What to do instead" : "Note for the lanes"}
              <TextArea rows={2} autoFocus={form === "reject"} value={note} maxLength={600} $accent="gold" onChange={(e) => setNote(e.target.value)} />
            </Label>
            <Row>
              <GlowButton type="button" $color={form === "reject" ? "red" : "gold"} disabled={busy} onClick={submit}>{form === "reject" ? "Reject" : "Save"}</GlowButton>
              <SubtleButton type="button" onClick={() => setForm(null)}>Cancel</SubtleButton>
            </Row>
          </Form>
        ) : canDecide ? (
          <Actions>
            {entry.status !== "approved" && <PillButton type="button" $color="green" disabled={busy} onClick={() => void send({ status: "approved" })}>Approve</PillButton>}
            {entry.status !== "rejected" && <PillButton type="button" $color="red" disabled={busy} onClick={() => open("reject")}>Reject</PillButton>}
            {entry.status === "rejected" && <PillButton type="button" $color="cyan" disabled={busy} onClick={() => void send({ status: "cleaned" })}>Cleaned up</PillButton>}
            <PillButton type="button" $color="gold" disabled={busy} onClick={() => open("edit")}>Edit</PillButton>
          </Actions>
        ) : null}
      </div>
    </Item>
  );
}

export default function CodeMapReuseLog({ log, status, onPick, onChanged }: { log: ReuseLog; status: string; onPick: (status: string) => void; onChanged: () => Promise<void> }) {
  const shown = log.entries.filter((e) => status === "all" || e.status === status);
  return (
    <>
      <Row role="group" aria-label="Reuse log status">
        {REUSE_STATUSES.map((s) => (
          <PillButton key={s.status} type="button" $color={s.glow} $active={status === s.status} aria-pressed={status === s.status} onClick={() => onPick(s.status)}>
            {s.label} {log.counts[s.status] ?? 0}
          </PillButton>
        ))}
        <PillButton type="button" $color="violet" $active={status === "all"} aria-pressed={status === "all"} onClick={() => onPick("all")}>All</PillButton>
      </Row>
      <Say>New code a lane kept although it closely matches code we have. Approve it, or reject it and it becomes a cleanup.</Say>
      <List>{shown.map((e) => <LogEntry key={e.id} entry={e} canDecide={log.canDecide} onChanged={onChanged} />)}</List>
      {!shown.length && <Say>Nothing here.</Say>}
    </>
  );
}
