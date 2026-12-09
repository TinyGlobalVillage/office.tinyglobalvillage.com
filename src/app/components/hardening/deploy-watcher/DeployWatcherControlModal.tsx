"use client";

// DeployWatcherControlModal — System Hardening surface for the deploy watcher
// (deploy-watcher, 2026-10-28). The watcher is a launchd agent on the Mac: when
// main moves for a target it builds on the Mac and STAGES the build on RCS
// (.next.incoming). Nothing goes live until someone presses Deploy on the
// Deploy page (or says "deploy"). This modal pauses it and tunes its timing.
// Reads/writes /api/hardening/deploy-watcher.

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";
import ConfirmModal from "../../frontdesk/ConfirmModal";
import { Body, Rowline, Grid, Field, Label, Num, Pill, Muted, Mono, ErrText, Toggle, TBtn, Save, OnAsk } from "./DeployWatcherControlModal.styles";

type Config = {
  enabled: boolean; pollSec: number; debounceSec: number; maxBuildsPerHour: number; smokeTimeoutSec: number; requestTtlMin: number;
  targets: string[]; follow: Record<string, string[]>; onRequestOnly: string[]; updatedBy?: string; updatedAt?: string;
};
type Health = { online: boolean; host: string | null; at: string | null; enabled: boolean | null; pollSec: number | null };
type Release = { client: string; follows: string | null; state: string | null; phase: string | null };

const NUMS: Array<{ k: keyof Config; label: string; min: number; max: number; help: string }> = [
  { k: "pollSec", label: "Poll every (s)", min: 10, max: 3600, help: "How often the watcher asks origin/main whether a target moved." },
  { k: "debounceSec", label: "Quiet period (s)", min: 0, max: 3600, help: "main must sit still this long before a build starts — three lanes pushing within a minute become one build." },
  { k: "maxBuildsPerHour", label: "Max builds / hour", min: 1, max: 30, help: "Per target. Past this the target goes 'blocked' until the hour rolls over." },
  { k: "smokeTimeoutSec", label: "Smoke timeout (s)", min: 10, max: 600, help: "After a promote, how long the site has to answer 200 before it is rolled back automatically." },
  { k: "requestTtlMin", label: "Deploy request expires (min)", min: 5, max: 240, help: "A \"deploy\" said while main is not staged yet waits on RCS this long. The watcher promotes it as soon as main is staged; past this it expires with a Front Desk + email alert." },
];

export default function DeployWatcherControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const [cfg, setCfg] = useState<Config | null>(null);
  const [draft, setDraft] = useState<Config | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const [releases, setReleases] = useState<Release[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [askPause, setAskPause] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/hardening/deploy-watcher");
      const d = await r.json();
      if (d?.ok) { setCfg(d.config); setDraft(d.config); setHealth(d.health); setReleases(d.releases ?? []); }
    } catch { /* */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (patch: Partial<Config>) => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch("/api/hardening/deploy-watcher", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setErr(d?.error ?? `HTTP ${r.status}`);
      await load();
    } finally { setBusy(false); }
  };

  const ago = (t?: string | null) => {
    if (!t) return "never";
    const s = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 1000));
    return s < 90 ? `${s}s ago` : s < 5400 ? `${Math.round(s / 60)}m ago` : `${Math.round(s / 3600)}h ago`;
  };
  const enabled = cfg?.enabled ?? true;
  const onRequest = cfg?.onRequestOnly ?? [];
  const setOnRequest = (client: string, on: boolean) =>
    save({ onRequestOnly: on ? [...new Set([...onRequest, client])] : onRequest.filter((c) => c !== client) });
  const dirty = !!cfg && !!draft && NUMS.some((n) => cfg[n.k] !== draft[n.k]);

  const sections: HCMSection[] = [
    {
      id: "watcher",
      title: "Watcher",
      qmbm: "A launchd agent on the Mac. When main moves for a target it waits out the quiet period, builds on the Mac and stages the build on RCS. It never promotes — Deploy on the Deploy page (or saying \"deploy\") does. Pausing it stops new builds; anything already staged stays deployable.",
      body: (
        <Body>
          <Rowline>
            <Pill $on={enabled}>{enabled ? "ENABLED — stages builds when main moves" : "PAUSED — no new builds"}</Pill>
            <Pill $on={!!health?.online}>{health?.online ? `Online · ${health.host ?? "mac"}` : "Offline"}</Pill>
            <Muted>Last poll {ago(health?.at)}</Muted>
          </Rowline>
          <Toggle>
            <TBtn $active={enabled} disabled={busy} onClick={() => save({ enabled: true })}>Enabled</TBtn>
            <TBtn $active={!enabled} disabled={busy} onClick={() => setAskPause(true)}>Paused</TBtn>
          </Toggle>
          {!health?.online && (
            <Muted>Offline usually means the Mac is asleep or the agent is not installed (deploy-watch-install.sh). Promote and rollback still work — they run here on RCS.</Muted>
          )}
          <Muted>Last changed by {cfg?.updatedBy ?? "—"}{cfg?.updatedAt ? ` · ${ago(cfg.updatedAt)}` : ""}.</Muted>
        </Body>
      ),
    },
    {
      id: "timing",
      title: "Timing",
      qmbm: "Poll, debounce, the hourly build cap and the post-promote smoke timeout. Picked up by the watcher on its next poll.",
      body: (
        <Body>
          <Grid>
            {NUMS.map((n) => (
              <Field key={n.k}>
                <Label>{n.label}</Label>
                <Num
                  type="number" min={n.min} max={n.max}
                  value={draft ? Number(draft[n.k]) : ""}
                  onChange={(e) => draft && setDraft({ ...draft, [n.k]: Number(e.target.value) })}
                />
                <Muted>{n.help}</Muted>
              </Field>
            ))}
          </Grid>
          <Rowline>
            <Save disabled={!dirty || busy} onClick={() => draft && save(Object.fromEntries(NUMS.map((n) => [n.k, draft[n.k]])))}>Save timing</Save>
            {dirty && <Muted>Unsaved changes</Muted>}
            {err && <ErrText>{err}</ErrText>}
          </Rowline>
        </Body>
      ),
    },
    {
      id: "targets",
      title: "Targets",
      qmbm: "The apps the watcher builds. A follower rebuilds whenever its target does and is deployed on its own tile. The demo has none since the one-build demo: it runs tgv.com's own build. \"Build only when a deploy asks\": the watcher stops building that app each time main moves and builds it, at the newest main, the moment a deploy is waiting on it. Use it for an app whose builds mostly never go live; a deploy of that app then waits for its build (about a minute or two) instead of finding one ready.",
      body: (
        <Body>
          {releases.map((r) => (
            <Rowline key={r.client}>
              <Mono>{r.follows ? "↳ " : ""}{r.client}</Mono>
              {r.follows && <Muted>follows {r.follows}</Muted>}
              <Pill $on={r.state !== "failed" && r.state !== "blocked"}>{r.state ?? "idle"}</Pill>
              {r.phase && <Muted>{r.phase}</Muted>}
              <OnAsk>
                <Lightswitch
                  on={onRequest.includes(r.client)} disabled={busy || !cfg}
                  ariaLabel={`Build ${r.client} only when a deploy asks`}
                  onChange={(on) => setOnRequest(r.client, on)}
                />
                <Muted>Build only when a deploy asks</Muted>
              </OnAsk>
            </Rowline>
          ))}
          {err && <ErrText>{err}</ErrText>}
          <Muted>Targets are edited in data/workshop/deploy-watch.json for now.</Muted>
        </Body>
      ),
    },
  ];

  return (
    <>
      <HardeningControlModal
        title="Deploy Watcher"
        subtitle="builds on the Mac when main moves · stages, never promotes"
        sections={sections}
        auditLogView={<AuditLogTimeline endpoint="/api/hardening/deploy-watcher/audit-log" kinds={["config", "promote", "rollback", "rebuild"]} />}
        onClose={onClose}
      />
      <ConfirmModal
        open={askPause}
        title="Pause the deploy watcher?"
        message="No new builds will be staged until you enable it again."
        detail="Anything already staged stays deployable, and rollback keeps working."
        confirmLabel="Pause"
        intent="danger"
        onConfirm={async () => { setAskPause(false); await save({ enabled: false }); }}
        onCancel={() => setAskPause(false)}
      />
    </>
  );
}
