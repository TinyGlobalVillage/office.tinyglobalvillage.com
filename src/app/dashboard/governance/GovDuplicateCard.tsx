"use client";
// Governance → Duplicates — one surface's copies of a look, drawn live, and the four rulings a person can give it:
// use atom · make variant · promote to library · keep (why). A ruling becomes a job in the Log (dedup.py `rule`).
import { useState } from "react";
import styled from "styled-components";
import { PillButton } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { By, Chip, Human, Item, Name, Row, Top, Where } from "@/app/components/PanelCard.styles";
import { timeAgo } from "@/app/lib/timeAgo";
import { t, type GlowColor } from "@/app/theme";
import DupSpecimen from "./DupSpecimen";
import GovForm, { type Field } from "./GovForm";
import { getGov, postGov } from "./governanceShared";
import { VERDICT, type Card, type CardState, type Group, type Verdict } from "./duplicatesShared";

const Looks = styled.div`display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; margin-top: 10px;`;
const Fold = styled.details`
  margin-top: 8px; font-size: 12.5px;
  summary { cursor: pointer; opacity: 0.75; } summary:hover, summary:focus-visible { opacity: 1; }
`;
const Diff = styled.table`
  margin-top: 6px; width: 100%; border-collapse: collapse; font-size: 11.5px; table-layout: fixed;
  th { text-align: left; font-weight: 600; opacity: 0.6; padding: 2px 8px 2px 0; }
  td { padding: 3px 8px 3px 0; border-top: 1px solid ${t("border")}; overflow-wrap: anywhere; vertical-align: top; font-family: var(--font-geist-mono, monospace); }
  td:first-child { width: 24%; opacity: 0.8; }
`;
const Actions = styled(Row)`margin-top: 10px; gap: 6px;`;
const Body = styled.div`min-width: 0; grid-column: 1 / -1;`;

const STATE: Record<CardState, { label: string; glow: GlowColor }> = {
  todo: { label: "To rule", glow: "gold" }, open: { label: "With the lanes", glow: "orange" }, kept: { label: "Kept", glow: "violet" }, done: { label: "Done", glow: "cyan" },
};
const ORDER: Verdict[] = ["use_atom", "variant", "promote", "keep"];

export default function GovDuplicateCard({ card, group, icon, canDecide, onChanged, onOpenLog }: {
  card: Card; group: Group; icon: boolean; canDecide: boolean; onChanged: () => Promise<void>; onOpenLog: (id: string) => void;
}) {
  const [form, setForm] = useState<Verdict | null>(null);
  const [ruling, setRuling] = useState(false);      // a ruled card shows its buttons again only when asked
  const [every, setEvery] = useState<Card | null>(null);
  const [busy, setBusy] = useState(false);
  const state = STATE[card.state];
  const r = card.ruling;
  const nearest = group.atoms[0];
  const looks = (every ?? card).looks;

  const fields = (v: Verdict): Field[] => [
    ...(v === "use_atom" || v === "variant"
      ? [{ key: "atom", label: v === "variant" ? "A variant of" : "The atom it becomes", kind: "pick" as const, required: true, value: r?.atom ?? nearest?.id ?? "", options: group.pick.map((a) => ({ key: a.id, label: a.label })) }]
      : []),
    v === "keep"
      ? { key: "text", label: "Why the atom can’t serve (one line)", kind: "area", required: true, max: 600 }
      : { key: "text", label: "Note for the lane (optional)", kind: "area", max: 600 },
  ];
  const send = async (verdict: Verdict | "undo", values: Record<string, string> = {}) => {
    await postGov({ do: "dedup-rule", cards: [card.id], verdict, ...values });
    setForm(null);
    setRuling(false);
    await onChanged();
  };
  const undo = async () => {
    setBusy(true);
    await send("undo").catch((e: Error) => showNotice({ title: "Couldn’t take it back", message: e.message }));
    setBusy(false);
  };
  const showEvery = async () => {
    if (every) return setEvery(null);
    await getGov<Group>("duplicates", { family: group.family, look: card.look, card: card.id })
      .then((g) => setEvery(g.cards[0] ?? null))
      .catch((e: Error) => showNotice({ title: "Couldn’t load", message: e.message }));
  };

  return (
    <Item>
      <Body>
        <Top>
          <Name>{card.surface} · {card.copies} {card.copies === 1 ? "copy" : "copies"}</Name>
          <Chip $c={state.glow}>{state.label}</Chip>
          {card.fresh > 0 && r && <Chip $c="red">{card.fresh} new since the ruling</Chip>}
          {card.usedIn.filter((u) => u !== card.surface).map((u) => <Chip key={u} $c="cyan">{u}</Chip>)}
        </Top>
        <Where>{card.names.join(" · ")}{card.variants > 1 ? ` — ${card.variants} colours and sizes` : ""}</Where>
        {r && (
          <Human>
            {VERDICT[r.verdict].done}{r.verdict !== "promote" && r.atom_label ? ` ${r.atom_label}` : ""}{r.note ? `: ${r.note}` : ""}
            <By>{r.by} · {timeAgo(r.at)}{card.state === "open" ? ` · ${r.left} of ${card.copies} left` : ""}</By>
          </Human>
        )}
        <Looks>
          {looks.map((p) => <DupSpecimen key={p.id} piece={p} icon={icon} caption={<><code>{p.path.split("/").slice(-1)[0]}:{p.line}</code>{p.props.length ? ` · by prop: ${p.props.join(", ")}` : ""}</>} />)}
        </Looks>
        {card.variants > card.looks.length && (
          <Actions><PillButton type="button" $color="cyan" $active={!!every} aria-pressed={!!every} onClick={() => void showEvery()}>{every ? "Show fewer" : `Show all ${card.variants}`}</PillButton></Actions>
        )}
        {card.differs.length > 0 && nearest && (
          <Fold>
            <summary>Where the first one parts from {nearest.label}</summary>
            <Diff>
              <thead><tr><th>Property</th><th>Here</th><th>{nearest.label}</th></tr></thead>
              <tbody>{card.differs.map((d) => <tr key={d.prop}><td>{d.prop}</td><td>{d.here ?? "—"}</td><td>{d.atom ?? "—"}</td></tr>)}</tbody>
            </Diff>
          </Fold>
        )}
        <Fold>
          <summary>{card.copies === 1 ? "The file" : `The ${card.copies} files`}</summary>
          {card.members.map((m) => <Where key={`${m.path}:${m.line}`}>{m.path}:{m.line} {m.name}{m.uses ? ` · worn in ${m.uses} ${m.uses === 1 ? "file" : "files"}` : ""}</Where>)}
          {card.copies > card.members.length && <Where>… and {card.copies - card.members.length} more</Where>}
        </Fold>
        {form ? (
          <GovForm key={form} fields={fields(form)} submit={VERDICT[form].label} color={VERDICT[form].glow} onSubmit={(v) => send(form, v)} onCancel={() => setForm(null)} />
        ) : (
          <Actions>
            {canDecide && (card.state === "todo" || ruling) && ORDER.filter((v) => (v !== "use_atom" && v !== "variant") || group.pick.length > 0).map((v) => (
              <PillButton key={v} type="button" $color={VERDICT[v].glow} $active={r?.verdict === v} disabled={busy} onClick={() => setForm(v)}>{VERDICT[v].label}</PillButton>
            ))}
            {canDecide && r && card.state !== "todo" && !ruling && <PillButton type="button" $color="gold" onClick={() => setRuling(true)}>Change ruling</PillButton>}
            {canDecide && r && <PillButton type="button" $color="red" disabled={busy} onClick={() => void undo()}>Take it back</PillButton>}
            {r && <PillButton type="button" $color="violet" onClick={() => onOpenLog(r.logId)}>Open in Log</PillButton>}
          </Actions>
        )}
      </Body>
    </Item>
  );
}
