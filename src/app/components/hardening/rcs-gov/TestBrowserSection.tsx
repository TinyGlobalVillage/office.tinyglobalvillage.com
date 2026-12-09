"use client";
// Test browsers — part of the Dev Server Pool modal (Gio 2026-12-09: "test browsers should never be
// left running … give them an hour cap and then kill them"). rcs-gov (mono
// utils/scripts/build-pipeline/rcs-gov.py) closes every Playwright/Puppeteer browser on the box once it
// has been open browserCapMin minutes. This shows what is open now and what was closed, and tunes
// the switch and the minutes.
import { useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { CLAMPS, type RcsGovConfig, type RcsGovStatus } from "@/lib/rcs-gov/config";
import { Body, Field, Label, Muted, Num, Pill, Rowline, Table, Warn } from "./parts";

const [MIN, MAX] = CLAMPS.browserCapMin;
const gb = (mb?: number) => (typeof mb === "number" ? (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`) : "—");
const ago = (t?: number | null) => {
  if (!t) return "never";
  const s = Math.max(0, Math.round(Date.now() / 1000 - t));
  return s < 90 ? `${s}s ago` : s < 5400 ? `${Math.round(s / 60)}m ago` : new Date(t * 1000).toLocaleString();
};

export default function TestBrowserSection({
  config,
  status,
  busy,
  onSave,
}: {
  config: RcsGovConfig;
  status: RcsGovStatus["browsers"] | null;
  busy: boolean;
  onSave: (patch: Partial<RcsGovConfig>) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(config.browserCapMin);
  const n = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(n) && n >= MIN && n <= MAX;
  const dirty = value !== String(config.browserCapMin);
  const list = status?.list ?? [];

  return (
    <Body>
      <Rowline>
        <Tooltip label={config.browserCap ? "Browser cap on" : "Browser cap off"}>
          <Lightswitch on={config.browserCap} disabled={busy} ariaLabel="Close test browsers at the time cap" onChange={(on) => onSave({ browserCap: on })} />
        </Tooltip>
        <Pill $tone={config.browserCap ? "ok" : "warn"}>{config.browserCap ? `Closed after ${config.browserCapMin} min` : "Switched off"}</Pill>
        <Muted>
          {status?.running ?? 0} open now ({gb(status?.mb)}){status?.oldestMin != null ? ` · oldest ${Math.round(status.oldestMin)} min` : ""} · {status?.closed24h ?? 0} closed in the last 24 h · last closed {ago(status?.lastClosedAt)} · last sweep {ago(status?.lastSweepAt)}
        </Muted>
      </Rowline>
      {status?.error && <Warn>The browser sweep failed: {status.error}</Warn>}
      <Field>
        <Label htmlFor="gov-browserCapMin">Close after</Label>
        <Rowline>
          <Num id="gov-browserCapMin" type="number" min={MIN} max={MAX} step={1} value={value} aria-invalid={!valid} onChange={(e) => setDraft(e.target.value)} />
          <Muted>min · {MIN}–{MAX}</Muted>
          <Tooltip label="Reset">
            <NeonButton disabled={busy || !dirty} onClick={() => setDraft(null)}>Reset</NeonButton>
          </Tooltip>
          <Tooltip label="Save minutes">
            <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => { onSave({ browserCapMin: n }); setDraft(null); }}>Save</NeonButton>
          </Tooltip>
        </Rowline>
        <Muted>{valid ? "Counted from when the browser was opened, whether or not it is still being used." : `Enter a whole number from ${MIN} to ${MAX}.`}</Muted>
      </Field>
      <Table>
        <thead><tr><th>Lane</th><th>User</th><th>Open for</th><th>Memory</th><th>State</th></tr></thead>
        <tbody>
          {list.length === 0 && <tr><td colSpan={5}><Muted>No test browsers open.</Muted></td></tr>}
          {list.map((b) => (
            <tr key={b.pid}>
              <td>{b.lane ?? b.scope ?? "—"}</td>
              <td>{b.user ?? "—"}</td>
              <td>{Math.round(b.ageMin)} min</td>
              <td>{gb(b.mb)}</td>
              <td>{b.closing ? "closing" : config.browserCap ? `closes in ${Math.max(0, Math.ceil(config.browserCapMin - b.ageMin))} min` : "left open (cap off)"}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Body>
  );
}
