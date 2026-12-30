"use client";

// FaxControlModal — Utils → System Hardening → Fax limits (Gio 2026-12-30).
// Staff send faxes from Front Desk → Fax. Every page costs TGV money, so an operator holds the switch
// and the caps here, and sees today's use and the latest faxes. Reads and posts /api/hardening/fax.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import Tooltip from "@/app/components/ui/Tooltip";
import { colors, rgb } from "@/app/theme";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";

type Settings = { enabled: boolean; pagesPerDay: number; maxPagesPerFax: number; updatedAt: string | null; updatedBy: string | null };
type Recent = { id: string; at: string; by: string; to: string; pages: number; status: string; reason: string | null };
type Summary = {
  ok: boolean; migrated: boolean; at: string; error?: string; settings?: Settings; usedToday?: number; ready?: boolean; why?: string | null;
  pagePriceUsd?: number | null; recent?: Recent[];
};
type Tone = "ok" | "info" | "warn" | "critical";
type Key = "pagesPerDay" | "maxPagesPerFax";
const FIELDS: { key: Key; label: string; min: number; max: number }[] = [
  { key: "pagesPerDay", label: "Pages a day", min: 0, max: 5000 },
  { key: "maxPagesPerFax", label: "Pages in one fax", min: 1, max: 350 },
];
const when = (t?: string | null) => (t ? new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—");

export default function FaxControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [acted, setActed] = useState(0);
  const [draft, setDraft] = useState<Record<Key, string>>({ pagesPerDay: "", maxPagesPerFax: "" });

  const refresh = useCallback(async (fill = false) => {
    try {
      const r = await fetch("/api/hardening/fax", { cache: "no-store" });
      const j = (await r.json()) as Summary;
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setData(j); setErr(null);
      if (fill && j.settings) setDraft({ pagesPerDay: String(j.settings.pagesPerDay), maxPagesPerFax: String(j.settings.maxPagesPerFax) });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }, []);
  useEffect(() => { void refresh(true); const t = setInterval(() => void refresh(), 30_000); return () => clearInterval(t); }, [refresh]);

  const post = useCallback(async (body: Record<string, unknown>, done: string) => {
    setBusy(true); setFlash(null);
    try {
      const r = await fetch("/api/hardening/fax", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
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
  const valid = FIELDS.every((f) => Number.isInteger(nums[f.key]) && nums[f.key] >= f.min && nums[f.key] <= f.max);
  const used = data?.usedToday ?? 0;
  const price = data?.pagePriceUsd ?? null;

  const sections: HCMSection[] = [
    {
      id: "limits",
      title: "Switch and limits",
      qmbm: "Staff send faxes from Front Desk → Fax. Each page is billed to TGV by the phone carrier, plus the line time of the call. Off = nobody can send. Pages a day is the most pages all staff together can send in one day (Pacific time); a fax that failed before any page went out does not count. Pages in one fax is the most a single fax may have, cover page included. A change applies to the next fax.",
      body: (
        <Body>
          {err && <ErrText>{err}</ErrText>}
          {flash && <Callout $tone={flash.startsWith("Failed") ? "critical" : "ok"}>{flash}</Callout>}
          {data && !ready ? (
            <Callout $tone="warn">The fax tables are not in tgv_db yet. They arrive with the tinyglobalvillage.com deploy (migration 0564).</Callout>
          ) : !s ? <Muted>Loading…</Muted> : (
            <>
              {data?.ready === false && <Callout $tone="warn">{data.why ?? "Fax is not ready on this server."}</Callout>}
              <Rowline>
                <Tooltip label={s.enabled ? "Fax sending on" : "Fax sending off"}>
                  <Lightswitch on={s.enabled} disabled={busy} ariaLabel="Fax sending" onChange={(on) => void post({ enabled: on }, on ? "Fax sending on." : "Fax sending off.")} />
                </Tooltip>
                <Pill $tone={s.enabled ? "ok" : "warn"}>{s.enabled ? "ON" : "OFF"}</Pill>
                <Muted>{s.enabled ? "Staff can send faxes within the limits below." : "Nobody can send a fax."}</Muted>
              </Rowline>
              <Rowline>
                <Pill $tone={used >= s.pagesPerDay ? "critical" : "info"}>{used} of {s.pagesPerDay} pages today</Pill>
                {price != null && <Muted>Listed price {(price * 100).toFixed(1)}¢ a page plus line time: a full day is at most about ${(s.pagesPerDay * price).toFixed(2)} in pages.</Muted>}
              </Rowline>
              <Fields>
                {FIELDS.map((f) => (
                  <Field key={f.key}>
                    <Label htmlFor={`fax-${f.key}`}>{f.label}</Label>
                    <Num id={`fax-${f.key}`} inputMode="numeric" value={draft[f.key]} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />
                  </Field>
                ))}
                <Tooltip label="Save limits">
                  <NeonButton disabled={busy || !dirty || !valid} onClick={() => void post(nums, "Limits saved.")}>Save</NeonButton>
                </Tooltip>
              </Fields>
              {dirty && !valid && <Muted>{FIELDS.map((f) => `${f.label} ${f.min}–${f.max}`).join(" · ")}</Muted>}
              <Muted>Last changed {when(s.updatedAt)}{s.updatedBy ? ` by ${s.updatedBy}` : ""}</Muted>
            </>
          )}
        </Body>
      ),
    },
    {
      id: "recent",
      title: "Latest faxes",
      qmbm: "The last 20 faxes staff sent: when, who sent it, the number it went to, its pages, and whether it was delivered. The document itself is not kept: the private copy is deleted as soon as the fax is delivered or fails.",
      body: !ready ? <Muted>—</Muted> : !(data?.recent ?? []).length ? <Muted>No faxes sent yet.</Muted> : (
        <Table>
          <thead><tr><th>When</th><th>By</th><th>To</th><th>Pages</th><th>Result</th></tr></thead>
          <tbody>
            {(data?.recent ?? []).map((f) => (
              <tr key={f.id}>
                <td>{when(f.at)}</td><td>{f.by}</td><td><Mono>{f.to}</Mono></td><td>{f.pages}</td>
                <td><Pill $tone={f.status === "delivered" ? "ok" : f.status === "failed" ? "critical" : "info"}>{f.status}</Pill>{f.reason ? <Mono> {f.reason}</Mono> : null}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ),
    },
  ];

  return (
    <HardeningControlModal
      title="Fax limits"
      subtitle="the switch · pages a day · pages in one fax · latest faxes"
      sections={sections}
      auditLogView={<AuditLogTimeline key={acted} endpoint="/api/hardening/fax/audit-log" kinds={["settings"]} />}
      onClose={onClose}
    />
  );
}

const TONE: Record<Tone, string> = { ok: colors.green, info: colors.cyan, warn: colors.gold, critical: colors.red };
const TONE_RGB: Record<Tone, string> = { ok: rgb.green, info: rgb.cyan, warn: rgb.gold, critical: rgb.red };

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
  color: ${(p) => TONE[p.$tone]}; background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.14); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.4);
`;
const Callout = styled.div<{ $tone: Tone }>`
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.78rem; color: ${(p) => TONE[p.$tone]};
  background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.1); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.35);
`;
const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
const Mono = styled.span`font-family: var(--font-geist-mono), monospace; font-size: 0.7rem; color: var(--t-textMuted);`;
const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; vertical-align: top; }
`;
