"use client";
// Limits — part of the Dev Server Pool modal (Gio 2026-12-09, audit item 2: stop ONE job with a
// plain reason instead of slowing the whole workshop). The numbers belong to rcs-gov (mono
// utils/scripts/build-pipeline/rcs-gov.py; plain-words doc workshop-limits.README.md beside it):
//   lanes' Claude sessions  → their own home (tgv-lanes.slice), never slowed down
//   what a lane runs         → that lane's work scope, with its own hard limit
//   a dev server             → its own hard limit, all memory counted
//   pressure watch           → stops the largest heavy job when the workshop stands still
//   lanes watch (2026-12-14) → alerts when lane sessions near their limit; switched on, it stops idle
//                              lanes' browser helpers, then the longest-idle lane, when they stand still
// This shows each number with its bounds, which lanes are on the new layout, and every stop with its reason.
import { useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { BUDGET_MAX_GB, CLAMPS, type NumericKey, type RcsGovConfig, type RcsGovStatus } from "@/lib/rcs-gov/config";
import { Body, Field, Grid, Label, Muted, Num, Pill, Rowline, Table, Warn } from "./parts";

type Key = "lanesMaxGB" | "sessionMaxMB" | "laneWorkMaxGB" | "devMaxGB" | "pressurePct" | "pressureSec" | "lanesAlertPct" | "lanesStallPct" | "lanesStallSec" | "lanesIdleMin" | "lanesRereads" | "cmuxAlertGB";
const FIELDS: { key: Key; label: string; unit: string; hint: string }[] = [
  { key: "lanesMaxGB", label: "Lane sessions, together", unit: "GB", hint: `Every lane's Claude and its small helpers share this. It comes out of the ${BUDGET_MAX_GB} GB budget first: the workshop gets what is left.` },
  { key: "sessionMaxMB", label: "One lane session", unit: "MB", hint: "The most one lane's Claude session may hold. Applies to sessions started after a change." },
  { key: "laneWorkMaxGB", label: "Work limit per lane", unit: "GB", hint: "Everything one lane runs: commands, tests, scripts, test browsers. Past it, only that lane's largest program is stopped. Applies the next time the lane starts work from nothing." },
  { key: "devMaxGB", label: "Dev server limit", unit: "GB", hint: "One dev server, all its memory counted. It is restarted cleanly at 85% of this, and stopped at it. New servers only." },
  { key: "pressurePct", label: "Watch acts at", unit: "%", hint: "The share of the time the workshop's programs stand still waiting for memory." },
  { key: "pressureSec", label: "Held for", unit: "s", hint: "How long it must stay that high before the largest heavy job is stopped." },
  { key: "lanesAlertPct", label: "Lanes alert at", unit: "%", hint: "When the lane sessions' own memory reaches this share of their limit, one alert goes out: TIM, the Mac and the governor log. Always on." },
  { key: "lanesStallPct", label: "Lanes watch acts at", unit: "%", hint: "The share of the time the lane sessions stand still waiting for memory." },
  { key: "lanesRereads", label: "Or re-reads from disk at", unit: "/s", hint: "The lane sessions can be short of memory without standing still: they keep re-reading their own files from disk. Normal is under 3 a second. 0 switches this off." },
  { key: "lanesStallSec", label: "Lanes held for", unit: "s", hint: "How long it must stay that high before the lanes watch acts, or, switched off, tells you." },
  { key: "lanesIdleMin", label: "Lane counts as idle after", unit: "min", hint: "A lane that worked more recently than this is never touched by the lanes watch." },
  { key: "cmuxAlertGB", label: "cmux alert at", unit: "GB", hint: "When the cmux server holds this much, one alert goes out: TIM, the Mac and the governor log. Rested it holds about 0.3 GB. 0 switches the alert off." },
];
const gb = (mb?: number | null) => (typeof mb === "number" ? (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`) : "—");
const when = (t?: number | null) => (t ? new Date(t * 1000).toLocaleString() : "never");
const toForm = (c: RcsGovConfig) => Object.fromEntries(FIELDS.map((f) => [f.key, String(c[f.key])])) as Record<Key, string>;

export default function LimitsSection({
  config,
  status,
  busy,
  onSave,
}: {
  config: RcsGovConfig;
  status: RcsGovStatus | null;
  busy: boolean;
  onSave: (patch: Partial<RcsGovConfig>) => void;
}) {
  const [draft, setDraft] = useState<Partial<Record<Key, string>>>({});
  const form = { ...toForm(config), ...draft };
  const ok = (k: Key) => {
    const n = Number(form[k]);
    const [lo, hi] = CLAMPS[k as NumericKey];
    return form[k].trim() !== "" && Number.isInteger(n) && n >= lo && n <= hi;
  };
  const dirty = FIELDS.some((f) => form[f.key] !== String(config[f.key]));
  const valid = FIELDS.every((f) => ok(f.key));
  const lanes = status?.lanes ?? null;
  const limits = status?.limits ?? null;
  const press = status?.pressure ?? null;
  const lw = status?.lanesWatch ?? null;
  const sessions = lanes?.sessions ?? [];
  const old = sessions.filter((s) => s.layout === "old");
  const stops = limits?.lastStops ?? [];
  const wall = BUDGET_MAX_GB - config.lanesMaxGB;

  return (
    <Body>
      <Rowline>
        <Tooltip label={config.pressureWatch ? "Pressure watch on" : "Pressure watch off"}>
          <Lightswitch on={config.pressureWatch} disabled={busy} ariaLabel="Stop the largest heavy job when the workshop stands still" onChange={(on) => onSave({ pressureWatch: on })} />
        </Tooltip>
        <Pill $tone={config.pressureWatch ? "ok" : "warn"}>{config.pressureWatch ? `Watch on: ${config.pressurePct}% for ${config.pressureSec}s` : "Watch switched off"}</Pill>
        <Muted>
          Standing still now: {typeof press?.full10 === "number" ? `${press.full10.toFixed(0)}%` : "—"}
          {press?.since ? ` (high since ${when(press.since)})` : ""} · last stop by the watch {when(press?.lastStopAt)} · {limits?.stops24h ?? 0} job{limits?.stops24h === 1 ? "" : "s"} stopped in the last 24 h
        </Muted>
      </Rowline>
      {press?.error && <Warn>The pressure watch failed: {press.error}</Warn>}
      <Rowline>
        <Tooltip label={config.lanesWatch ? "Lanes watch on" : "Lanes watch off"}>
          <Lightswitch on={config.lanesWatch} disabled={busy} ariaLabel="When lane sessions stand still, stop idle lanes' browser helpers, then the longest-idle lane" onChange={(on) => onSave({ lanesWatch: on })} />
        </Tooltip>
        <Pill $tone={config.lanesWatch ? "ok" : "warn"}>{config.lanesWatch ? `Lanes watch on: ${config.lanesStallPct}% for ${config.lanesStallSec}s` : "Lanes watch: alerts only"}</Pill>
        <Muted>
          Lane sessions&apos; own memory: {gb(lw?.ownMb)}{typeof lw?.ownPct === "number" ? ` (${lw.ownPct}% of their limit, alert at ${config.lanesAlertPct}%)` : ""} · standing still now: {typeof lw?.full10 === "number" ? `${lw.full10.toFixed(0)}%` : "—"}
          {lw?.since ? ` (high since ${when(lw.since)})` : ""} · last act {when(lw?.lastActAt)}
        </Muted>
      </Rowline>
      <Muted>Switched on, the lanes watch frees memory gentlest first: the browser helpers of lanes idle {config.lanesIdleMin} minutes or longer (the lane keeps running), and only when none is left, the longest-idle lane itself (its conversation is kept). It never stops the dispatcher or a lane in use. Every alert and stop goes to TIM, the Mac and the governor log.</Muted>
      {lw?.error && <Warn>The lanes watch failed: {lw.error}</Warn>}
      {lw?.highSince && <Warn>Lane sessions have been over {config.lanesAlertPct}% of their limit since {when(lw.highSince)}. Close lanes that are done, or raise the limit below.</Warn>}
      {lanes && !lanes.installed && <Warn>The lanes&apos; home is not installed on this box, so lane sessions still start inside the workshop. Run <code>rcs-gov.py install</code>.</Warn>}

      <Muted>
        The budget is {BUDGET_MAX_GB} GB for everything the workshop side runs (raised from 30 on 2026-12-17 so a tgv.com build fits). Lane sessions take {config.lanesMaxGB} GB of it, so the workshop&apos;s hard wall is {wall} GB and builds may use up to {wall - 1} GB. The newest from-scratch build against that ceiling is shown under Build memory, in the 5am routine.
        {limits?.transition ? ` Right now the workshop is at ${limits.appliedHighGB}/${limits.appliedMaxGB} GB: ${old.length} lane session${old.length === 1 ? "" : "s"} started before the change still live inside it, so it keeps the part of the lanes' share that is not used yet. It drops to ${config.sliceHighGB}/${config.sliceMaxGB} GB when the last of them is restarted.` : ""}
      </Muted>

      <Grid>
        {FIELDS.map((f) => {
          const [lo, hi] = CLAMPS[f.key as NumericKey];
          return (
            <Field key={f.key}>
              <Label htmlFor={`gov-${f.key}`}>{f.label}</Label>
              <Rowline>
                <Num id={`gov-${f.key}`} type="number" min={lo} max={hi} step={1} value={form[f.key]} aria-invalid={!ok(f.key)} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />
                <Muted>{f.unit} · {lo}–{hi}</Muted>
              </Rowline>
              <Muted>{ok(f.key) ? f.hint : `Enter a whole number from ${lo} to ${hi}.`}</Muted>
            </Field>
          );
        })}
      </Grid>
      <Rowline>
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => setDraft({})}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save limits">
          <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => { onSave(Object.fromEntries(FIELDS.map((f) => [f.key, Number(form[f.key])])) as Partial<RcsGovConfig>); setDraft({}); }}>Save</NeonButton>
        </Tooltip>
        <Muted>Raising the lane sessions&apos; share lowers the workshop&apos;s wall and the build ceiling by the same amount.</Muted>
      </Rowline>

      <Label as="div">Jobs stopped, newest first</Label>
      <Table>
        <thead><tr><th>When</th><th>Lane</th><th>Stopped by</th><th>Why</th></tr></thead>
        <tbody>
          {stops.length === 0 && <tr><td colSpan={4}><Muted>Nothing was stopped in the last 24 hours.</Muted></td></tr>}
          {stops.map((s, i) => (
            <tr key={`${s.t}-${i}`}>
              <td>{when(s.t)}</td>
              <td>{s.lane ?? "—"}</td>
              <td>{s.kind === "pressure-stop" ? "Pressure watch" : s.kind === "lanes-stop" ? "Lanes watch" : "Its own limit"}</td>
              <td>{s.reason}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Label as="div">
        Lane sessions: {lanes?.newLayout ?? 0} in their own home ({gb(lanes?.currentMb)} of {gb(lanes?.maxMb)}), {lanes?.oldLayout ?? 0} still inside the workshop
      </Label>
      {old.length > 0 && <Muted>A session moves to its own home when it is next started. Until then a heavy job can still slow that tab down. Nothing is moved or restarted automatically.</Muted>}
      <Table>
        <thead><tr><th>Lane</th><th>User</th><th>Where</th><th>Session memory</th><th>Its work now</th></tr></thead>
        <tbody>
          {sessions.length === 0 && <tr><td colSpan={5}><Muted>No lane sessions running.</Muted></td></tr>}
          {sessions.map((s) => {
            const w = limits?.work.find((x) => x.unit === s.unit.replace(/^lane-claude-/, "lane-work-"));
            return (
              <tr key={s.unit}>
                <td>{s.lane}</td>
                <td>{s.user ?? "—"}</td>
                <td>{s.layout === "new" ? "Own home" : "Inside the workshop (old)"}</td>
                <td>{gb(s.mb)}</td>
                <td>{s.layout === "old" ? "counted with the session" : w ? `${gb(w.mb)} of ${gb(w.maxMb)}` : "nothing running"}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Body>
  );
}
