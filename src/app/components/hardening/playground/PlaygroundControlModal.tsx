"use client";

// PlaygroundControlModal — Utils → System Hardening → Playground limits (Gio 2026-12-12).
// Beta members join through the "beta" invite group into Playground: they build everything, visible
// only to them and the people they invite, within these limits, until they publish. This is where an
// operator holds those limits, sees who is in Playground, and wakes or puts a Playground to sleep.
// Reads /api/hardening/playground; actions POST to the same route.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import Tooltip from "@/app/components/ui/Tooltip";
import { colors, rgb } from "@/app/theme";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";

type Settings = {
  enabled: boolean; storageMb: number; emailsPerDay: number; callMaxPeople: number; callMaxMinutes: number;
  idleDays: number; warnDays: number; updatedAt: string | null; updatedBy: string | null;
};
type Member = {
  id: string; email: string | null; name: string | null; since: string | null; lastActive: string | null;
  warnedAt: string | null; sleptAt: string | null; emailsToday: number; published: boolean;
};
type Summary = { ok: boolean; migrated: boolean; at: string; error?: string; settings?: Settings; members?: Member[] };
type Tone = "ok" | "info" | "warn" | "critical" | "none";
type Key = "storageMb" | "emailsPerDay" | "callMaxPeople" | "callMaxMinutes" | "idleDays" | "warnDays";

const FIELDS: { key: Key; label: string; min: number; max: number }[] = [
  { key: "storageMb", label: "Storage (MB)", min: 50, max: 102400 },
  { key: "emailsPerDay", label: "Emails a day", min: 0, max: 10000 },
  { key: "callMaxPeople", label: "Call: people", min: 2, max: 100 },
  { key: "callMaxMinutes", label: "Call: minutes", min: 5, max: 600 },
  { key: "idleDays", label: "Sleeps after (days)", min: 7, max: 730 },
  { key: "warnDays", label: "Warns (days before)", min: 1, max: 60 },
];
const when = (t?: string | null) => (t ? new Date(t).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "—");

export default function PlaygroundControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [acted, setActed] = useState(0);
  const [draft, setDraft] = useState<Record<Key, string>>({ storageMb: "", emailsPerDay: "", callMaxPeople: "", callMaxMinutes: "", idleDays: "", warnDays: "" });

  const adopt = useCallback((s: Settings) => {
    setDraft({
      storageMb: String(s.storageMb), emailsPerDay: String(s.emailsPerDay), callMaxPeople: String(s.callMaxPeople),
      callMaxMinutes: String(s.callMaxMinutes), idleDays: String(s.idleDays), warnDays: String(s.warnDays),
    });
  }, []);
  const refresh = useCallback(async (fill = false) => {
    try {
      const r = await fetch("/api/hardening/playground", { cache: "no-store" });
      const j = (await r.json()) as Summary;
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setData(j); setErr(null);
      if (fill && j.settings) adopt(j.settings);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }, [adopt]);
  useEffect(() => { void refresh(true); const t = setInterval(() => void refresh(), 30_000); return () => clearInterval(t); }, [refresh]);

  const post = useCallback(async (body: Record<string, unknown>, done: string) => {
    setBusy(true); setFlash(null);
    try {
      const r = await fetch("/api/hardening/playground", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setFlash(done);
    } catch (e) { setFlash(`Failed: ${e instanceof Error ? e.message : String(e)}`); }
    finally { setBusy(false); setActed((n) => n + 1); await refresh(true); }
  }, [refresh]);

  const s = data?.settings;
  const ready = !!(data?.migrated && s);
  const nums = Object.fromEntries(FIELDS.map((f) => [f.key, Number(draft[f.key])])) as Record<Key, number>;
  const dirty = !!s && FIELDS.some((f) => nums[f.key] !== s[f.key]);
  const valid = FIELDS.every((f) => Number.isInteger(nums[f.key]) && nums[f.key] >= f.min && nums[f.key] <= f.max) && nums.warnDays < nums.idleDays;
  const members = data?.members ?? [];
  const playing = members.filter((m) => !m.published);

  const sections: HCMSection[] = [
    {
      id: "limits",
      title: "Switch and limits",
      qmbm: "Playground is free use for beta members before they publish. On = the limits below apply to everyone in Playground. Off = nobody is limited (everyone builds freely; nothing is public either way until they publish). Changes reach the site within 30 seconds.",
      body: (
        <Body>
          {err && <ErrText>{err}</ErrText>}
          {flash && <Callout $tone={flash.startsWith("Failed") ? "critical" : "ok"}>{flash}</Callout>}
          {data && !ready ? (
            <Callout $tone="warn">The Playground tables are not in tgv_db yet — they arrive with the tinyglobalvillage.com deploy (migration 0431).</Callout>
          ) : !s ? <Muted>Loading…</Muted> : (
            <>
              <Rowline>
                <Tooltip label={s.enabled ? "Limits on" : "Limits off"}>
                  <Lightswitch on={s.enabled} disabled={busy} ariaLabel="Playground limits" onChange={(on) => void post({ op: "save", enabled: on }, on ? "Limits on." : "Limits off.")} />
                </Tooltip>
                <Pill $tone={s.enabled ? "ok" : "warn"}>{s.enabled ? "ON" : "OFF"}</Pill>
                <Muted>{s.enabled ? "Playground members build within the limits below." : "Nobody in Playground is limited."}</Muted>
              </Rowline>
              <Fields>
                {FIELDS.map((f) => (
                  <Field key={f.key}>
                    <Label htmlFor={`pg-${f.key}`}>{f.label}</Label>
                    <Num id={`pg-${f.key}`} inputMode="numeric" value={draft[f.key]} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />
                  </Field>
                ))}
                <Tooltip label="Save limits">
                  <NeonButton disabled={busy || !dirty || !valid} onClick={() => void post({ op: "save", ...nums }, "Limits saved.")}>Save</NeonButton>
                </Tooltip>
              </Fields>
              {dirty && !valid && <Muted>{FIELDS.map((f) => `${f.label} ${f.min}–${f.max}`).join(" · ")} · the warning comes before the sleep.</Muted>}
              <Muted>Payments always run in test mode in Playground. Last changed {when(s.updatedAt)}{s.updatedBy ? ` by ${s.updatedBy}` : ""}</Muted>
            </>
          )}
        </Body>
      ),
    },
    {
      id: "members",
      title: "Members in Playground",
      qmbm: "Everyone who joined through a Playground invite group. Last active is their latest sign-in or Playground use. A Playground left untouched sleeps (nothing deleted, not served) and wakes when its owner signs in; Wake and Sleep do it by hand. Published members have left Playground.",
      body: !ready ? <Muted>—</Muted> : !members.length ? <Muted>Nobody has joined Playground yet.</Muted> : (
        <Body>
          <Muted>{playing.length} playing · {members.length - playing.length} published</Muted>
          <Table>
            <thead><tr><th>Who</th><th>Joined</th><th>Last active</th><th>Emails today</th><th>State</th><th /></tr></thead>
            <tbody>
              {members.map((m) => {
                const state: { label: string; tone: Tone } = m.published
                  ? { label: "published", tone: "ok" }
                  : m.sleptAt ? { label: "asleep", tone: "none" }
                  : m.warnedAt ? { label: "warned", tone: "warn" }
                  : { label: "playing", tone: "info" };
                return (
                  <tr key={m.id}>
                    <td>{m.name ?? "—"}<br /><Mono>{m.email ?? ""}</Mono></td>
                    <td>{when(m.since)}</td>
                    <td>{when(m.lastActive)}</td>
                    <td>{m.emailsToday}{s ? ` / ${s.emailsPerDay}` : ""}</td>
                    <td><Pill $tone={state.tone}>{state.label}</Pill></td>
                    <td>
                      {!m.published && (m.sleptAt ? (
                        <Small disabled={busy} onClick={() => void post({ op: "wake", memberId: m.id }, "Woken.")}>Wake</Small>
                      ) : (
                        <Small disabled={busy} onClick={() => void post({ op: "sleep", memberId: m.id }, "Put to sleep.")}>Sleep</Small>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Body>
      ),
    },
  ];

  return (
    <HardeningControlModal
      title="Playground limits"
      subtitle="the switch · storage, email and call limits · sleep · who is playing"
      sections={sections}
      auditLogView={<AuditLogTimeline key={acted} endpoint="/api/hardening/playground/audit-log" kinds={["settings", "wake", "sleep"]} />}
      onClose={onClose}
    />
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
const Mono = styled.span`font-family: var(--font-geist-mono), monospace; font-size: 0.7rem; color: var(--t-textMuted);`;
const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
const Small = styled.button`
  padding: 0.2rem 0.6rem; font-size: 0.72rem; font-weight: 650; border-radius: 0.4rem; cursor: pointer;
  background: rgba(${rgb.cyan}, 0.08); color: ${colors.cyan}; border: 1px solid rgba(${rgb.cyan}, 0.35);
  &:disabled { opacity: 0.5; cursor: default; }
`;
const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; vertical-align: top; }
`;
