"use client";

// FashionMotionControlModal — Utils → System Hardening → Moving drape GPU (Gio's Moving Drape plan,
// 2026-12-07). The Fashion Editor's moving drape rents a GPU by the hour; this is where an operator
// holds the money: the switch, the daily cap, the per-GPU time limit, how many GPUs at once, what was
// spent, the last sessions and requests, and one button that stops every GPU now.
// Reads /api/hardening/fashion-motion; actions POST to the same route.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import Tooltip from "@/app/components/ui/Tooltip";
import { colors, rgb } from "@/app/theme";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";
import ConfirmModal from "../../frontdesk/ConfirmModal";

type Settings = {
  enabled: boolean; dailyCapCents: number; rateCentsPerHour: number; sessionTimeoutMin: number; maxSessions: number;
  subscriptionEnabled: boolean; monthlyAllowanceSeconds: number; updatedAt: string | null; updatedBy: string | null;
};
type Session = { id: string; state: string; note: string | null; startedAt: string | null; endedAt: string | null; seconds: number; costCents: number };
type Job = { id: string; who: string | null; name: string; status: string; gpuSeconds: number; error: string | null; createdAt: string | null };
type Summary = {
  ok: boolean; migrated: boolean; at: string; ovhReady: boolean; error?: string;
  settings?: Settings; spentTodayCents?: number; spentMonthCents?: number; live?: number; sessions?: Session[]; jobs?: Job[];
};
type Tone = "ok" | "info" | "warn" | "critical" | "none";

const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const when = (t?: string | null) => (t ? new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const mins = (s: number) => (s < 60 ? `${s}s` : `${(s / 60).toFixed(1)} min`);
const SESSION_TONE: Record<string, Tone> = { starting: "info", ready: "info", busy: "warn", ended: "none", failed: "critical" };
const JOB_TONE: Record<string, Tone> = { queued: "info", preparing: "info", running: "warn", done: "ok", failed: "critical", cancelled: "none" };

export default function FashionMotionControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [askStop, setAskStop] = useState(false);
  const [acted, setActed] = useState(0); // bumps after every action so the timeline reads again
  const [cap, setCap] = useState("");
  const [timeout, setTimeoutMin] = useState("");
  const [gpus, setGpus] = useState("");

  const adopt = useCallback((s: Settings) => {
    setCap((s.dailyCapCents / 100).toFixed(2)); setTimeoutMin(String(s.sessionTimeoutMin)); setGpus(String(s.maxSessions));
  }, []);
  const refresh = useCallback(async (fill = false) => {
    try {
      const r = await fetch("/api/hardening/fashion-motion", { cache: "no-store" });
      const j = (await r.json()) as Summary;
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setData(j); setErr(null);
      if (fill && j.settings) adopt(j.settings);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }, [adopt]);
  useEffect(() => { void refresh(true); const t = setInterval(() => void refresh(), 15_000); return () => clearInterval(t); }, [refresh]);

  const post = useCallback(async (body: Record<string, unknown>, done: string) => {
    setBusy(true); setFlash(null);
    try {
      const r = await fetch("/api/hardening/fashion-motion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; stopped?: number };
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setFlash(body.op === "stop" ? `Switched off. ${j.stopped ?? 0} GPU(s) stopped.` : done);
    } catch (e) { setFlash(`Failed: ${e instanceof Error ? e.message : String(e)}`); }
    finally { setBusy(false); setActed((n) => n + 1); await refresh(true); }
  }, [refresh]);

  const s = data?.settings;
  const ready = !!(data?.migrated && s);
  const capCents = Math.round(Number(cap) * 100);
  const limitsDirty = !!s && (capCents !== s.dailyCapCents || Number(timeout) !== s.sessionTimeoutMin || Number(gpus) !== s.maxSessions);
  const limitsValid = Number.isInteger(capCents) && capCents >= 0 && capCents <= 100000
    && Number.isInteger(Number(timeout)) && Number(timeout) >= 5 && Number(timeout) <= 120
    && Number.isInteger(Number(gpus)) && Number(gpus) >= 1 && Number(gpus) <= 4;
  const spent = data?.spentTodayCents ?? 0;
  const capTone: Tone = !s ? "none" : spent >= s.dailyCapCents ? "critical" : spent >= s.dailyCapCents * 0.8 ? "warn" : "ok";
  const notYet = <Callout $tone="warn">The moving drape tables are not in tgv_db yet — they arrive with the Fashion Editor deploy (migration 0353).</Callout>;

  const sections: HCMSection[] = [
    {
      id: "limits",
      title: "Switch and limits",
      qmbm: "Moving drape rents a GPU by the hour. Off = no new GPU starts and the editor says so. The daily cap is the most that may be spent in one day; once reached, nothing new starts until tomorrow. The time limit ends any one GPU after that many minutes. GPUs at once is how many may run together (1 to 4).",
      body: (
        <Body>
          {err && <ErrText>{err}</ErrText>}
          {flash && <Callout $tone={flash.startsWith("Failed") ? "critical" : "ok"}>{flash}</Callout>}
          {data && !ready ? notYet : !s ? <Muted>Loading…</Muted> : (
            <>
              <Rowline>
                <Tooltip label={s.enabled ? "Moving drape on" : "Moving drape off"}>
                  <Lightswitch on={s.enabled} disabled={busy} ariaLabel="Moving drape GPU" onChange={(on) => void post({ op: "save", enabled: on }, on ? "Switched on." : "Switched off.")} />
                </Tooltip>
                <Pill $tone={s.enabled ? "ok" : "critical"}>{s.enabled ? "ON" : "OFF"}</Pill>
                <Muted>{s.enabled ? "The editor may rent a GPU, inside the limits below." : "No GPU can start."}</Muted>
              </Rowline>
              <Fields>
                <Field><Label htmlFor="fmd-cap">Daily cap ($)</Label><Num id="fmd-cap" inputMode="decimal" value={cap} onChange={(e) => setCap(e.target.value)} /></Field>
                <Field><Label htmlFor="fmd-timeout">Time limit per GPU (min)</Label><Num id="fmd-timeout" inputMode="numeric" value={timeout} onChange={(e) => setTimeoutMin(e.target.value)} /></Field>
                <Field><Label htmlFor="fmd-gpus">GPUs at once</Label><Num id="fmd-gpus" inputMode="numeric" value={gpus} onChange={(e) => setGpus(e.target.value)} /></Field>
                <Tooltip label="Save limits">
                  <NeonButton disabled={busy || !limitsDirty || !limitsValid} onClick={() => void post({ op: "save", dailyCapCents: capCents, sessionTimeoutMin: Number(timeout), maxSessions: Number(gpus) }, "Limits saved.")}>Save</NeonButton>
                </Tooltip>
              </Fields>
              {limitsDirty && !limitsValid && <Muted>Cap $0 to $1,000 · time limit 5 to 120 minutes · 1 to 4 GPUs.</Muted>}
              <Muted>GPU rate {usd(s.rateCentsPerHour)}/hour · last changed {when(s.updatedAt)}{s.updatedBy ? ` by ${s.updatedBy}` : ""}</Muted>
            </>
          )}
        </Body>
      ),
    },
    {
      id: "spend",
      title: "Spend",
      qmbm: "What the rented GPUs cost: today against the daily cap, this month, and the last 20 GPU sessions. A session is one GPU from switch-on to switch-off; money is counted per session.",
      body: !ready || !s ? <Muted>—</Muted> : (
        <Body>
          <Grid>
            <Cell><StatLabel>Today</StatLabel><Rowline><Stat>{usd(spent)}</Stat><Pill $tone={capTone}>of {usd(s.dailyCapCents)} cap</Pill></Rowline></Cell>
            <Cell><StatLabel>This month</StatLabel><Stat>{usd(data?.spentMonthCents ?? 0)}</Stat></Cell>
            <Cell><StatLabel>Running now</StatLabel><Rowline><Stat>{data?.live ?? 0}</Stat><Muted>of {s.maxSessions} allowed</Muted></Rowline></Cell>
          </Grid>
          {!data?.sessions?.length ? <Muted>No GPU has been rented yet.</Muted> : (
            <Table>
              <thead><tr><th>When</th><th>State</th><th>Time</th><th>Cost</th><th>Note</th></tr></thead>
              <tbody>
                {data.sessions.map((x) => (
                  <tr key={x.id}>
                    <td>{when(x.startedAt)}</td>
                    <td><Pill $tone={SESSION_TONE[x.state] ?? "none"}>{x.state}</Pill></td>
                    <td>{mins(x.seconds)}</td>
                    <td>{usd(x.costCents)}</td>
                    <td><Muted>{x.note ?? ""}</Muted></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Body>
      ),
    },
    {
      id: "stop",
      title: "Stop GPUs now",
      qmbm: "The emergency brake. It switches moving drape off, ends every running GPU at the provider straight away, and closes those sessions. Any drape still running is marked failed. Switch it back on above when you are ready.",
      body: !ready ? <Muted>—</Muted> : (
        <Body>
          <Rowline>
            <Danger disabled={busy} onClick={() => setAskStop(true)}>Stop GPUs now</Danger>
            <Pill $tone={(data?.live ?? 0) > 0 ? "warn" : "none"}>{data?.live ?? 0} running</Pill>
          </Rowline>
          {!data?.ovhReady && <Callout $tone="warn">The GPU provider keys are not set here, so a running GPU cannot be ended from this page.</Callout>}
        </Body>
      ),
    },
    {
      id: "jobs",
      title: "Drape requests",
      qmbm: "The last 20 requests to drape a garment on a moving figure: who asked, where it got to, how many GPU seconds it used and, when it failed, why.",
      body: !ready ? <Muted>—</Muted> : !data?.jobs?.length ? <Muted>No requests yet.</Muted> : (
        <Table>
          <thead><tr><th>When</th><th>Who</th><th>What</th><th>Status</th><th>GPU time</th><th>Error</th></tr></thead>
          <tbody>
            {data.jobs.map((j) => (
              <tr key={j.id}>
                <td>{when(j.createdAt)}</td>
                <td><Mono>{j.who ?? "—"}</Mono></td>
                <td>{j.name}</td>
                <td><Pill $tone={JOB_TONE[j.status] ?? "none"}>{j.status}</Pill></td>
                <td>{mins(j.gpuSeconds)}</td>
                <td><Muted>{j.error ?? ""}</Muted></td>
              </tr>
            ))}
          </tbody>
        </Table>
      ),
    },
    {
      id: "subscription",
      title: "Subscription",
      qmbm: "A paid plan that would let members who are not superadmins use moving drape, each with a monthly allowance of GPU time. It is not sold yet, so the switch stays off.",
      body: !ready || !s ? <Muted>—</Muted> : (
        <Body>
          <Rowline>
            <Tooltip label="Not sold yet">
              <Lightswitch on={s.subscriptionEnabled} disabled ariaLabel="Moving drape subscription" onChange={() => {}} />
            </Tooltip>
            <Pill $tone="none">{s.subscriptionEnabled ? "ON" : "OFF"}</Pill>
            <Muted>Not sold yet. Monthly allowance when it is: {mins(s.monthlyAllowanceSeconds)} of GPU time per member.</Muted>
          </Rowline>
        </Body>
      ),
    },
  ];

  return (
    <>
      <HardeningControlModal
        title="Moving drape GPU"
        subtitle="the switch · daily cap · spend · stop every GPU · drape requests"
        sections={sections}
        auditLogView={<AuditLogTimeline key={acted} endpoint="/api/hardening/fashion-motion/audit-log" kinds={["settings", "stop"]} />}
        onClose={onClose}
      />
      <ConfirmModal
        open={askStop}
        title="Stop every GPU now?"
        message={`Moving drape is switched off and ${data?.live ?? 0} running GPU(s) end straight away.`}
        detail="A drape that is still running is marked failed. You can switch moving drape back on afterwards."
        confirmLabel="Stop GPUs"
        intent="danger"
        onConfirm={async () => { setAskStop(false); await post({ op: "stop" }, ""); }}
        onCancel={() => setAskStop(false)}
      />
    </>
  );
}

const TONE: Record<Tone, string> = { ok: colors.green, info: colors.cyan, warn: colors.gold, critical: colors.red, none: "var(--t-textFaint)" };
const TONE_RGB: Record<Tone, string> = { ok: rgb.green, info: rgb.cyan, warn: rgb.gold, critical: rgb.red, none: rgb.cyan };

const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
const Fields = styled.div`display: flex; align-items: flex-end; gap: 0.875rem; flex-wrap: wrap;`;
const Field = styled.div`display: flex; flex-direction: column; gap: 0.25rem;`;
const Label = styled.label`font-size: 0.7rem; font-weight: 650; color: var(--t-textMuted);`;
const Num = styled.input`
  width: 7rem; padding: 0.35rem 0.5rem; border-radius: 0.4rem; font-size: 0.8rem; font-variant-numeric: tabular-nums;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border);
  &:focus-visible { outline: none; border-color: ${colors.gold}; }
`;
const Pill = styled.span<{ $tone: Tone }>`
  display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.04em;
  color: ${(p) => TONE[p.$tone]}; background: rgba(${(p) => TONE_RGB[p.$tone]}, ${(p) => (p.$tone === "none" ? 0.06 : 0.14)}); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, ${(p) => (p.$tone === "none" ? 0.15 : 0.4)});
`;
const Callout = styled.div<{ $tone: Tone }>`
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.78rem; color: ${(p) => TONE[p.$tone]};
  background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.1); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.35);
`;
const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
const Mono = styled.span`font-family: var(--font-geist-mono), monospace; font-size: 0.72rem; color: var(--t-text);`;
const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 0.625rem;`;
const Cell = styled.div`display: flex; flex-direction: column; gap: 0.3rem;`;
const StatLabel = styled.span`font-size: 0.625rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
const Stat = styled.span`font-size: 1.25rem; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--t-text);`;
const Danger = styled.button`
  padding: 0.45rem 0.9rem; font-size: 0.78rem; font-weight: 700; border-radius: 0.45rem; cursor: pointer;
  background: rgba(${rgb.red}, 0.12); color: ${colors.red}; border: 1px solid rgba(${rgb.red}, 0.5);
  &:hover:not(:disabled) { background: rgba(${rgb.red}, 0.2); }
  &:disabled { opacity: 0.5; cursor: default; }
`;
const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; vertical-align: top; }
`;
