"use client";
// Leak Gate — can one member reach another member's data? (Gio 2026-12-07: "before beta all checks and balances
// are made to ensure that my data isn't going to leak into a stranger's dashboard experience on any of our
// editors".) The cockpit view of utils/scripts/leak-audit/: the two-stranger test, the database rules on the
// workshop copy and on live, the API route sweep and the open findings. Beta stays held until every light is
// green. Data: GET /api/leak-gate; Run again: POST /api/leak-gate.
import { useCallback, useEffect, useState } from "react";
import BalancedRows from "@tgv/module-component-library/components/ui/BalancedRows";
import Tooltip from "@/app/components/ui/Tooltip";
import { PillButton } from "@/app/styled";
import type { LeakCheck, LeakItem, LeakStatus } from "@/lib/leak-gate";
import { Annunciator, Gauge, type Level } from "./instruments";
import * as S from "./CodeHealthPanel.styles";
import * as P from "./ParityPanel.styles";

type Data = { status: LeakStatus | null; running: { startedAt: string; by: string } | null; requested: boolean };

const POLL_MS = 20_000;
const LEVEL: Record<LeakCheck["status"], Level> = { pass: "ok", warn: "warn", fail: "critical", error: "critical", skipped: "off" };
const SHORT: Record<LeakCheck["id"], string> = {
  "two-stranger": "Two strangers", "database-workshop": "Database (workshop)", "database-live": "Database (live)",
  "database-lock": "Database lock", "route-sweep": "Route sweep", findings: "Findings",
};
const fmtAt = (iso: string | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
const ITEM_WORD: Record<LeakItem["status"], string> = { fail: "Fix", check: "Check", expected: "Expected", info: "Note", minor: "Minor" };

export default function LeakGatePanel() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [open, setOpen] = useState<LeakCheck["id"] | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/leak-gate", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || r.statusText);
      setData(j as Data);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  const run = useCallback(async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/leak-gate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ op: "run" }) });
      const j = await r.json().catch(() => ({}));
      setNote(r.ok && j.ok ? "Run queued. It takes about 15 minutes." : `Could not queue a run: ${j.error ?? r.status}`);
    } finally {
      setBusy(false);
      setTimeout(() => void load(), 1500);
    }
  }, [load]);

  if (!data) return <S.Faint>{error ? `Could not read the leak gate: ${error}` : "Reading the leak gate…"}</S.Faint>;
  const st = data.status;
  const going = !!data.running || data.requested;
  const two = st?.checks.find((c) => c.id === "two-stranger");
  const lock = st?.checks.find((c) => c.id === "database-lock");
  const shown = st?.checks.find((c) => c.id === open) ?? null;

  return (
    <S.Wrap>
      <S.Card>
        <S.CardTitle>Beta gate · can a stranger reach another member&apos;s data?</S.CardTitle>
        <BalancedRows itemWidth={192} gap={10}>
          <Annunciator label="Beta" level={!st ? "off" : st.beta === "clear" ? "ok" : st.verdict === "warn" ? "warn" : "critical"}
            detail={!st ? "no run yet" : st.beta === "clear" ? "clear on this gate" : "held"} tip="Beta gate verdict" />
          {(st?.checks ?? []).map((c) => (
            <Annunciator key={c.id} label={SHORT[c.id]} level={LEVEL[c.status]} detail={c.headline} tip={`Open ${SHORT[c.id]}`.slice(0, 25)}
              onClick={() => setOpen((v) => (v === c.id ? null : c.id))} />
          ))}
        </BalancedRows>
        <P.Bar style={{ marginTop: "0.8rem", marginBottom: 0 }}>
          <Tooltip label="Run every check again">
            <PillButton $color="pink" disabled={busy || going} onClick={() => void run()}>{going ? "Run in progress…" : "Run again"}</PillButton>
          </Tooltip>
        </P.Bar>
        <S.Faint style={{ display: "block", textAlign: "center", marginTop: "0.5rem" }}>
          {st ? `${st.headline} Last run ${fmtAt(st.finishedAt)} by ${st.by}.` : "No run has been recorded on this box yet."}
          {data.running ? ` A run started ${fmtAt(data.running.startedAt)}.` : ""}{note ? ` ${note}` : ""}{error ? ` Last refresh failed: ${error}` : ""}
        </S.Faint>
      </S.Card>

      {two && two.status !== "error" && (
        <S.Card>
          <S.CardTitle>Two-stranger test · B and a visitor against A&apos;s items</S.CardTitle>
          <BalancedRows itemWidth={150} gap={20}>
            <Gauge label="Leaks" value={two.numbers.leaks ?? 0} max={Math.max(10, two.numbers.leaks ?? 0)} unit="" warn={1} crit={1} sub="must be zero" />
            <Gauge label="Attempts refused" value={two.numbers.refused ?? 0} max={Math.max(1, two.numbers.probes ?? 1)} unit="" warn={Infinity} crit={Infinity}
              sub={`of ${two.numbers.probes ?? 0} attempts`} />
            <Gauge label="Not exercised" value={two.numbers.notExercised ?? 0} max={Math.max(50, two.numbers.notExercised ?? 0)} unit="" warn={1} crit={Infinity}
              sub="requests the test could not send" />
            {lock && (lock.numbers.total ?? 0) > 0 && (
              <Gauge label="Locked at database" value={(lock.numbers.locked ?? 0) + (lock.numbers.narrowed ?? 0)} max={lock.numbers.total ?? 1} unit="" warn={Infinity} crit={Infinity}
                sub={`of ${lock.numbers.total} member and site tables`} />
            )}
            {lock && (lock.numbers.sharedRead ?? 0) + (lock.numbers.appDecided ?? 0) > 0 && (
              <Gauge label="Shared by design" value={(lock.numbers.sharedRead ?? 0) + (lock.numbers.appDecided ?? 0)} max={lock.numbers.total ?? 1} unit="" warn={Infinity} crit={Infinity}
                sub={`${lock.numbers.sharedRead ?? 0} read-only shared, ${lock.numbers.appDecided ?? 0} left to the app`} />
            )}
            {lock && (lock.numbers.toLock ?? 0) > 0 && (
              <Gauge label="No rule yet" value={lock.numbers.toLock ?? 0} max={lock.numbers.total ?? 1} unit="" warn={1} crit={1} sub="tables still to decide" />
            )}
          </BalancedRows>
          <S.Table style={{ marginTop: "0.9rem" }}>
            {(two.coverage ?? []).map((c) => (
              <S.TRow key={c.surface}>
                <S.Num $hot={!c.proven || c.leaks > 0}>{c.leaks > 0 ? `${c.leaks} leak${c.leaks === 1 ? "" : "s"}` : c.proven ? "proven" : "not yet"}</S.Num>
                <S.Path>{c.surface} · {c.exercised} of {c.kinds} kinds of item created and attacked</S.Path>
              </S.TRow>
            ))}
          </S.Table>
        </S.Card>
      )}

      {shown && (
        <S.Card>
          <S.CardTitle>{shown.label}</S.CardTitle>
          <S.Faint style={{ display: "block", textAlign: "center", marginBottom: "0.6rem" }}>{shown.headline}</S.Faint>
          {shown.items.length === 0 && <S.Faint>Nothing to act on.</S.Faint>}
          <P.List>
            {shown.items.map((it, i) => (
              <P.TaskRow key={i} $urgent={it.status === "fail"} $muted={it.status === "expected" || it.status === "info"}>
                <P.TaskMain>
                  <P.TaskTitle>{ITEM_WORD[it.status]} · {it.title}</P.TaskTitle>
                  <P.TaskSub>{it.detail}</P.TaskSub>
                </P.TaskMain>
              </P.TaskRow>
            ))}
          </P.List>
          {!!shown.gaps?.length && (
            <>
              <S.CardTitle style={{ marginTop: "1rem" }}>Not exercised · {shown.gaps.length}</S.CardTitle>
              <S.Table>
                {shown.gaps.slice(0, 80).map((g, i) => (
                  <S.TRow key={i}><S.Num>{g.surface}</S.Num><S.Path>{g.kind} · {g.probe} — {g.detail}</S.Path></S.TRow>
                ))}
              </S.Table>
            </>
          )}
          {!!shown.publicByDesign?.length && (
            <>
              <S.CardTitle style={{ marginTop: "1rem" }}>Public by design · {shown.publicByDesign.length}</S.CardTitle>
              <S.Table>
                {shown.publicByDesign.slice(0, 60).map((g, i) => (
                  <S.TRow key={i}><S.Num>{g.surface}</S.Num><S.Path>{g.kind} · {g.detail}</S.Path></S.TRow>
                ))}
              </S.Table>
            </>
          )}
        </S.Card>
      )}

      {!!st?.history?.length && (
        <S.Card>
          <S.CardTitle>Runs · rerun before every beta release</S.CardTitle>
          <S.Table>
            {st.history.slice(0, 12).map((h, i) => (
              <S.TRow key={i}>
                <S.Num $hot={h.verdict !== "pass"}>{h.verdict === "pass" ? "green" : h.verdict === "warn" ? "amber" : "red"}</S.Num>
                <S.Path>{fmtAt(h.at)} · {h.by} · {Object.entries(h.checks).filter(([, v]) => v !== "pass").map(([k]) => SHORT[k as LeakCheck["id"]] ?? k).join(", ") || "all checks passed"}</S.Path>
              </S.TRow>
            ))}
          </S.Table>
        </S.Card>
      )}
    </S.Wrap>
  );
}
