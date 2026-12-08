"use client";
// Parity — is the phone app and the desktop app keeping up with the web? (Gio 2026-12-06: "anytime something is
// done on the browser, the desktop app and the mobile app match it with pixel perfection".) The cockpit view of the
// parity orchestrator (utils/scripts/parity/): drift gauges, the open tasks with the same buttons the alert carries
// (Fix now starts the owning lane, Snooze 1 hour / 1 day / 1 week), pixel scores per screen, launch holds, and runs.
// Warn, never block: the web always deploys. Data: GET /api/parity; buttons: POST /api/parity.
import { useCallback, useEffect, useMemo, useState } from "react";
import BalancedRows from "@tgv/module-component-library/components/ui/BalancedRows";
import Tooltip from "@/app/components/ui/Tooltip";
import { PillButton } from "@/app/styled";
import type { ParityLedger, ParityTask } from "@/lib/parity";
import { Annunciator, Gauge, type Level } from "./instruments";
import * as S from "./CodeHealthPanel.styles";
import * as P from "./ParityPanel.styles";

type Hold = { key: string; note: string | null; ready: Partial<Record<"web" | "mobile" | "desktop", string>>; heldBy: string | null; heldAt: string };
type Data = { ledger: ParityLedger; runs: Array<Record<string, unknown>>; holds: Hold[]; holdsError: string | null };

const POLL_MS = 20_000;
const DRIFT = 95;
const URGENT = 80;
const PLATFORM_LABEL = { mobile: "Phone app", desktop: "Desktop app" } as const;
const fmtAt = (iso: string | number | undefined) => {
  if (iso === undefined) return "";
  const d = new Date(typeof iso === "number" ? iso * 1000 : iso);
  return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
const scoreLevel = (s: number | null | undefined): Level => (s == null ? "off" : s < URGENT ? "critical" : s < DRIFT ? "warn" : "ok");
const STATE_ORDER = { open: 0, fixing: 1, snoozed: 2, resolved: 3 } as const;

export default function ParityPanel() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [holdKey, setHoldKey] = useState("");
  const [holdNote, setHoldNote] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/parity", { cache: "no-store" });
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

  const post = useCallback(async (body: Record<string, unknown>, label: string) => {
    setBusy(label);
    try {
      const r = await fetch("/api/parity", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      setNote(r.ok && j.ok !== false ? `${label} — sent${body.op === "fix" || body.op === "snooze" ? "; the orchestrator applies it within 20 s" : ""}` : `${label} failed: ${j.error ?? r.status}`);
    } finally {
      setBusy(null);
      setTimeout(() => void load(), 1500);
    }
  }, [load]);

  const tasks = useMemo(() => Object.values(data?.ledger.tasks ?? {}).sort((a, b) =>
    STATE_ORDER[a.state] - STATE_ORDER[b.state] || Number(b.urgent) - Number(a.urgent) || a.platform.localeCompare(b.platform) || a.label.localeCompare(b.label)), [data]);
  if (!data) return <S.Faint>{error ? `Could not read the parity ledger: ${error}` : "Reading the parity ledger…"}</S.Faint>;

  const live = tasks.filter((t) => t.state !== "resolved");
  const shown = showDone ? tasks : live;
  const scores = data.ledger.scores ?? {};
  const stats = (p: "mobile" | "desktop") => {
    const v = Object.values(scores[p] ?? {}).map((s) => s.pct);
    return { n: v.length, avg: v.length ? v.reduce((s, x) => s + x, 0) / v.length : null, ok: v.filter((x) => x >= DRIFT).length };
  };
  const ph = stats("mobile");
  const dk = stats("desktop");
  const openOf = (p: string) => live.filter((t) => t.platform === p);
  const lastRun = data.runs[0] as { at?: string; kind?: string } | undefined;
  const lastNightly = data.runs.find((r) => r.kind === "nightly") as { at?: string } | undefined;
  const m = data.ledger.matrix;

  return (
    <S.Wrap>
      <S.Card>
        <S.CardTitle>Now · web is the reference · warn, never block</S.CardTitle>
        <BalancedRows itemWidth={192} gap={10}>
          {(["mobile", "desktop"] as const).map((p) => {
            const o = openOf(p);
            const urgent = o.filter((t) => t.urgent).length;
            const measured = (p === "mobile" ? ph : dk).n > 0;
            return (
              <Annunciator key={p} label={PLATFORM_LABEL[p]} level={urgent ? "critical" : o.length ? "warn" : measured ? "ok" : "off"}
                detail={o.length ? `${o.length} screen${o.length === 1 ? "" : "s"} behind${urgent ? ` · ${urgent} urgent` : ""}` : measured ? "matches the web" : "not measured yet"}
                tip={`${PLATFORM_LABEL[p]} drift`} />
            );
          })}
          <Annunciator label="Phone matrix" level={m ? (m.ok ? "ok" : m.ok === false ? "warn" : "off") : "off"}
            detail={m ? `${m.line} · ${fmtAt(m.at)}` : "after tonight's run"} tip="Parity matrix" />
          <Annunciator label="Orchestrator" level={lastRun ? "ok" : "off"}
            detail={lastRun ? `${lastRun.kind} · ${fmtAt(lastRun.at)}` : "no runs yet"} tip="Last orchestrator run" />
          <Annunciator label="Nightly check" level={lastNightly ? "ok" : "off"}
            detail={lastNightly ? fmtAt(lastNightly.at) : "03:10 every night"} tip="Last nightly check" />
        </BalancedRows>
        {error && <S.Faint>Last refresh failed: {error}</S.Faint>}
      </S.Card>

      <S.Card>
        <S.CardTitle>Pixel match · target {DRIFT}% · under {URGENT}% is urgent</S.CardTitle>
        <BalancedRows itemWidth={150} gap={20}>
          {ph.avg != null && (
            <Gauge label="Phone app" value={Math.round(ph.avg * 10) / 10} warn={101} crit={101}
              sub={`${ph.ok}/${ph.n} screens ≥ ${DRIFT}%`} marks={[{ value: DRIFT, label: `${DRIFT}` }]} />
          )}
          {dk.avg != null && (
            <Gauge label="Desktop app" value={Math.round(dk.avg * 10) / 10} warn={101} crit={101}
              sub={`${dk.ok}/${dk.n} windows ≥ ${DRIFT}%`} marks={[{ value: DRIFT, label: `${DRIFT}` }]} />
          )}
          <Gauge label="Open tasks" value={live.length} max={Math.max(40, live.length)} unit="" warn={10} crit={25}
            sub={`${live.filter((t) => t.state === "snoozed").length} snoozed · ${live.filter((t) => t.state === "fixing").length} fixing`} />
        </BalancedRows>
      </S.Card>

      <S.Card>
        <S.CardTitle>Tasks · what the apps owe the web</S.CardTitle>
        <P.Bar>
          <Tooltip label="Start every lane now">
            <PillButton $color="pink" disabled={!!busy || !live.length} onClick={() => void post({ op: "fix", ids: ["all"] }, "Fix all now")}>Fix all now</PillButton>
          </Tooltip>
          {(["1h", "1d", "1w"] as const).map((d) => (
            <Tooltip key={d} label={`Snooze all ${d}`}>
              <PillButton $color="cyan" disabled={!!busy || !live.length} onClick={() => void post({ op: "snooze", ids: ["all"], dur: d }, `Snooze all ${d}`)}>Snooze all {d}</PillButton>
            </Tooltip>
          ))}
          <Tooltip label={showDone ? "Hide finished" : "Show finished"}>
            <PillButton $color="gold" $active={showDone} onClick={() => setShowDone((v) => !v)}>{showDone ? "Hide done" : "Show done"}</PillButton>
          </Tooltip>
        </P.Bar>
        {note && <S.Faint>{note}</S.Faint>}
        {shown.length ? (
          <P.List>
            {shown.map((t) => <TaskItem key={t.id} t={t} busy={!!busy} post={post} />)}
          </P.List>
        ) : (
          <S.Faint>Nothing owed. Every web change so far is matched (or not yet measured).</S.Faint>
        )}
      </S.Card>

      <S.Cols>
        <S.Card>
          <S.CardTitle>Launch holds · off for villagers until every platform is ready</S.CardTitle>
          <P.Bar>
            <P.Select value={holdKey} onChange={(e) => setHoldKey(e.target.value)} aria-label="Feature to hold">
              <option value="">Feature…</option>
              {(data.ledger.registryKeys ?? []).filter((k) => !data.holds.some((h) => h.key === k)).map((k) => <option key={k} value={k}>{k}</option>)}
            </P.Select>
            <P.Input value={holdNote} onChange={(e) => setHoldNote(e.target.value)} placeholder="Why (optional)" aria-label="Hold note" />
            <Tooltip label="Hold until all ready">
              <PillButton $color="gold" disabled={!holdKey || !!busy} onClick={() => { void post({ op: "hold", key: holdKey, note: holdNote || null }, `Hold ${holdKey}`); setHoldKey(""); setHoldNote(""); }}>Hold</PillButton>
            </Tooltip>
          </P.Bar>
          {data.holdsError ? (
            <S.Faint>Could not read the holds from tinyglobalvillage.com ({data.holdsError}).</S.Faint>
          ) : data.holds.length ? (
            <P.List>
              {data.holds.map((h) => (
                <P.TaskRow key={h.key} $urgent={false} $muted={false}>
                  <P.TaskMain>
                    <P.TaskTitle>{h.key}</P.TaskTitle>
                    <P.TaskSub>{h.note ?? "no note"} · held {fmtAt(h.heldAt)}{h.heldBy ? ` by ${h.heldBy}` : ""}</P.TaskSub>
                  </P.TaskMain>
                  <P.Actions>
                    {(["web", "mobile", "desktop"] as const).map((p) => (
                      <Tooltip key={p} label={h.ready[p] ? `${p} ready — undo` : `Mark ${p} ready`}>
                        <PillButton $color="green" $active={!!h.ready[p]} disabled={!!busy}
                          onClick={() => void post({ op: h.ready[p] ? "unready" : "ready", key: h.key, platform: p }, `${h.key}: ${p}`)}>
                          {h.ready[p] ? "✓ " : ""}{p === "mobile" ? "phone" : p}
                        </PillButton>
                      </Tooltip>
                    ))}
                    <Tooltip label="Launch everywhere now">
                      <PillButton $color="pink" disabled={!!busy} onClick={() => void post({ op: "release", key: h.key }, `Release ${h.key}`)}>Release</PillButton>
                    </Tooltip>
                  </P.Actions>
                </P.TaskRow>
              ))}
            </P.List>
          ) : (
            <S.Faint>No feature is held. A held feature stays off for villagers (staff still see it) until web, phone and desktop are ticked, then it launches everywhere at once.</S.Faint>
          )}
        </S.Card>

        <S.Card>
          <S.CardTitle>Scores · last pixel run per screen</S.CardTitle>
          <S.Table>
            {(["mobile", "desktop"] as const).flatMap((p) =>
              Object.entries(scores[p] ?? {}).sort((a, b) => a[1].pct - b[1].pct).map(([k, s]) => (
                <S.TRow key={`${p}:${k}`}>
                  <S.Num $hot={s.pct < DRIFT}>{s.pct.toFixed(1)}%</S.Num>
                  <S.Path>{PLATFORM_LABEL[p]} · {k}{s.worst ? ` · worst band ${s.worst}` : ""}{s.note ? ` · ${s.note}` : ""} · {fmtAt(s.at)}</S.Path>
                </S.TRow>
              )))}
          </S.Table>
          {!Object.keys(scores).length && <S.Faint>No pixel runs yet. The nightly run scores open tasks first, then rotates through every screen.</S.Faint>}
        </S.Card>
      </S.Cols>

      <S.Card>
        <S.CardTitle>Runs</S.CardTitle>
        <S.Table>
          {data.runs.slice(0, 20).map((r, i) => (
            <S.TRow key={i}><S.Num>{String(r.kind ?? "")}</S.Num><S.Path>{fmtAt(r.at as string)} · {Object.entries(r).filter(([k]) => k !== "at" && k !== "kind").map(([k, v]) => `${k} ${Array.isArray(v) ? v.length : String(v)}`).join(" · ")}</S.Path></S.TRow>
          ))}
        </S.Table>
      </S.Card>
    </S.Wrap>
  );
}

function TaskItem({ t, busy, post }: { t: ParityTask; busy: boolean; post: (b: Record<string, unknown>, label: string) => Promise<void> }) {
  const last = t.commits[t.commits.length - 1];
  return (
    <P.TaskRow $urgent={t.urgent && t.state !== "resolved"} $muted={t.state === "resolved" || t.state === "snoozed"}>
      <P.TaskMain>
        <P.TaskTitle>
          {t.label} <S.Faint>· {PLATFORM_LABEL[t.platform]} · {t.where}{t.newFeature ? " · new feature" : ""}</S.Faint>
        </P.TaskTitle>
        <P.TaskSub>
          {t.state}{t.state === "snoozed" && t.snoozeUntil ? ` until ${fmtAt(t.snoozeUntil)}` : ""} · lane {t.lane}
          {last ? ` · ${last.repo} ${last.sha.slice(0, 9)} ${last.subject}` : ""}{t.commits.length > 1 ? ` (+${t.commits.length - 1})` : ""}
        </P.TaskSub>
        {t.reasons[0] && <P.TaskSub>{t.reasons[0]}</P.TaskSub>}
      </P.TaskMain>
      <P.Actions>
        <P.Score $level={scoreLevel(t.score)}>{t.score == null ? "—" : `${t.score.toFixed(1)}%`}</P.Score>
        {t.state !== "resolved" ? (
          <>
            <Tooltip label="Start the lane on it">
              <PillButton $color="pink" disabled={busy || t.state === "fixing"} onClick={() => void post({ op: "fix", ids: [t.id] }, `Fix ${t.label}`)}>Fix now</PillButton>
            </Tooltip>
            {(["1h", "1d", "1w"] as const).map((d) => (
              <Tooltip key={d} label={`Snooze ${d}`}>
                <PillButton $color="cyan" disabled={busy} onClick={() => void post({ op: "snooze", ids: [t.id], dur: d }, `Snooze ${t.label} ${d}`)}>{d}</PillButton>
              </Tooltip>
            ))}
            <Tooltip label="Mark it matched">
              <PillButton $color="green" disabled={busy} onClick={() => void post({ op: "resolve", ids: [t.id] }, `Done ${t.label}`)}>Done</PillButton>
            </Tooltip>
          </>
        ) : (
          <Tooltip label="Open it again">
            <PillButton $color="gold" disabled={busy} onClick={() => void post({ op: "reopen", ids: [t.id] }, `Reopen ${t.label}`)}>Reopen</PillButton>
          </Tooltip>
        )}
      </P.Actions>
    </P.TaskRow>
  );
}
