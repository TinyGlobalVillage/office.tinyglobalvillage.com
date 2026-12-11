"use client";

// UpdateWindowSection — the "Update window" section of the RCS Maintenance modal.
// One nightly time for every automatic box update (apt upgrades and the service
// restarts they cause, certificate renewals, snap refreshes), what each night's
// update did, and the time itself as a setting. Reads/writes
// /api/hardening/rcs-maintenance/update-window.

import { useCallback, useEffect, useState } from "react";
import type { UpdateRun, UpdateWindowStatus } from "@/lib/rcs-maintenance/update-window";
import { Body, Rowline, Pill, Muted, ErrText, Grid, Stat, StatLabel, StatValue, TBtn, Input, Table, TableScroll } from "./RcsMaintenanceControlModal.styles";

const when = (t: number | null | undefined) => (t ? new Date(t).toLocaleString() : "—");
const NEXT_LABEL: Array<[string, string]> = [
  ["apt-daily.timer", "Downloads start"],
  ["apt-daily-upgrade.timer", "Updates install"],
  ["certbot.timer", "Certificates renew"],
];

function waited(r: UpdateRun): string {
  if (!r.waitedSec) return "started on time";
  const m = Math.round(r.waitedSec / 60);
  return `waited ${m < 1 ? `${r.waitedSec} s` : `${m} min`}${r.waitedFor ? `: ${r.waitedFor}` : ""}`;
}

export default function UpdateWindowSection() {
  const [st, setSt] = useState<UpdateWindowStatus | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const take = (d: { ok?: boolean; status?: UpdateWindowStatus; error?: string }, http: number) => {
    if (!d?.ok || !d.status) throw new Error(d?.error ?? `HTTP ${http}`);
    setSt(d.status);
    setDraft(d.status.window ?? d.status.default);
    setErr(null);
  };

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/hardening/rcs-maintenance/update-window");
      take(await r.json(), r.status);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    return () => clearTimeout(first);
  }, [load]);

  const save = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/hardening/rcs-maintenance/update-window", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ window: draft }) });
      take(await r.json(), r.status);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  if (!st) return err ? <ErrText>{err}</ErrText> : <Muted>Loading…</Muted>;

  const [lo, hi] = st.bounds;
  const valid = /^\d\d:\d\d$/.test(draft) && draft >= lo && draft <= hi;
  const last = st.runs[0];

  return (
    <Body>
      <Rowline>
        <Pill $tone={st.window ? "ok" : "warn"}>{st.window ? `EVERY NIGHT AT ${st.window} PACIFIC` : "NO WINDOW SET: RANDOM TIME"}</Pill>
        <Pill $tone={st.reboot.needed ? "warn" : "ok"}>{st.reboot.needed ? "REBOOT NEEDED" : "NO REBOOT NEEDED"}</Pill>
        <Pill $tone={st.automaticReboot ? "critical" : "ok"}>{st.automaticReboot ? "AUTOMATIC REBOOT IS ON" : "NEVER REBOOTS BY ITSELF"}</Pill>
      </Rowline>
      <Rowline>
        <Input type="time" min={lo} max={hi} value={draft} disabled={busy} onChange={(e) => setDraft(e.target.value)} aria-label="Update window start, Pacific time" />
        <TBtn $active={false} disabled={busy || !valid || draft === st.window} onClick={() => void save()}>Save time</TBtn>
        <Muted>Between {lo} and {hi} Pacific. Saving moves the timers only; no service restarts.</Muted>
      </Rowline>
      <Grid>
        {NEXT_LABEL.map(([unit, label]) => (
          <Stat key={unit}><StatLabel>{label}</StatLabel><StatValue>{st.next[unit] ?? "—"}</StatValue></Stat>
        ))}
        <Stat><StatLabel>Snap refreshes</StatLabel><StatValue>{st.snapTimer ?? "—"}</StatValue></Stat>
      </Grid>
      {last ? (
        <Muted>
          Last update {when(last.startedAt)}: {last.packages.length} package{last.packages.length === 1 ? "" : "s"}, {last.restarted.length} service{last.restarted.length === 1 ? "" : "s"} restarted, {waited(last)}.
        </Muted>
      ) : (
        <Muted>No update has run inside the window yet.</Muted>
      )}
      {st.reboot.needed && st.reboot.pkgs.length > 0 && <Muted>A reboot is waiting on: {st.reboot.pkgs.join(", ")}. It only happens on Gio&apos;s &quot;reboot&quot; cue.</Muted>}
      <TableScroll>
      <Table>
        <thead><tr><th /><th>Night</th><th>Packages</th><th>Restarted</th><th>Left for reboot</th><th>Start</th></tr></thead>
        <tbody>
          {st.runs.map((r, i) => (
            <tr key={r.startedAt}>
              <td><TBtn $active={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? "Hide" : "Details"}</TBtn></td>
              <td>{when(r.startedAt)}</td>
              <td>{r.packages.length}</td>
              <td>{r.restarted.length}</td>
              <td>{r.deferred.length}</td>
              <td>{waited(r)}</td>
            </tr>
          ))}
          {st.runs.length === 0 && <tr><td colSpan={6}>Nothing recorded yet.</td></tr>}
        </tbody>
      </Table>
      </TableScroll>
      {open !== null && st.runs[open] && (
        <Body>
          <Muted>Restarted: {st.runs[open].restarted.join(", ") || "nothing"}</Muted>
          <Muted>Left on the old code until a reboot: {st.runs[open].deferred.join(", ") || "nothing"}</Muted>
          <Muted>Packages: {st.runs[open].packages.map((p) => (p.to ? `${p.name} ${p.to}` : p.name)).join(", ") || "none"}</Muted>
        </Body>
      )}
      {err && <ErrText>{err}</ErrText>}
    </Body>
  );
}
