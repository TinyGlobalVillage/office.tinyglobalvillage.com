"use client";

// ClipFinderCreditModal — the Video Editor's Clip Finder credit (Gio 2026-12-06). The model runs on
// TGV's API key, so this sets the pool in dollars (per month or all time) and who may use it with
// their share in percent. The limit follows the member, not the site, and shares can't pass 100% —
// one member can never spend another's slice. API: /api/admin/villagers/clip-finder.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors, rgb } from "@/app/theme";
import { ModalBackdrop, ModalContainer, ModalHeader, ModalHeaderLeft, ModalTitle, ModalBody } from "@/app/styled";
import NeonX from "../NeonX";

type Member = {
  memberId: string; username: string | null; email: string | null; sharePct: number; enabled: boolean;
  sliceUsd: number; spentUsd: number; leftUsd: number; runs: number; generateSpentUsd: number; generateRuns: number;
};
type View = {
  budgetUsd: number; period: "month" | "all"; members: Member[]; totalSpentUsd: number; totalSharePct: number; updatedBy: string | null;
  generate: { cardCapUsd: number; cardSpentUsd: number } | null;
};

const money = (n: number) => `$${n.toFixed(2)}`;

export default function ClipFinderCreditModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [view, setView] = useState<View | null>(null);
  const [budget, setBudget] = useState("");
  const [period, setPeriod] = useState<"month" | "all">("month");
  const [cardCap, setCardCap] = useState("");
  const [who, setWho] = useState("");
  const [share, setShare] = useState("50");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const take = useCallback((d: View) => {
    setView(d);
    setBudget(String(d.budgetUsd));
    setPeriod(d.period);
    if (d.generate) setCardCap(String(d.generate.cardCapUsd));
  }, []);

  const call = useCallback(async (method: string, body?: unknown) => {
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/admin/villagers/clip-finder", {
        method,
        headers: body ? { "content-type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) {
        setErr(d?.error ?? `Request failed (HTTP ${res.status}).`);
        return false;
      }
      take(d as View);
      return true;
    } catch {
      setErr("Couldn't reach the server.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [take]);

  useEffect(() => { void call("GET"); }, [call]);

  const left = view ? Math.max(0, 100 - view.totalSharePct) : 100;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="cyan" $maxWidth="44rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>Clip Finder Credit</ModalTitle>
              <Sub>Video Editor · AI Clips and Generate, on TGV&apos;s accounts</Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            <Card>
              <CardHead>Pool</CardHead>
              <Note>
                What the Clip Finder may spend on the model in all. Each member below gets their share of it; a run that
                would go past a member&apos;s share doesn&apos;t start. A one-hour talk costs about $0.10–0.20.
              </Note>
              <Line>
                <Field>
                  $
                  <Input
                    inputMode="decimal"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value.replace(/[^0-9.]/g, ""))}
                    aria-label="Pool in dollars"
                  />
                </Field>
                <Pills>
                  <Pill type="button" $on={period === "month"} onClick={() => setPeriod("month")}>Per month</Pill>
                  <Pill type="button" $on={period === "all"} onClick={() => setPeriod("all")}>All time</Pill>
                </Pills>
                <Btn type="button" disabled={saving || !view} onClick={() => void call("PUT", { budgetUsd: Number(budget) || 0, period })}>Save</Btn>
              </Line>
              {view ? <Note>Spent {view.period === "month" ? "this month" : "in all"}: {money(view.totalSpentUsd)} of {money(view.budgetUsd)}{view.updatedBy ? ` · last set by ${view.updatedBy}` : ""}</Note> : null}
            </Card>

            {view?.generate ? (
              <Card>
                <CardHead>Generate · graphics card limit</CardHead>
                <Note>
                  The Generate room makes pictures and short videos on a graphics card rented by the minute. This is the most
                  that card may cost in a calendar month, across everyone; a run that would go past it doesn&apos;t start.
                  Each run also comes out of the member&apos;s share of the pool above.
                </Note>
                <Line>
                  <Field>
                    $
                    <Input inputMode="decimal" value={cardCap} onChange={(e) => setCardCap(e.target.value.replace(/[^0-9.]/g, ""))} aria-label="Card limit in dollars a month" $narrow />
                    a month
                  </Field>
                  <Btn type="button" disabled={saving} onClick={() => void call("PUT", { cardCapUsd: Number(cardCap) || 0 })}>Save</Btn>
                </Line>
                <Note>Card time this month: {money(view.generate.cardSpentUsd)} of {money(view.generate.cardCapUsd)}</Note>
              </Card>
            ) : null}

            <Card>
              <CardHead>Members</CardHead>
              {view === null ? <Note>Loading…</Note> : view.members.length === 0 ? <Note>Nobody yet — add a member below.</Note> : (
                <Table>
                  <thead>
                    <tr><th>Member</th><th>Share</th><th>Their slice</th><th>Spent</th><th>On Generate</th><th>Left</th><th>Runs</th><th /></tr>
                  </thead>
                  <tbody>
                    {view.members.map((m) => (
                      <MemberRow key={m.memberId} m={m} saving={saving} onSave={(sharePct, enabled) => void call("POST", { memberId: m.memberId, sharePct, enabled })} onRemove={() => void call("DELETE", { memberId: m.memberId })} />
                    ))}
                  </tbody>
                </Table>
              )}
              <Line>
                <Input value={who} onChange={(e) => setWho(e.target.value)} placeholder="username or email" aria-label="Member to add" />
                <Field>
                  <Input inputMode="decimal" value={share} onChange={(e) => setShare(e.target.value.replace(/[^0-9.]/g, ""))} aria-label="Share in percent" $narrow />
                  %
                </Field>
                <Btn
                  type="button"
                  disabled={saving || !who.trim()}
                  onClick={() => void call("POST", { username: who.trim(), sharePct: Number(share) || 0, enabled: true }).then((ok) => ok && setWho(""))}
                >
                  Add
                </Btn>
              </Line>
              <Note>{left.toFixed(2)}% of the pool is not given out.</Note>
            </Card>
            {err && <ErrText role="alert">{err}</ErrText>}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}

function MemberRow({ m, saving, onSave, onRemove }: { m: Member; saving: boolean; onSave: (share: number, enabled: boolean) => void; onRemove: () => void }) {
  const [share, setShare] = useState(String(m.sharePct));
  useEffect(() => setShare(String(m.sharePct)), [m.sharePct]);
  const changed = Number(share) !== m.sharePct;
  return (
    <tr>
      <td>{m.username ? `@${m.username}` : m.email ?? m.memberId.slice(0, 8)}</td>
      <td>
        <Field>
          <Input inputMode="decimal" value={share} onChange={(e) => setShare(e.target.value.replace(/[^0-9.]/g, ""))} aria-label={`Share for ${m.username ?? "member"}`} $narrow />
          %
        </Field>
      </td>
      <td>{money(m.sliceUsd)}</td>
      <td>{money(m.spentUsd)}</td>
      <td>{money(m.generateSpentUsd)}{m.generateRuns ? ` · ${m.generateRuns}` : ""}</td>
      <td>{money(m.leftUsd)}</td>
      <td>{m.runs}</td>
      <td>
        <Pills>
          {changed ? <Btn type="button" disabled={saving} onClick={() => onSave(Number(share) || 0, m.enabled)}>Save</Btn> : null}
          <Pill type="button" $on={m.enabled} disabled={saving} onClick={() => onSave(m.sharePct, !m.enabled)}>{m.enabled ? "On" : "Off"}</Pill>
          <DangerBtn type="button" disabled={saving} onClick={onRemove}>Remove</DangerBtn>
        </Pills>
      </td>
    </tr>
  );
}

/* ── styles (Villagers modal idiom) ─────────────────────────────────────── */
const Sub = styled.div`font-size: 0.75rem; color: var(--t-textFaint); letter-spacing: 0.04em; margin-top: 0.125rem;`;
const Stack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
const Card = styled.div`display: flex; flex-direction: column; gap: 0.6rem; padding: 0.85rem 1rem; border: 1px solid rgba(${rgb.cyan}, 0.18); border-radius: 0.625rem; background: rgba(${rgb.cyan}, 0.04); min-width: 0;`;
const CardHead = styled.div`font-size: 0.85rem; font-weight: 700; color: var(--t-text);`;
const Note = styled.div`font-size: 0.72rem; line-height: 1.5; color: var(--t-textFaint);`;
const Line = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;`;
const Field = styled.label`display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.8rem; color: var(--t-text);`;
const Input = styled.input<{ $narrow?: boolean }>`
  width: ${(p) => (p.$narrow ? "4.5rem" : "12rem")}; max-width: 100%; padding: 0.35rem 0.55rem; font-size: 0.8rem; border-radius: 0.4rem;
  border: 1px solid var(--t-border); background: transparent; color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;
const Pills = styled.div`display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center;`;
const Pill = styled.button<{ $on?: boolean }>`
  padding: 0.3rem 0.75rem; font-size: 0.74rem; font-weight: 600; border-radius: 999px; cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "var(--t-border)")};
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-text)")};
  &:hover:not(:disabled) { border-color: rgba(${rgb.cyan}, 0.45); }
  &:disabled { opacity: 0.6; }
`;
const Btn = styled.button`
  padding: 0.32rem 0.85rem; font-size: 0.75rem; font-weight: 700; border-radius: 0.4rem; cursor: pointer;
  border: 1px solid rgba(${rgb.cyan}, 0.6); background: rgba(${rgb.cyan}, 0.12); color: ${colors.cyan};
  &:disabled { opacity: 0.5; cursor: default; }
`;
const DangerBtn = styled(Btn)`border-color: rgba(${rgb.pink}, 0.6); background: rgba(${rgb.pink}, 0.08); color: ${colors.pink};`;
const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 0.78rem; color: var(--t-text);
  th { text-align: left; font-weight: 600; color: var(--t-textFaint); padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); }
  td { padding: 0.35rem 0.4rem; border-bottom: 1px solid rgba(${rgb.cyan}, 0.08); vertical-align: middle; }
  @media (max-width: 640px) { display: block; overflow-x: auto; }
`;
const ErrText = styled.div`font-size: 0.75rem; color: ${colors.pink};`;
