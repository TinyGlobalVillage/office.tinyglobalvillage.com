"use client";
// Daily lane list (Gio 2026-12-09). Once a day mono lane-daily-list.py tells each recipient in TIM
// which of their lanes can be closed; one reply ("close all", "close all but …") closes them, each
// checked again first. This sets who gets a list, whose lanes, which kind, when and how idle, and
// shows each recipient's last list and what their reply closed.
import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import { colors } from "@/app/theme";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { LANE_LIST_IDLE_RANGE, LANE_LIST_MAX_RECIPIENTS, LANE_LIST_TZ, recipientValid, type LaneListConfig, type LaneListRecipient, type LaneListState } from "@/lib/rcs-gov/lane-list";
import { Body, Field, Grid, Label, Muted, Num, Pill, Rowline, Spacer, Warn } from "./parts";

const Text = styled(Num)`width: 9rem; text-align: left;`;
const Time = styled(Num)`width: 8.5rem;`;
const Zone = styled(Num)`width: 100%; max-width: 16rem; text-align: left;`;
const Card = styled.div`
  display: flex; flex-direction: column; gap: 0.6rem; padding: 0.75rem;
  border: 1px solid var(--t-border); border-radius: 0.6rem;
`;
const Sent = styled.pre`
  margin: 0; padding: 0.6rem 0.75rem; max-height: 14rem; overflow: auto; white-space: pre-wrap; word-break: break-word;
  font: inherit; font-size: 0.72rem; color: var(--t-text);
  border: 1px solid var(--t-border); border-radius: 0.5rem;
`;
const when = (t?: string) => (t ? new Date(t).toLocaleString() : "never");
const blank = (): LaneListRecipient => ({ user: "", owner: "", mode: "close", at: "08:00", idleHours: 6, enabled: true });

export default function LaneListSection() {
  const [state, setState] = useState<LaneListState | null>(null);
  const [form, setForm] = useState<LaneListRecipient[] | null>(null);
  const [tz, setTz] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/rcs-gov/lane-list", { cache: "no-store" });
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

  const save = async (patch: Partial<LaneListConfig>) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/rcs-gov/lane-list", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setForm(null);
      setTz(null);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!state) return <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const cfg = state.config;
  const rows = form ?? cfg.recipients;
  const zone = tz ?? cfg.tz;
  const dirty = form !== null || zone !== cfg.tz;
  const users = rows.map((r) => r.user);
  const valid = LANE_LIST_TZ.test(zone) && rows.every((r, i) => recipientValid(r) && users.indexOf(r.user) === i);
  const edit = (i: number, patch: Partial<LaneListRecipient>) => setForm(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)));

  return (
    <Body>
      {error && <Warn>{error}</Warn>}
      <Rowline>
        <Tooltip label={cfg.enabled ? "Daily lane list on" : "Daily lane list off"}>
          <Lightswitch on={cfg.enabled} disabled={busy} ariaLabel="Send the daily lane lists" onChange={(on) => void save({ enabled: on })} />
        </Tooltip>
        <Pill $tone={cfg.enabled ? "ok" : "warn"}>{cfg.enabled ? "Sends every day" : "Switched off"}</Pill>
        <Muted>Each person below gets one TIM message a day from @claude. Nothing closes until they reply, and every lane is checked again before it closes.</Muted>
      </Rowline>
      {rows.map((r, i) => {
        const run = state.runs[r.user];
        const saved = cfg.recipients.some((c) => c.user === r.user);
        return (
          <Card key={i}>
            <Rowline>
              <Tooltip label={r.enabled ? "List on" : "List off"}>
                <Lightswitch on={r.enabled} disabled={busy} ariaLabel={`Send a list to ${r.user || "this person"}`} onChange={(on) => edit(i, { enabled: on })} />
              </Tooltip>
              <strong>{r.user ? `@${r.user}` : "New recipient"}</strong>
              {saved && run && (
                <Pill $tone={run.error ? "critical" : "ok"}>
                  {run.error ? "Last send failed" : run.sent ? `Sent ${run.lanes?.length ?? 0} of ${run.total ?? 0} lanes` : "Nothing to list"}
                </Pill>
              )}
              {saved && <Muted>Last checked {when(run?.at)}{run?.error ? ` · ${run.error}` : ""}</Muted>}
              <Spacer />
              <Tooltip label="Remove recipient">
                <NeonButton disabled={busy} onClick={() => setForm(rows.filter((_, n) => n !== i))}>Remove</NeonButton>
              </Tooltip>
            </Rowline>
            <Grid>
              <Field>
                <Label htmlFor={`ll-user-${i}`}>TIM username</Label>
                <Text id={`ll-user-${i}`} type="text" value={r.user} maxLength={40} onChange={(e) => edit(i, { user: e.target.value.trim().replace(/^@/, "") })} />
                <Muted>Gets the list in their chat with @claude.</Muted>
              </Field>
              <Field>
                <Label htmlFor={`ll-owner-${i}`}>Lanes of</Label>
                <Text id={`ll-owner-${i}`} type="text" value={r.owner} maxLength={40} onChange={(e) => edit(i, { owner: e.target.value.trim() })} />
                <Muted>The box login that opened the lanes.</Muted>
              </Field>
              <Field>
                <Label htmlFor={`ll-at-${i}`}>Time of day</Label>
                <Time id={`ll-at-${i}`} type="time" value={r.at} onChange={(e) => edit(i, { at: e.target.value.slice(0, 5) })} />
                <Muted>In {zone}.</Muted>
              </Field>
              {r.mode === "close" && (
                <Field>
                  <Label htmlFor={`ll-idle-${i}`}>Idle for (hours)</Label>
                  <Num id={`ll-idle-${i}`} type="number" min={LANE_LIST_IDLE_RANGE[0]} max={LANE_LIST_IDLE_RANGE[1]} step={1} value={String(r.idleHours)} onChange={(e) => edit(i, { idleHours: Number(e.target.value) })} />
                  <Muted>A lane is offered once nobody has used it this long.</Muted>
                </Field>
              )}
            </Grid>
            <Rowline>
              <Label as="span">Kind</Label>
              <Tooltip label="Lanes ready to close">
                <NeonButton strong={r.mode === "close"} disabled={busy} onClick={() => edit(i, { mode: "close" })}>Close list</NeonButton>
              </Tooltip>
              <Tooltip label="All lanes, what to do">
                <NeonButton strong={r.mode === "signoff"} disabled={busy} onClick={() => edit(i, { mode: "signoff" })}>Sign-off list</NeonButton>
              </Tooltip>
              <Muted>{r.mode === "close" ? "Only lanes that are pushed, live and idle. One reply closes them." : "Every open lane with what to do before signing off; the first one explains why."}</Muted>
            </Rowline>
            {saved && run?.text && (
              <>
                <Muted>Last list, sent {when(run.listAt)}:</Muted>
                <Sent>{run.text}</Sent>
              </>
            )}
            {saved && run?.close && (
              <Muted style={run.close.skipped.length ? { color: colors.gold } : undefined}>
                Reply {when(run.close.at)} “{run.close.reply}”: closed {run.close.closed.length ? run.close.closed.join(", ") : "none"}
                {run.close.skipped.length ? ` · left open ${run.close.skipped.map((s) => `${s.name} (${s.why})`).join("; ")}` : ""}
              </Muted>
            )}
          </Card>
        );
      })}
      <Grid>
        <Field>
          <Label htmlFor="ll-tz">Time zone</Label>
          <Zone id="ll-tz" type="text" value={zone} maxLength={60} onChange={(e) => setTz(e.target.value.trim())} />
          <Muted>The times above are in this zone, e.g. America/Los_Angeles.</Muted>
        </Field>
      </Grid>
      <Rowline>
        <Tooltip label="Add recipient">
          <NeonButton disabled={busy || rows.length >= LANE_LIST_MAX_RECIPIENTS} onClick={() => setForm([...rows, blank()])}>Add recipient</NeonButton>
        </Tooltip>
        <Spacer />
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => { setForm(null); setTz(null); }}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save lane list">
          <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => void save({ recipients: rows, tz: zone })}>Save</NeonButton>
        </Tooltip>
      </Rowline>
      {state.history.length > 0 && (
        <Body>
          <Muted>Recent:</Muted>
          {state.history.slice(-8).reverse().map((h, i) => (
            <Muted key={`${h.at}-${i}`} style={h.kind === "failed" ? { color: colors.red } : undefined}>
              {when(h.at)} · @{h.user} · {h.kind === "sent" ? `list sent (${h.count})` : h.kind === "closed" ? `closed ${h.count}${h.detail ? `: ${h.detail}` : ""}` : h.kind === "failed" ? `send failed: ${h.detail}` : "nothing to list"}
            </Muted>
          ))}
        </Body>
      )}
    </Body>
  );
}
