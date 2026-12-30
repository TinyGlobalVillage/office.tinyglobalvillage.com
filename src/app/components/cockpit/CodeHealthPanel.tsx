"use client";
// Code health — the codebase's analytics in the Cockpit (Gio 2026-12-06: "a report blog on office in the utils
// folder that we can actively watch in a cockpit kind of way"). One report entry per code-map inventory run
// (nightly 03:40 rebuild + the 7 PM knip run) saying what changed, gauges for where we stand, trends over the
// runs, and knip's live state. A bad night (new layer break, copied code up > 200 lines, a file crossing 1,500
// lines) also emails the server inbox. The nightly knip ask (an email too) is answered here: Go Ahead · Snooze ·
// Skip show while it is asking. Data: GET /api/code-map/health → codemap.py health (utils/scripts/code-map/health.py).
import { useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import { PillButton } from "@/app/styled";
import type { KnipAnswer, KnipState } from "@/lib/code-map";
import BalancedRows from "@tgv/module-component-library/components/ui/BalancedRows";
import { Annunciator, Gauge, StripChart, type Level } from "./instruments";
import * as S from "./CodeHealthPanel.styles";
import { Actions } from "./ParityPanel.styles";
import { useCodeHealth } from "./useCodeHealth";

const ROOT = "/srv/workshop/";
const rel = (p: string) => (p.startsWith(ROOT) ? p.slice(ROOT.length) : p);
const fmtAt = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
const KNIP_LEVEL: Record<KnipState, Level> = {
  asking: "warn", waiting: "warn", paused: "warn", running: "ok", done: "ok", skipped: "off", failed: "critical",
};
const KNIP_ASK: { id: KnipAnswer; label: string; tip: string; color: "pink" | "cyan" | "gold" }[] = [
  { id: "go", label: "Go Ahead", tip: "Run the scan now", color: "pink" },
  { id: "snooze", label: "Snooze", tip: "Ask again in 15 min", color: "cyan" },
  { id: "skip", label: "Skip", tip: "No scan tonight", color: "gold" },
];
const KNIP_LABEL: Record<KnipState, string> = {
  asking: "Asking", waiting: "Waiting", paused: "Paused", running: "Running", done: "Done", skipped: "Skipped", failed: "Failed",
};

export default function CodeHealthPanel() {
  const { data, error, answer } = useCodeHealth();
  const [sent, setSent] = useState<string | null>(null);
  const send = async (a: KnipAnswer, label: string) => {
    setSent("Sending…");
    const err = await answer(a);
    setSent(err ? `Not sent: ${err}` : `${label} sent. The scan reads it within 15 seconds.`);
  };

  if (!data) return <S.Faint>{error ? `Could not read the code map: ${error}` : "Reading the code map…"}</S.Faint>;
  const m = data.latest;
  const s = data.series;
  const knip = data.knip;
  const last = data.knipLast;

  return (
    <S.Wrap>
      <S.Card>
        <S.CardTitle>Now</S.CardTitle>
        <BalancedRows itemWidth={192} gap={10}>
          <Annunciator
            label={`knip · ${knip ? KNIP_LABEL[knip.state] : "Idle"}`}
            level={knip ? KNIP_LEVEL[knip.state] : "off"}
            flash={knip?.state === "running" || knip?.state === "asking"}
            detail={knip ? `${knip.detail} · ${fmtAt(knip.at)}` : "Daily at 7 PM"}
            tip="knip state"
          />
          <Annunciator
            label="Last knip run"
            level={!last ? "off" : last.failed ? "critical" : "ok"}
            detail={!last ? "none yet" : last.failed ? `failed ${fmtAt(last.at)}` : `${fmtAt(last.at)} · ${last.secs ?? "?"}s`}
            tip="Last knip run"
          />
          {m && (
            <Annunciator
              label="Layer breaks"
              level={m.layerViolations.length ? "warn" : "ok"}
              detail={`${m.layerViolations.length} up-layer imports`}
              tip="Up-layer imports"
            />
          )}
        </BalancedRows>
        {knip?.state === "asking" && (
          <Actions style={{ justifyContent: "center", marginTop: "0.8rem" }}>
            {KNIP_ASK.map((a) => (
              <Tooltip key={a.id} label={a.tip}>
                <PillButton $color={a.color} disabled={sent === "Sending…"} onClick={() => void send(a.id, a.label)}>{a.label}</PillButton>
              </Tooltip>
            ))}
            {sent && <S.Faint>{sent}</S.Faint>}
          </Actions>
        )}
        {error && <S.Faint>Last refresh failed: {error}</S.Faint>}
      </S.Card>

      {m && (
        <S.Card>
          <S.CardTitle>Where we stand · {m.sourceFiles.toLocaleString()} source files · {m.sourceLines.toLocaleString()} lines</S.CardTitle>
          <BalancedRows itemWidth={150} gap={20}>
            <Gauge label="Over 800 lines" value={m.over800} max={Math.max(300, m.over800)} unit="" warn={150} crit={250} sub="files to look at" />
            <Gauge label="Over 1,500" value={m.over1500} max={Math.max(100, m.over1500)} unit="" warn={40} crit={75} sub="files" />
            <Gauge label="Copied lines" value={m.cloneLines} max={Math.max(25000, m.cloneLines)} unit="" warn={15000} crit={22000} sub={`${m.cloneGroups} blocks`} />
            <Gauge label="Unused names" value={m.unusedNames} max={Math.max(4000, m.unusedNames)} unit="" warn={2000} crit={3500} sub={m.unusedSource} />
            <Gauge label="Layer breaks" value={m.layerViolations.length} max={Math.max(33, m.layerViolations.length)} unit="" warn={1} crit={5} sub="up-layer imports" />
          </BalancedRows>
        </S.Card>
      )}

      {data.at.length > 1 && (
        <S.Card>
          <S.CardTitle>Trends · last {data.at.length} runs</S.CardTitle>
          <S.TrendGrid>
            <StripChart label="Big files" series={[{ name: "800+", values: s.over800, accent: "gold" }, { name: "1500+", values: s.over1500, accent: "red" }]} unit="" />
            <StripChart label="Copied lines" series={[{ name: "copied", values: s.cloneLines, accent: "pink" }]} unit="" />
            <StripChart label="Unused" series={[{ name: "names", values: s.unusedNames, accent: "violet" }, { name: "files", values: s.deadFiles, accent: "cyan" }]} unit="" />
            <StripChart label="Source lines" series={[{ name: "lines", values: s.sourceLines, accent: "green" }]} unit="" />
          </S.TrendGrid>
        </S.Card>
      )}

      <S.Card>
        <S.CardTitle>Report · what changed each run</S.CardTitle>
        {data.feed.length ? (
          <S.Feed>
            {data.feed.map((e) => (
              <S.Entry key={e.id} $bad={e.bad.length > 0}>
                <S.EntryHead>
                  <span>{fmtAt(e.at)}</span>
                  {e.bad.length > 0 && <S.Bad>Bad night{e.alerted ? " · bell rung" : ""}</S.Bad>}
                </S.EntryHead>
                <S.Lines>{e.lines.map((l, i) => <li key={i}>{l}</li>)}</S.Lines>
              </S.Entry>
            ))}
          </S.Feed>
        ) : (
          <S.Faint>No runs recorded yet. The first entry lands after tonight&apos;s run.</S.Faint>
        )}
      </S.Card>

      {m && (
        <S.Cols>
          <S.Card>
            <S.CardTitle>Biggest files</S.CardTitle>
            <S.Table>
              {m.bigFiles.map(([p, n]) => (
                <S.TRow key={p}><S.Num $hot={n > 1500}>{n.toLocaleString()}</S.Num><S.Path>{rel(p)}</S.Path></S.TRow>
              ))}
            </S.Table>
          </S.Card>
          <S.Card>
            <S.CardTitle>Biggest copies</S.CardTitle>
            <S.Table>
              {m.topClones.map((c) => (
                <S.TRow key={c.id}><S.Num>{c.lines} × {c.members.length}</S.Num><S.Path>{c.members.map(rel).join(" · ")}</S.Path></S.TRow>
              ))}
            </S.Table>
            {m.layerViolations.length > 0 && (
              <>
                <S.CardTitle style={{ marginTop: "0.9rem" }}>Layer breaks</S.CardTitle>
                <S.Table>
                  {m.layerViolations.map((v) => <S.TRow key={v}><S.Path>{v.split(" → ").map(rel).join(" → ")}</S.Path></S.TRow>)}
                </S.Table>
              </>
            )}
          </S.Card>
        </S.Cols>
      )}
    </S.Wrap>
  );
}
