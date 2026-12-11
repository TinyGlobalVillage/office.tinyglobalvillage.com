"use client";
// The 5am routine — part of Build memory (Gio 2026-12-08). Mono nightly-maint.sh restarts the cmux
// server, then builds each listed app from an empty cache, and tells teammates in TIM before and
// after. This shows the last run and the from-scratch growth line, and tunes who is told.
import { useState } from "react";
import styled from "styled-components";
import { colors } from "@/app/theme";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { BUILD_MEM_NAMES, CMUX_CAP_RANGE, CMUX_CEILING_RANGE, CMUX_IDLE_RANGE, type BuildMemConfig, type BuildMemState, type BuildMemTextKey } from "@/lib/rcs-gov/build-mem";
import { Bar, Body, Field, Fill, Grid, Label, Mark, Muted, Num, Pill, Rowline, Spacer } from "./parts";

const Wide = styled(Num)`width: 100%; max-width: 22rem; text-align: left;`;
const gb = (mb?: number) => (mb ? `${(mb / 1024).toFixed(1)} GB` : "—");
const when = (t?: string) => (t ? new Date(t).toLocaleString() : "never");
/** Epoch seconds → "14:05" today, or the date and the time on another day. */
const clock = (sec?: number) => {
  if (!sec) return "";
  const d = new Date(sec * 1000);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString()} ${time}`;
};
const REASON: Record<string, string> = { cap: "cap", "5am": "postponed 5am restart" };

const TEXT: { key: BuildMemTextKey; label: string; hint: string }[] = [
  { key: "nightlyNotify", label: "Tell in TIM", hint: "Usernames told when it starts and when it is done, so they don't build meanwhile." },
  { key: "nightlyAlert", label: "Alert in TIM", hint: "Usernames told when it fails, or the from-scratch build nears the ceiling." },
  { key: "nightlyApps", label: "Apps", hint: "Apps built from an empty cache each night." },
];

export default function NightlyRoutineSection({ state, busy, onSave }: { state: BuildMemState; busy: boolean; onSave: (patch: Partial<BuildMemConfig>) => void }) {
  const cfg = state.config;
  const [form, setForm] = useState<Record<BuildMemTextKey, string> | null>(null);
  const [capForm, setCapForm] = useState<string | null>(null);
  const cur = form ?? { nightlyNotify: cfg.nightlyNotify, nightlyAlert: cfg.nightlyAlert, nightlyApps: cfg.nightlyApps };
  const cap = capForm ?? String(cfg.cmuxCapGb);
  const capNum = Number(cap);
  const capValid = cap.trim() !== "" && Number.isInteger(capNum) && (capNum === 0 || (capNum >= CMUX_CAP_RANGE[0] && capNum <= CMUX_CAP_RANGE[1]));
  const [ceilForm, setCeilForm] = useState<string | null>(null);
  const [idleForm, setIdleForm] = useState<string | null>(null);
  const ceil = ceilForm ?? String(cfg.cmuxCeilingGb);
  const ceilNum = Number(ceil);
  const ceilUnderCap = capValid && capNum > 0 && ceilNum < capNum;
  const ceilValid = ceil.trim() !== "" && Number.isInteger(ceilNum) && ceilNum >= CMUX_CEILING_RANGE[0] && ceilNum <= CMUX_CEILING_RANGE[1] && !ceilUnderCap;
  const idle = idleForm ?? String(cfg.cmuxIdleMin);
  const idleNum = Number(idle);
  const idleValid = idle.trim() !== "" && Number.isInteger(idleNum) && idleNum >= CMUX_IDLE_RANGE[0] && idleNum <= CMUX_IDLE_RANGE[1];
  const dirty = TEXT.some((f) => cur[f.key] !== cfg[f.key]) || capNum !== cfg.cmuxCapGb || ceilNum !== cfg.cmuxCeilingGb || idleNum !== cfg.cmuxIdleMin;
  const valid = TEXT.every((f) => BUILD_MEM_NAMES.test(cur[f.key])) && capValid && ceilValid && idleValid;
  const wait = state.cmuxWait?.reason ? state.cmuxWait : null;
  const capRuns = (state.cmuxCap?.history ?? []).slice(-5).reverse();
  const run = state.nightly;
  const trends = Object.entries(state.apps).filter(([, a]) => (a.cleanTrend ?? []).length > 0);

  return (
    <Body>
      <Rowline>
        <strong>5am routine</strong>
        <Pill $tone={!cfg.nightly ? "warn" : run && !run.ok ? "critical" : "ok"}>
          {!cfg.nightly ? "Switched off" : !run ? "Not run yet" : run.ok ? "Last run fine" : "Last run had a problem"}
        </Pill>
        <Muted>Every night at 5:00 Pacific: cmux restart, then a build from scratch. Last run {when(run?.at)}.</Muted>
      </Rowline>
      {run?.cmux?.ran && (
        <Muted>
          cmux: {gb(run.cmux.beforeMb)} → {gb(run.cmux.afterMb)}, running tabs {run.cmux.runningBefore ?? "—"} → {run.cmux.runningAfter ?? "—"}, away {run.cmux.downSec ?? "—"}s
          {run.cmux.note ? ` · ${run.cmux.note}` : ""}
        </Muted>
      )}
      {run?.cmux?.postponed && (
        <Muted>cmux: {run.cmux.note ?? "postponed, work was going on"}. It restarts at the first quiet moment.</Muted>
      )}
      {(run?.builds ?? []).map((b) => (
        <Muted key={b.client} style={b.ok ? undefined : { color: colors.red }}>
          {b.client}: {b.ok ? "built" : "failed"} · from scratch {gb(b.peakMb)}{run?.at ? ` on ${new Date(run.at).toLocaleDateString()}` : ""} = {Math.round((b.peakMb / (cfg.ceilingGb * 1024)) * 100)}% of the {cfg.ceilingGb} GB ceiling
        </Muted>
      ))}
      {trends.map(([name, a]) => {
        const pts = (a.cleanTrend ?? []).slice(-14);
        const last = pts[pts.length - 1];
        const first = pts[0];
        const pct = Math.min(100, (last.peakMb / (cfg.ceilingGb * 1024)) * 100);
        return (
          <Body key={name}>
            <Muted>
              {name} from scratch: {gb(last.peakMb)} now, {gb(first.peakMb)} on {new Date(first.t).toLocaleDateString()} ({pts.length} reading{pts.length === 1 ? "" : "s"}) · room left {gb(cfg.ceilingGb * 1024 - last.peakMb)}
            </Muted>
            <Bar aria-label={`${name} from-scratch build against the ceiling`}>
              <Fill style={{ width: `${pct}%` }} $over={pct >= cfg.warnPct} />
              <Mark style={{ left: `${cfg.warnPct}%` }} $c="gold" />
            </Bar>
          </Body>
        );
      })}
      <Rowline>
        <Tooltip label={cfg.nightly ? "5am routine on" : "5am routine off"}>
          <Lightswitch on={cfg.nightly} disabled={busy} ariaLabel="Run the 5am routine" onChange={(on) => onSave({ nightly: on })} />
        </Tooltip>
        <Muted>{cfg.nightly ? "Runs every night" : "Does not run"}</Muted>
        <Tooltip label={cfg.nightlyCmux ? "cmux restart on" : "cmux restart off"}>
          <Lightswitch on={cfg.nightlyCmux} disabled={busy || !cfg.nightly} ariaLabel="Restart cmux in the 5am routine" onChange={(on) => onSave({ nightlyCmux: on })} />
        </Tooltip>
        <Muted>{cfg.nightlyCmux ? "Restarts cmux first, if nobody is working (tabs away about 90 seconds)" : "Leaves cmux running"}</Muted>
      </Rowline>
      <Grid>
        {TEXT.map((f) => (
          <Field key={f.key}>
            <Label htmlFor={`bm-${f.key}`}>{f.label}</Label>
            <Wide id={`bm-${f.key}`} type="text" value={cur[f.key]} maxLength={200} onChange={(e) => setForm({ ...cur, [f.key]: e.target.value })} />
            <Muted>{f.hint} Comma-separated.</Muted>
          </Field>
        ))}
      </Grid>
      <Rowline>
        <strong>cmux memory cap</strong>
        <Pill $tone={cfg.cmuxCapGb === 0 || wait ? "warn" : capRuns[0] && capRuns[0].ok === false ? "critical" : "ok"}>
          {wait ? "Restart waiting" : cfg.cmuxCapGb === 0 ? "No cap" : `Cap ${cfg.cmuxCapGb} GB`}
        </Pill>
        <Muted>Checked every 5 minutes.</Muted>
      </Rowline>
      <Muted>
        Past the cap, cmux is restarted at the first quiet moment, never in the middle of work, and at most once an hour.
        Past the ceiling while people are still working, {cfg.nightlyAlert ? `the alert list (${cfg.nightlyAlert}) gets` : "the alert list gets"} a chat note and it keeps waiting.
        Tabs are away about 90 seconds and nothing in them is lost.
      </Muted>
      {wait && (
        <Muted style={{ color: colors.gold }}>
          {wait.reason === "5am" ? "The 5am restart was postponed. It is waiting for a quiet moment" : "A restart is waiting for a quiet moment"}
          {wait.since ? ` since ${clock(wait.since)}` : ""}.
          {wait.why ? ` Why: ${wait.why}.` : ""}
          {wait.mb ? ` cmux holds ${(wait.mb / 1024).toFixed(1)} GB.` : ""}
          {wait.alertedAt ? ` A chat note went out at ${clock(wait.alertedAt)}.` : ""}
          {wait.checkedAt ? ` Last checked ${clock(wait.checkedAt)}.` : ""}
        </Muted>
      )}
      <Grid>
        <Field>
          <Label htmlFor="bm-cmuxCapGb">Cap (GB)</Label>
          <Num id="bm-cmuxCapGb" type="number" min={0} max={CMUX_CAP_RANGE[1]} step={1} value={cap} onChange={(e) => setCapForm(e.target.value)} />
          <Muted>{CMUX_CAP_RANGE[0]} to {CMUX_CAP_RANGE[1]} GB, or 0 for no cap.</Muted>
        </Field>
        <Field>
          <Label htmlFor="bm-cmuxCeilingGb">Ceiling (GB)</Label>
          <Num id="bm-cmuxCeilingGb" type="number" min={CMUX_CEILING_RANGE[0]} max={CMUX_CEILING_RANGE[1]} step={1} value={ceil} onChange={(e) => setCeilForm(e.target.value)} />
          <Muted style={ceilUnderCap ? { color: colors.red } : undefined}>
            {ceilUnderCap ? "The ceiling cannot be under the cap." : `${CMUX_CEILING_RANGE[0]} to ${CMUX_CEILING_RANGE[1]} GB, never under the cap. Past it, a chat note goes out.`}
          </Muted>
        </Field>
        <Field>
          <Label htmlFor="bm-cmuxIdleMin">Quiet time (minutes)</Label>
          <Num id="bm-cmuxIdleMin" type="number" min={CMUX_IDLE_RANGE[0]} max={CMUX_IDLE_RANGE[1]} step={1} value={idle} onChange={(e) => setIdleForm(e.target.value)} />
          <Muted>{CMUX_IDLE_RANGE[0]} to {CMUX_IDLE_RANGE[1]}. The box is quiet when no Claude session has worked for this long, no tab is in use and nothing is building.</Muted>
        </Field>
      </Grid>
      {capRuns.length === 0 ? (
        <Muted>No automatic restart yet.</Muted>
      ) : (
        capRuns.map((r) => (
          <Muted key={r.at} style={r.ok === false ? { color: colors.red } : undefined}>
            {when(r.at)}{r.reason && REASON[r.reason] ? ` (${REASON[r.reason]})` : ""}: {gb(r.beforeMb)} → {gb(r.afterMb)}, running tabs {r.runningBefore ?? "—"} → {r.runningAfter ?? "—"}, away {r.downSec ?? "—"}s
            {r.ok === false ? ` · had a problem${r.note ? `: ${r.note}` : ""}` : ""}
          </Muted>
        ))
      )}
      <Rowline>
        <Spacer />
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => { setForm(null); setCapForm(null); setCeilForm(null); setIdleForm(null); }}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save 5am routine">
          <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => { onSave({ ...cur, cmuxCapGb: capNum, cmuxCeilingGb: ceilNum, cmuxIdleMin: idleNum }); setForm(null); setCapForm(null); setCeilForm(null); setIdleForm(null); }}>Save</NeonButton>
        </Tooltip>
      </Rowline>
    </Body>
  );
}
