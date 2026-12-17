"use client";
// Build memory — a section of the Dev Server Pool panel (Gio 2026-12-08). Each app's build runs
// under its own memory limit; mono build-mem.mjs sizes that limit from the last clean build's peak
// and records every build. This shows limit vs peak per app, warns near the limit, and tunes the
// margin, the warn line, the ceiling and the clean-cache retry.
import { useCallback, useEffect, useState } from "react";
import { colors } from "@/app/theme";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { BUILD_MEM_CLAMPS, nextCapGb, type BuildMemConfig, type BuildMemNumericKey, type BuildMemState } from "@/lib/rcs-gov/build-mem";
import NightlyRoutineSection from "./NightlyRoutineSection";
import CmuxTidySection from "./CmuxTidySection";
import { Bar, Body, Field, Fill, Grid, Label, Mark, Muted, Num, Pill, Rowline, Spacer, Table, Warn } from "./parts";

const gb = (mb?: number | null) => (typeof mb === "number" && mb > 0 ? `${(mb / 1024).toFixed(1)} GB` : "—");
const when = (t?: string) => (t ? new Date(t).toLocaleString() : "never");

const FIELDS: { key: BuildMemNumericKey; label: string; unit: string; hint: string }[] = [
  { key: "marginPct", label: "Margin", unit: "%", hint: "The limit is the last clean build's peak plus this much." },
  { key: "warnPct", label: "Warn at", unit: "%", hint: "A build that peaks at this share of its limit is flagged here and in its deploy log." },
  { key: "ceilingGb", label: "Ceiling", unit: "GB", hint: "No build limit rises above this. It always stays 1 GB under the workshop's hard wall, whatever is entered. The newest from-scratch build against it is in the 5am routine below." },
];

export default function BuildMemorySection() {
  const [state, setState] = useState<BuildMemState | null>(null);
  const [form, setForm] = useState<Record<BuildMemNumericKey, string> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toForm = (c: BuildMemConfig) => Object.fromEntries(FIELDS.map((f) => [f.key, String(c[f.key])])) as Record<BuildMemNumericKey, string>;

  const load = useCallback(async (resetForm = false) => {
    try {
      const r = await fetch("/api/admin/rcs-gov/build-mem", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      if (resetForm) setForm(toForm(j.config));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void load(true), 0);
    const t = setInterval(() => void load(false), 30000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const save = async (patch: Partial<BuildMemConfig>) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/rcs-gov/build-mem", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setForm(toForm(j.config));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!state || !form) return <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const cfg = state.config;
  const apps = Object.entries(state.apps);
  const dirty = FIELDS.some((f) => form[f.key] !== String(cfg[f.key]));

  return (
    <Body>
      {error && <Warn>{error}</Warn>}
      {apps.length === 0 && <Muted>No build recorded yet. The first build of each app fills this in.</Muted>}
      {apps.map(([name, a]) => {
        const capMb = (a.capGb ?? 0) * 1024;
        const pct = capMb && a.lastPeakMb ? Math.min(100, (a.lastPeakMb / capMb) * 100) : 0;
        const next = nextCapGb(cfg, a);
        const killed = !!a.lastKillAt && (!a.lastAt || a.lastKillAt > a.lastAt);
        return (
          <Body key={name}>
            <Rowline>
              <strong>{name}</strong>
              <Pill $tone={killed ? "critical" : a.warn ? "warn" : "ok"}>
                {killed ? "Last build stopped at its limit" : a.warn ? `Near its limit: ${a.lastPct}%` : `${a.lastPct ?? 0}% of its limit`}
              </Pill>
              <Muted>
                last peak {gb(a.lastPeakMb)} of {a.capGb ?? "—"} GB · clean build {gb(a.cleanPeakMb)} ({when(a.cleanAt)}) · stopped {a.kills ?? 0} time{a.kills === 1 ? "" : "s"}
                {next && next !== a.capGb ? ` · next limit ${next} GB` : ""}
              </Muted>
            </Rowline>
            <Bar aria-label={`${name} build memory against its limit`}>
              <Fill style={{ width: `${pct}%` }} $over={!!a.warn || killed} />
              <Mark style={{ left: `${cfg.warnPct}%` }} $c="gold" />
            </Bar>
          </Body>
        );
      })}
      {apps.some(([, a]) => (a.history ?? []).length > 0) && (
        <Table>
          <thead><tr><th>Build</th><th>App</th><th>Peak</th><th>Limit</th><th>Result</th></tr></thead>
          <tbody>
            {apps
              .flatMap(([name, a]) => (a.history ?? []).map((h) => ({ name, ...h })))
              .sort((x, y) => (x.t < y.t ? 1 : -1))
              .slice(0, 12)
              .map((h) => (
                <tr key={`${h.name}-${h.t}`}>
                  <td>{when(h.t)}</td>
                  <td>{h.name}</td>
                  <td>{gb(h.peakMb)}</td>
                  <td>{h.capGb} GB</td>
                  <td style={{ color: h.killed || h.stopped ? colors.red : h.clean ? colors.gold : colors.green }}>
                    {h.stopped ? "stopped by the memory governor" : h.killed ? "stopped at its limit" : h.clean ? "passed (clean build)" : "passed"}
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      )}
      <NightlyRoutineSection state={state} busy={busy} onSave={(patch) => void save(patch)} />
      <CmuxTidySection state={state} busy={busy} onSave={(patch) => void save(patch)} />
      <Rowline>
        <Tooltip label={cfg.cleanRetry ? "Clean retry on" : "Clean retry off"}>
          <Lightswitch on={cfg.cleanRetry} disabled={busy} ariaLabel="Rebuild once on a clean cache" onChange={(on) => void save({ cleanRetry: on })} />
        </Tooltip>
        <Muted>{cfg.cleanRetry ? "A build stopped at its limit is rebuilt once on a clean cache" : "A build stopped at its limit fails straight away"}</Muted>
      </Rowline>
      <Grid>
        {FIELDS.map((f) => (
          <Field key={f.key}>
            <Label htmlFor={`bm-${f.key}`}>{f.label}</Label>
            <Rowline>
              <Num
                id={`bm-${f.key}`}
                type="number"
                min={BUILD_MEM_CLAMPS[f.key][0]}
                max={BUILD_MEM_CLAMPS[f.key][1]}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              />
              <Muted>{f.unit} · {BUILD_MEM_CLAMPS[f.key][0]}–{BUILD_MEM_CLAMPS[f.key][1]}</Muted>
            </Rowline>
            <Muted>{f.hint}</Muted>
          </Field>
        ))}
      </Grid>
      <Rowline>
        <Spacer />
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => setForm(toForm(cfg))}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save build memory">
          <NeonButton strong disabled={busy || !dirty} onClick={() => void save(Object.fromEntries(FIELDS.map((f) => [f.key, Number(form[f.key])])) as Partial<BuildMemConfig>)}>
            Save
          </NeonButton>
        </Tooltip>
      </Rowline>
    </Body>
  );
}
