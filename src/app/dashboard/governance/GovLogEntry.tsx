"use client";
// Governance — one line of the Log and everything a person can do with it. The buttons are exactly `entry.actions`: the engine
// decides what applies now (utils/scripts/governance/log.py).
import { useState } from "react";
import styled from "styled-components";
import { PillButton } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { By, Chip, Human, Item, Name, Row, Top, Where } from "@/app/components/PanelCard.styles";
import { timeAgo } from "@/app/lib/timeAgo";
import type { GlowColor } from "@/app/theme";
import GovForm, { type Field } from "./GovForm";
import { getGov, postGov, STATUS, TYPE, type Action, type Entry, type Section } from "./governanceShared";

const Actions = styled(Row)`margin-top: 10px; gap: 6px;`;
const History = styled.ol`margin: 10px 0 0; padding: 8px 0 0 18px; border-top: 1px solid var(--t-border); font-size: 12.5px; display: grid; gap: 5px;`;
const Quiet = styled.p`margin: 5px 0 0; font-size: 12px; opacity: 0.65; overflow-wrap: anywhere;`;

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
type Ctx = { lanes: string[]; sections: Section[] };
/** An action with `form` asks first; without one it happens on the click. */
const ACTIONS: Record<Action, { label: string; glow: GlowColor; form?: (e: Entry, c: Ctx) => Field[] }> = {
  ratify: { label: "Ratify", glow: "green" },
  trial: { label: "Trial", glow: "green", form: () => [{ key: "until", label: "Ratified until", kind: "date", required: true, min: tomorrow() }, { key: "text", label: "Note (optional)", kind: "area", max: 2000 }] },
  release: { label: "Release", glow: "green" },
  keep: { label: "Keep it", glow: "green" },
  reject: { label: "Reject", glow: "red", form: () => [{ key: "text", label: "What to do instead", kind: "area", max: 2000 }] },
  send_back: { label: "Send back", glow: "orange", form: () => [{ key: "text", label: "What needs to change", kind: "area", required: true, max: 2000 }] },
  edit: {
    label: "Edit", glow: "gold",
    form: (e, c) => [
      ...(e.type === "exception" ? [] : [{ key: "title", label: "Title", value: e.title, required: true, max: 300 }]),
      { key: "text", label: e.type === "exception" ? "Why the existing code can’t serve" : "Text", kind: "area" as const, value: e.body, max: e.type === "exception" ? 600 : 8000, rows: 4 },
      ...(e.type === "law" ? [sectionField(c.sections, e.section)] : []),
    ],
  },
  comment: { label: "Comment", glow: "cyan", form: () => [{ key: "text", label: "Comment", kind: "area", required: true, max: 2000 }] },
  assign: { label: "Assign", glow: "cyan", form: (e, c) => [{ key: "lane", label: "Give it to", kind: "pick", value: e.assignee ?? "", options: [{ key: "", label: "Nobody" }, ...c.lanes.map((l) => ({ key: l, label: l }))] }] },
  false_alarm: { label: "False alarm", glow: "violet", form: () => [{ key: "text", label: "Why it’s fine (optional)", kind: "area", max: 2000 }] },
  done: { label: "Done", glow: "cyan" },
  reopen: { label: "Reopen", glow: "violet" },
};
const ORDER = Object.keys(ACTIONS) as Action[];

export const sectionField = (sections: Section[], value?: string | null): Field => ({
  key: "section", label: "Where it goes in the doc", kind: "pick", value: value ?? "",
  options: [{ key: "", label: "With the other ratified laws" }, ...sections.filter((s) => s.level === 2).map((s) => ({ key: s.anchor, label: s.title }))],
});

export default function GovLogEntry({ entry, ctx, canDecide, onChanged }: { entry: Entry; ctx: Ctx; canDecide: boolean; onChanged: () => Promise<void> }) {
  const [form, setForm] = useState<Action | null>(null);
  const [history, setHistory] = useState<Entry["history"] | null>(null);
  const [busy, setBusy] = useState(false);
  const status = STATUS[entry.status];
  const src = entry.source;

  const act = async (action: Action, values: Record<string, string> = {}) => {
    const { entry: next } = await postGov<{ entry: Entry }>({ do: "act", id: entry.id, action, ...values });
    setForm(null);
    if (history) setHistory(next.history ?? []);
    await onChanged();
  };
  const press = async (action: Action) => {
    if (ACTIONS[action].form) return setForm(action);
    setBusy(true);
    await act(action).catch((e: Error) => showNotice({ title: "Couldn’t save", message: e.message }));
    setBusy(false);
  };
  const toggleHistory = async () => {
    if (history) return setHistory(null);
    await getGov<{ entry: Entry }>("entry", { id: entry.id })
      .then((j) => setHistory(j.entry.history ?? []))
      .catch((e: Error) => showNotice({ title: "Couldn’t load", message: e.message }));
  };

  return (
    <Item>
      <div style={{ minWidth: 0, gridColumn: "1 / -1" }}>
        <Top>
          <Name>{entry.title}</Name>
          <Chip $c={status.glow}>{status.label}</Chip>
          <Chip $c="violet">{TYPE[entry.type]}</Chip>
          {entry.trialUntil && <Chip $c="green">until {entry.trialUntil}</Chip>}
        </Top>
        {form !== "edit" && entry.body && <Human>{entry.body}</Human>}
        {src?.path && <Where>{src.path}:{src.line ?? 1}</Where>}
        {src?.old && <Where>exists: {src.old}:{src.oldLine ?? 1}</Where>}
        <Quiet>
          {entry.by ?? "a check"}{entry.lane && entry.lane !== entry.by ? ` · lane ${entry.lane}` : ""} · {timeAgo(entry.at)}
          {entry.assignee && ` · given to ${entry.assignee}`}
          {entry.decidedBy && entry.status !== "review" && entry.status !== "open" && ` · ${status.label.toLowerCase()} by ${entry.decidedBy}`}
        </Quiet>
        {entry.reverseBy && <Quiet role="status">{entry.reverseBy} asked to take this law out. It goes when the other person agrees, or stays with “Keep it”.</Quiet>}
        {form ? (
          <GovForm
            key={form} fields={ACTIONS[form].form!(entry, ctx)} submit={ACTIONS[form].label === "Edit" ? "Save" : ACTIONS[form].label} color={ACTIONS[form].glow}
            onSubmit={(v) => act(form, v)} onCancel={() => setForm(null)}
          />
        ) : (
          <Actions>
            {canDecide && ORDER.filter((a) => entry.actions.includes(a)).map((a) => (
              <PillButton key={a} type="button" $color={ACTIONS[a].glow} disabled={busy} onClick={() => void press(a)}>{ACTIONS[a].label}</PillButton>
            ))}
            <PillButton type="button" $color="violet" $active={!!history} aria-expanded={!!history} onClick={() => void toggleHistory()}>
              History{entry.comments ? ` · ${entry.comments}` : ""}
            </PillButton>
          </Actions>
        )}
        {history && (
          <History>
            {history.map((h, i) => <li key={i}><strong>{h.by}</strong> {h.action.replace(/_/g, " ")}{h.text ? `: ${h.text}` : ""}<By>{h.at.slice(0, 16).replace("T", " ")}</By></li>)}
            {!history.length && <li>Nothing decided yet.</li>}
          </History>
        )}
      </div>
    </Item>
  );
}
