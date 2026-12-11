"use client";
// Tuning — part of the Dev Server Pool modal (Gio 2026-12-09: "only suggest and wait for me, but add
// an approve button … or 'manual' which silences the approval until the next scan … give the live
// sites, database and phone its own floor"). Mono utils/scripts/build-pipeline/workshop-tune.mjs
// measures every hour, scans once a week and SUGGESTS; nothing changes until Approve or a slider is
// saved here. Shows the workshop's cores and memory, the live floor per service, last week's figures.
import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import { colors } from "@/app/theme";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import type { TuneAction, TuneKnob, TuneState } from "@/lib/rcs-gov/tune";
import { Body, Field, Label, Muted, Pill, Rowline, Table, Warn } from "./parts";

const Range = styled.input`
  flex: 1 1 10rem; min-width: 8rem; accent-color: ${colors.cyan};
`;
const Value = styled.span`font-size: 0.85rem; font-weight: 700; color: var(--t-text); min-width: 4.5rem;`;
const Card = styled.div`
  border: 1px solid var(--t-border); border-radius: 0.5rem; padding: 0.625rem 0.75rem;
  display: flex; flex-direction: column; gap: 0.5rem;
`;
const Line = styled.div`font-size: 0.8rem; color: var(--t-text);`;

const KNOBS: { key: TuneKnob; label: string; unit: string; hint: string; save: string }[] = [
  { key: "cores", label: "Workshop cores", unit: "cores", hint: "How many of the box's cores all builds, dev servers and lanes may use together. Fewer makes workshop jobs slower, never the live sites.", save: "Save cores" },
  { key: "memoryGb", label: "Workshop memory", unit: "GB", hint: "Where the workshop starts being slowed down. Its hard stop sits 2 GB above. The most it can be is 30 GB minus the lane sessions' share minus 2: the 30 GB budget is not raised, and lane sessions get their share first (Limits section).", save: "Save memory" },
  { key: "liveFloorGb", label: "Live floor", unit: "GB", hint: "Memory the live sites, database and phone system keep when the box is squeezed. It only covers what they really use.", save: "Save live floor" },
];
const NAME: Record<TuneKnob, string> = { cores: "Workshop cores", memoryGb: "Workshop memory (GB)", liveFloorGb: "Live floor (GB)" };
const gb = (mb: number | null) => (typeof mb === "number" ? (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`) : "—");
const day = (t?: number | string | null) => (typeof t === "number" ? new Date(t * 1000).toLocaleString() : t || "Monday 06:00 Pacific");

export default function TuningSection() {
  const [state, setState] = useState<TuneState | null>(null);
  const [draft, setDraft] = useState<Partial<Record<TuneKnob, number>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/rcs-gov/tune", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), 60000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const act = async (a: TuneAction, clear?: TuneKnob) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/rcs-gov/tune", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(a) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setDraft((d) => (clear ? { ...d, [clear]: undefined } : {}));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!state) return <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const { knobs, bounds, pending, scan, config } = state;
  const f = scan?.figures;

  return (
    <Body>
      {error && <Warn>{error}</Warn>}
      <Rowline>
        <Tooltip label={config.enabled ? "Weekly scan on" : "Weekly scan off"}>
          <Lightswitch on={config.enabled} disabled={busy} ariaLabel="Run the weekly tuning scan" onChange={(on) => void act({ action: "enabled", value: on })} />
        </Tooltip>
        <Pill $tone={config.enabled ? "ok" : "warn"}>{config.enabled ? "Scans every week" : "Switched off"}</Pill>
        <Muted>Last scan {scan ? new Date(scan.t * 1000).toLocaleString() : "never"} · next {day(state.nextScan)} · {state.samples} hourly readings stored</Muted>
        <Tooltip label="Scan now">
          <NeonButton disabled={busy} onClick={() => void act({ action: "scan" })}>Scan now</NeonButton>
        </Tooltip>
      </Rowline>

      {pending?.status === "pending" && (
        <Card>
          <Line><strong>Suggestion from the last scan.</strong> Nothing changes until you choose.</Line>
          {pending.items.map((i) => (
            <Line key={i.knob}>{NAME[i.knob]}: {i.from} → <strong>{i.to}</strong>. {i.why}</Line>
          ))}
          <Rowline>
            <Tooltip label="Apply the suggestion">
              <NeonButton strong disabled={busy} onClick={() => void act({ action: "approve" })}>Approve</NeonButton>
            </Tooltip>
            <Tooltip label="Silence until next scan">
              <NeonButton disabled={busy} onClick={() => void act({ action: "manual" })}>Manual</NeonButton>
            </Tooltip>
          </Rowline>
        </Card>
      )}
      {pending?.status === "manual" && <Muted>You chose manual. The suggestion is silenced; the next scan is {day(state.nextScan)}. The sliders below still work.</Muted>}
      {pending?.status === "approved" && <Muted>The last suggestion was approved and applied{pending.decidedAt ? ` on ${new Date(pending.decidedAt * 1000).toLocaleString()}` : ""}.</Muted>}
      {!pending && scan && <Muted>{scan.enough ? "The last scan suggested no change." : "Not enough readings yet for a suggestion. It needs two days."}</Muted>}

      {f && (
        <Card>
          <Line><strong>{Math.round(f.hours / 24) <= 1 ? "Last day" : `Last ${Math.round(f.hours / 24)} days`}, measured.</strong></Line>
          <Line>Workshop: hit its core limit in {f.workshop.capHitPct}% of time slices, stalled on memory {f.workshop.memWaitPct}% of the time, peaked at {f.workshop.peakUsedGb} GB in use, {f.workshop.kills} jobs stopped for memory.</Line>
          <Line>Live side: waited {f.live.cpuWaitPct}% for a core and {f.live.memWaitPct}% for memory, and needed {f.live.peakNeedGb} GB at its highest.</Line>
          <Line>Box: never had less than {f.boxLowestFreeGb ?? "—"} GB free.</Line>
        </Card>
      )}

      {KNOBS.map((k) => {
        const [lo, hi] = bounds[k.key];
        const cur = knobs[k.key];
        const val = draft[k.key] ?? cur;
        const dirty = val !== cur;
        return (
          <Field key={k.key}>
            <Label htmlFor={`tune-${k.key}`}>{k.label}</Label>
            <Rowline>
              <Range id={`tune-${k.key}`} type="range" min={lo} max={hi} step={1} value={Math.min(hi, Math.max(lo, val))} disabled={busy} onChange={(e) => setDraft((d) => ({ ...d, [k.key]: Number(e.target.value) }))} />
              <Value>{val} {k.unit}</Value>
              <Muted>{lo}–{hi}</Muted>
              <Tooltip label="Reset">
                <NeonButton disabled={busy || !dirty} onClick={() => setDraft((d) => ({ ...d, [k.key]: undefined }))}>Reset</NeonButton>
              </Tooltip>
              <Tooltip label={k.save}>
                <NeonButton strong disabled={busy || !dirty} onClick={() => void act({ action: "set", knob: k.key, value: val }, k.key)}>Save</NeonButton>
              </Tooltip>
            </Rowline>
            <Muted>{k.hint}</Muted>
          </Field>
        );
      })}

      <Line><strong>The live floor, as applied on the box.</strong></Line>
      <Muted>
        Total {knobs.liveFloorAppliedGb ?? "—"} GB on {config.liveSlice} · processor priority {knobs.liveCpuWeight ?? "—"} against 100 for the workshop and logins · box {state.box.totalGb} GB, {state.box.cores} cores, {state.box.reserveGb} GB kept for the system.
      </Muted>
      <Table>
        <thead><tr><th>Service</th><th>Unit</th><th>Floor</th><th>Using now</th><th>Highest</th></tr></thead>
        <tbody>
          {state.liveUnits.map((u) => (
            <tr key={u.unit}>
              <td>{u.label}</td>
              <td>{u.unit}</td>
              <td>{gb(u.floorMb)}</td>
              <td>{gb(u.needMb)}</td>
              <td>{gb(u.peakMb)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Muted>Moving the live floor slider scales every row by the same factor. The weekly note goes to {config.notify || "the nightly routine's alert contact"}.</Muted>
    </Body>
  );
}
