"use client";
// cmux cleanup — part of Build memory (Gio 2026-12-17: "cmux should always clean up every terminal its
// ever made automatically"). Mono cmux-tidy.py runs every 10 minutes and closes ended terminals, idle
// shells that have no tab, and empty workspaces. This is its switch, its one number and what it did.
import { useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { CMUX_TIDY_IDLE_RANGE, type BuildMemConfig, type BuildMemState } from "@/lib/rcs-gov/build-mem";
import { Body, Field, Grid, Label, Muted, Num, Pill, Rowline, Spacer } from "./parts";

const gb = (mb?: number) => (mb ? `${(mb / 1024).toFixed(1)} GB` : "—");
const when = (t?: string) => (t ? new Date(t).toLocaleString() : "never");
const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export default function CmuxTidySection({ state, busy, onSave }: { state: BuildMemState; busy: boolean; onSave: (patch: Partial<BuildMemConfig>) => void }) {
  const cfg = state.config;
  const [form, setForm] = useState<string | null>(null);
  const idle = form ?? String(cfg.cmuxTidyIdleMin);
  const idleNum = Number(idle);
  const valid = idle.trim() !== "" && Number.isInteger(idleNum) && idleNum >= CMUX_TIDY_IDLE_RANGE[0] && idleNum <= CMUX_TIDY_IDLE_RANGE[1];
  const dirty = idleNum !== cfg.cmuxTidyIdleMin;
  const tidy = state.cmuxTidy;
  const last = tidy?.last;
  const totals = tidy?.totals;
  const runs = (tidy?.history ?? []).slice(-5).reverse();
  const spare = last && typeof last.workspaces_total === "number" && typeof last.screens === "number" ? Math.max(0, last.workspaces_total - last.screens) : null;

  return (
    <Body>
      <Rowline>
        <strong>cmux cleanup</strong>
        <Pill $tone={cfg.cmuxTidy ? "ok" : "warn"}>{cfg.cmuxTidy ? "Cleanup on" : "Switched off"}</Pill>
        <Muted>Every 10 minutes. Last run {when(last?.at)}.</Muted>
      </Rowline>
      <Muted>
        Closes every terminal whose program has ended, every shell that has no tab and has sat still for {cfg.cmuxTidyIdleMin} minutes with nothing running in it,
        and every workspace with nothing in it. A terminal with a tab, or one that is running something, is never closed.
      </Muted>
      {last && (
        <Muted>
          Now: {n(last.terminals ?? 0, "terminal", "terminals")} for {n(last.tabs ?? 0, "tab", "tabs")}
          {typeof last.keptNoTab === "number" ? `, ${last.keptNoTab} with no tab kept for now` : ""}
          {spare != null ? `, ${n(spare, "empty workspace", "empty workspaces")}` : ""} · cmux holds {gb(last.serverMb)}
        </Muted>
      )}
      {totals && (
        <Muted>
          Closed since {when(totals.since)}: {n(totals.exited, "ended terminal", "ended terminals")}, {n(totals.shells, "idle shell", "idle shells")}, {n(totals.workspaces, "empty workspace", "empty workspaces")} in {n(totals.runs, "run", "runs")}.
        </Muted>
      )}
      <Rowline>
        <Tooltip label={cfg.cmuxTidy ? "cmux cleanup on" : "cmux cleanup off"}>
          <Lightswitch on={cfg.cmuxTidy} disabled={busy} ariaLabel="Run the cmux cleanup every 10 minutes" onChange={(on) => onSave({ cmuxTidy: on })} />
        </Tooltip>
        <Muted>{cfg.cmuxTidy ? "Runs every 10 minutes" : "Does not run"}</Muted>
      </Rowline>
      <Grid>
        <Field>
          <Label htmlFor="bm-cmuxTidyIdleMin">Idle shell closes after (minutes)</Label>
          <Num id="bm-cmuxTidyIdleMin" type="number" min={CMUX_TIDY_IDLE_RANGE[0]} max={CMUX_TIDY_IDLE_RANGE[1]} step={1} value={idle} onChange={(e) => setForm(e.target.value)} />
          <Muted>{CMUX_TIDY_IDLE_RANGE[0]} to {CMUX_TIDY_IDLE_RANGE[1]}. Only shells with no tab count.</Muted>
        </Field>
      </Grid>
      {runs.length === 0 ? (
        <Muted>Nothing closed yet.</Muted>
      ) : (
        runs.map((r) => (
          <Muted key={r.at}>
            {when(r.at)}: closed {n(r.exited, "ended terminal", "ended terminals")}, {n(r.shells, "idle shell", "idle shells")}, {n(r.workspaces, "empty workspace", "empty workspaces")}
          </Muted>
        ))
      )}
      <Rowline>
        <Spacer />
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => setForm(null)}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save cmux cleanup">
          <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => { onSave({ cmuxTidyIdleMin: idleNum }); setForm(null); }}>Save</NeonButton>
        </Tooltip>
      </Rowline>
    </Body>
  );
}
