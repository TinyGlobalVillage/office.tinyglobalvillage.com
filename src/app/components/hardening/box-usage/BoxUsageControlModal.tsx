"use client";

// BoxUsageControlModal — the Box Usage Monitor's HCM.
//
// Answers one question the whole way down: HOW FULL IS THE BOX, and which
// resource gets there first? The headline is the worst-of the four resources
// averaged over 24h (see compute.ts for why worst-of and why an average), with
// the live reading and the per-resource breakdown underneath it.
//
// Reads /api/admin/host-metrics; writes tunables through .../config and forces
// a row through .../sample.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";
import DiskBreakdown from "./DiskBreakdown";
import type { Bucket, Resource, ThresholdStatus } from "@/lib/host-metrics/compute";
import type { HostMetricsConfig } from "@/lib/host-metrics/config";
import type { HealthReport } from "@/lib/host-metrics/health";
import type { StorageReading } from "@/lib/host-metrics/storage-policy";

type WindowKey = "24h" | "7d" | "30d";

type Live = {
  cpuPct: number;
  ramPct: number;
  diskPct: number;
  bwPct: number;
  worstPct: number;
  worst: Resource;
};

type Snapshot = {
  ready: boolean;
  reason?: string;
  host: string;
  hosts: string[];
  window: WindowKey;
  live: Live | null;
  latest: { ts: string; worstPct: number; worst: Resource } | null;
  averages: Record<WindowKey, number | null>;
  headlinePct?: number | null;
  status: ThresholdStatus | null;
  series: Bucket[];
  sampleCount?: number;
  sampler: {
    running: boolean;
    lastSkip: string | null;
    lastSampleAt: string | null;
    lastError: string | null;
    lastPruneAt: string | null;
    lastPruneDeleted: number | null;
    lastAlertAt: string | null;
    nextRunAt: string | null;
    host: string;
    lastHealthError?: string | null;
  };
  health?: HealthReport | null;
  alert: {
    level: "ok" | "warn" | "critical";
    streak: number;
    firedLevel: "ok" | "warn" | "critical" | null;
    firedAt: number | null;
  };
  config: HostMetricsConfig;
};

const WINDOW_KEYS: WindowKey[] = ["24h", "7d", "30d"];

const RESOURCE_LABEL: Record<Resource, string> = {
  cpu: "CPU",
  ram: "RAM",
  disk: "Disk",
  bandwidth: "Bandwidth",
};

/** Amber and red come from config, so a retuned box colours by its own bounds. */
function toneFor(pct: number | null, cfg: HostMetricsConfig): "ok" | "warn" | "critical" | "none" {
  if (pct === null) return "none";
  if (pct >= cfg.criticalPct) return "critical";
  if (pct >= cfg.warnPct) return "warn";
  return "ok";
}

const TONE_COLOR = {
  ok: colors.green,
  warn: colors.gold,
  critical: colors.red,
  none: "var(--t-textGhost)",
} as const;

function pct(n: number | null | undefined): string {
  return n === null || n === undefined ? "—" : `${n.toFixed(1)}%`;
}

function when(iso: string | null): string {
  if (!iso) return "never";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function BoxUsageControlModal({ onClose }: { onClose: () => void }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [windowKey, setWindowKey] = useState<WindowKey>("24h");
  const [host, setHost] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [headlineMode, setHeadlineMode] = useState<"24h" | "now">("24h");

  const load = useCallback(async () => {
    setError(null);
    try {
      const q = new URLSearchParams({ window: windowKey });
      if (host) q.set("host", host);
      const res = await fetch(`/api/admin/host-metrics?${q}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? `HTTP ${res.status}`);
        return;
      }
      setSnap(data as Snapshot);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [windowKey, host]);

  useEffect(() => {
    load();
  }, [load]);

  // A live gauge that never moves reads as broken. 30s is slow enough that the
  // extra /proc pass is free and fast enough that the number feels current.
  useEffect(() => {
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  const sampleNow = async () => {
    setBusy(true);
    try {
      await fetch("/api/admin/host-metrics/sample", { method: "POST", credentials: "same-origin" });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const saveConfig = async (patch: Partial<HostMetricsConfig>) => {
    setBusy(true);
    try {
      await fetch("/api/admin/host-metrics/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(patch),
      });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const cfg = snap?.config;

  const health = snap?.health ?? null;
  const average = snap?.headlinePct ?? null;
  const live = snap?.live?.worstPct ?? null;

  // Which number gets to be the big one. The average is the default because it
  // answers "do we need a bigger box"; "now" is what you want standing in front
  // of a box you just changed, and the other one is always beside it either way.
  const headline = headlineMode === "now" ? (live ?? average) : (average ?? live);
  const secondary = headlineMode === "now" ? average : live;
  const secondaryLabel = headlineMode === "now" ? "24h average" : "right now";
  const tone = cfg ? toneFor(headline, cfg) : "none";

  const sections: HCMSection[] = [
    {
      id: "capacity",
      title: "Capacity",
      qmbm:
        "The headline is WORST-OF the four resources, not an average of them — a box dies from whichever fills first, and blending would let a 96%-full disk hide behind three idle resources.\n\n" +
        "It reads the 24-hour rolling average, because 'should we upgrade?' is a question about sustained load; a backup job pinning the CPU for ninety seconds is not a reason to buy a box. The live column underneath is the instant reading.",
      body: (
        <Body>
          <Headline>
            <Big style={{ color: TONE_COLOR[tone] }}>{pct(headline)}</Big>
            <HeadlineMeta>
              <Pill $tone={tone}>
                {tone === "none"
                  ? "no data yet"
                  : tone === "critical"
                    ? "CRITICAL"
                    : tone === "warn"
                      ? "WARNING"
                      : "HEALTHY"}
              </Pill>
              <Muted>
                worst-of · {headlineMode === "now" ? "live reading" : "24h average"}
                {snap?.live ? ` · right now the ceiling is ${RESOURCE_LABEL[snap.live.worst]}` : ""}
              </Muted>
              <Rowline>
                <TBtn $active={headlineMode === "24h"} onClick={() => setHeadlineMode("24h")}>
                  24h
                </TBtn>
                <TBtn $active={headlineMode === "now"} onClick={() => setHeadlineMode("now")}>
                  now
                </TBtn>
              </Rowline>
            </HeadlineMeta>

            {/* Whichever number isn't the headline sits beside it. The average lags
                a change by design, which reads as broken right after a cleanup —
                so the other reading is never more than a glance away. */}
            {secondary !== null && (
              <LiveNow>
                <StatLabel>{secondaryLabel}</StatLabel>
                <LiveValue style={{ color: TONE_COLOR[cfg ? toneFor(secondary, cfg) : "none"] }}>
                  {pct(secondary)}
                </LiveValue>
              </LiveNow>
            )}
          </Headline>

          {headlineMode === "24h" &&
            live !== null &&
            average !== null &&
            Math.abs(average - live) >= 5 && (
              <Muted>
                The headline is the 24-hour average, so it still carries the hours before this
                changed — it falls as the window rolls forward, not the moment the box does. Switch
                to <strong>now</strong> for the instant reading.
              </Muted>
            )}

          <Bars>
            {(["cpu", "ram", "disk", "bandwidth"] as Resource[]).map((r) => {
              const v = snap?.live ? snap.live[`${r === "bandwidth" ? "bw" : r}Pct` as keyof Live] : null;
              const value = typeof v === "number" ? v : null;
              const t = cfg ? toneFor(value, cfg) : "none";
              return (
                <BarRow key={r}>
                  <BarLabel>{RESOURCE_LABEL[r]}</BarLabel>
                  <BarTrack>
                    <BarFill style={{ width: `${value ?? 0}%`, background: TONE_COLOR[t] }} />
                  </BarTrack>
                  <BarValue>{pct(value)}</BarValue>
                </BarRow>
              );
            })}
          </Bars>

          {snap && !snap.live && (
            <Muted>
              No live reading — /proc is unavailable, so this is not a Linux box (the numbers are
              RCS&apos;s, and a Mac reports nothing rather than inventing plausible ones).
            </Muted>
          )}
          {snap?.live && snap.live.cpuPct === 0 && snap.live.bwPct === 0 && (
            <Muted>
              CPU and bandwidth are deltas — they read 0% until two readings exist.
            </Muted>
          )}
        </Body>
      ),
    },
    {
      id: "health",
      title: "Box health",
      qmbm:
        "Capacity says how FULL the box is; this says whether anything is WRONG with it — a pm2 app in a restart loop, an error log growing by the megabyte, swap climbing, the disk near its floor in gigabytes, a kernel patch waiting on a reboot.\n\n" +
        "Restarts and error logs are RATES over the last hour, not lifetime counters: pm2 remembers every restart since the daemon came up (one app here has hundreds of thousands), and only the change since an hour ago says anything about tonight. The first reading after a start is a warm-up; rates appear once two readings ten minutes apart exist.\n\n" +
        "Each check alerts the way capacity does — on the edge, after two agreeing ticks, once, and again on recovery — into the same team alerts the Front Desk reads. The reboot pill is always shown; whether it also alerts is a switch, because a pending reboot can be a known, scheduled thing for weeks.",
      body: (
        <Body>
          <Rowline>
            <Pill $tone={health ? (health.level === "ok" ? "ok" : health.level) : "none"}>
              {!health ? "NO READING" : health.level === "ok" ? "HEALTHY" : health.level === "warn" ? "NEEDS ATTENTION" : "CRITICAL"}
            </Pill>
            <Muted>
              {health ? `checked ${when(new Date(health.at).toISOString())}` : cfg && !cfg.healthEnabled ? "health checks are off" : "waiting for the first tick"}
              {health?.reading.uptimeDays !== null && health?.reading.uptimeDays !== undefined ? ` · up ${health.reading.uptimeDays.toFixed(0)} days` : ""}
            </Muted>
          </Rowline>
          {snap?.sampler?.lastHealthError && <ErrText>last health error: {snap.sampler.lastHealthError}</ErrText>}

          {health && (
            <Findings>
              {health.findings.map((f) => (
                <Finding key={f.check}>
                  <Pill $tone={f.level}>{f.label}</Pill>
                  <Muted>
                    {f.detail}
                    {health.alerts[f.check]?.firedLevel
                      ? ` Alerting since ${when(health.alerts[f.check]?.firedAt ? new Date(health.alerts[f.check]!.firedAt as number).toISOString() : null)}.`
                      : ""}
                  </Muted>
                </Finding>
              ))}
            </Findings>
          )}

          {health?.reading.storage && (
            <StorageTables storage={health.reading.storage} wearWarn={cfg?.diskWearWarnPct ?? 80} tempWarn={cfg?.diskTempWarnC ?? 70} />
          )}

          {health && health.rates.length > 0 && (
            <AppTable>
              <thead>
                <tr>
                  <th>pm2 app</th>
                  <th>status</th>
                  <th>restarts</th>
                  <th>per hour</th>
                  <th>error log KB/h</th>
                </tr>
              </thead>
              <tbody>
                {[...health.rates]
                  .sort((a, b) => (b.restartsPerHour ?? -1) - (a.restartsPerHour ?? -1) || (b.errorKbPerHour ?? -1) - (a.errorKbPerHour ?? -1) || b.restarts - a.restarts)
                  .slice(0, 10)
                  .map((r) => {
                    const hotR = cfg && r.restartsPerHour !== null && r.restartsPerHour >= cfg.restartsPerHourWarn;
                    const hotE = cfg && r.errorKbPerHour !== null && r.errorKbPerHour >= cfg.errorLogKbPerHourWarn;
                    return (
                      <tr key={r.name}>
                        <td>{r.name}</td>
                        <td style={{ color: r.status === "online" ? colors.green : r.status === "stopped" ? "var(--t-textGhost)" : colors.red }}>{r.status}</td>
                        <td>{r.restarts.toLocaleString()}</td>
                        <td style={{ color: hotR ? colors.red : undefined }}>{r.restartsPerHour === null ? "—" : r.restartsPerHour.toFixed(1)}</td>
                        <td style={{ color: hotE ? colors.red : undefined }}>{r.errorKbPerHour === null ? "—" : r.errorKbPerHour.toFixed(0)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </AppTable>
          )}
          {health && health.rates.length === 0 && (
            <Muted>No pm2 apps visible from this process — on RCS that means pm2 jlist failed; on a Mac it is expected.</Muted>
          )}

          {cfg && (
            <>
              <Grid>
                <NumField label="Disk floor (GB free)" value={cfg.diskFreeWarnGb} min={1} max={1000} disabled={busy} onCommit={(v) => saveConfig({ diskFreeWarnGb: v })} />
                <NumField label="Swap warn at (%)" value={cfg.swapWarnPct} min={1} max={100} disabled={busy} onCommit={(v) => saveConfig({ swapWarnPct: v })} />
                <NumField label="Restarts per hour" value={cfg.restartsPerHourWarn} min={1} max={10_000} disabled={busy} onCommit={(v) => saveConfig({ restartsPerHourWarn: v })} />
                <NumField label="Error log KB per hour" value={cfg.errorLogKbPerHourWarn} min={1} max={1_000_000} disabled={busy} onCommit={(v) => saveConfig({ errorLogKbPerHourWarn: v })} />
                <NumField label="Disk wear warn at (%)" value={cfg.diskWearWarnPct} min={10} max={100} disabled={busy} onCommit={(v) => saveConfig({ diskWearWarnPct: v })} />
                <NumField label="Disk temp warn at (°C)" value={cfg.diskTempWarnC} min={40} max={85} disabled={busy} onCommit={(v) => saveConfig({ diskTempWarnC: v })} />
              </Grid>
              <Rowline>
                <TBtn $active={cfg.healthEnabled} disabled={busy} onClick={() => saveConfig({ healthEnabled: !cfg.healthEnabled })}>
                  Health checks {cfg.healthEnabled ? "on" : "off"}
                </TBtn>
                <TBtn $active={cfg.rebootAlerts} disabled={busy} onClick={() => saveConfig({ rebootAlerts: !cfg.rebootAlerts })}>
                  Reboot alerts {cfg.rebootAlerts ? "on" : "off"}
                </TBtn>
                <TBtn $active={cfg.buildSkewAlerts} disabled={busy} onClick={() => saveConfig({ buildSkewAlerts: !cfg.buildSkewAlerts })}>
                  Stale-build alerts {cfg.buildSkewAlerts ? "on" : "off"}
                </TBtn>
                <Muted>Alerts share the capacity switch in Thresholds &amp; retention.</Muted>
              </Rowline>
              <Rowline>
                <TBtn $active={cfg.emailCritical} disabled={busy} onClick={() => saveConfig({ emailCritical: !cfg.emailCritical })}>
                  Email critical {cfg.emailCritical ? "on" : "off"}
                </TBtn>
                <RecipientsField value={cfg.emailRecipients} disabled={busy} onCommit={(v) => saveConfig({ emailRecipients: v })} />
              </Rowline>
              <Muted>Every alert lands on the Front Desk. Critical ones (degraded RAID, failing disk, disk nearly full, swap maxed) and their all-clear are also emailed.</Muted>
            </>
          )}
        </Body>
      ),
    },
    {
      id: "disk",
      title: "Disk breakdown",
      qmbm:
        "Disk is the resource that actually fills on this box, and 'it's at 93%' is only half an answer — the other half is which directories, and whether any of them are safe to reclaim.\n\n" +
        "Each row is a directory measured with du. The gear opens what it is, what cleaning it up would cost you, and the knobs for how aggressive that cleanup is. Rows without a gear action are measured only: production checkouts, the archive, someone else's home directory.\n\n" +
        "Nothing deletes without a preview. Reclaim stays disabled until Preview has listed exactly what would go, then asks once more. A request never carries a path — it names a target from a hard-coded list, and every candidate is re-checked to be inside that target immediately before it is touched.\n\n" +
        "Scans are cached for 30 minutes and run niced and ioniced to the floor: a monitor that browns out the box it is monitoring has defeated itself.",
      // A reclaim changes the very thing the Capacity section reports, so it
      // takes a fresh sample immediately instead of leaving the gauge stale
      // until the next five-minute tick.
      body: <DiskBreakdown onReclaimed={sampleNow} />,
    },
    {
      id: "history",
      title: "History",
      qmbm:
        "Each bar is a bucket of samples, showing the bucket's mean with its peak marked above it. A mean alone would smooth a 100% spike into nothing, and the spike is usually the reason you opened this.\n\n" +
        "Empty buckets are drawn as gaps rather than zeros: a box that stopped reporting is not a box reporting 0%.",
      body: (
        <Body>
          <Rowline>
            {WINDOW_KEYS.map((w) => (
              <TBtn key={w} $active={windowKey === w} onClick={() => setWindowKey(w)}>
                {w}
              </TBtn>
            ))}
            <Spacer />
            {WINDOW_KEYS.map((w) => (
              <Stat key={w}>
                <StatLabel>{w} avg</StatLabel>
                <StatValue>{pct(snap?.averages?.[w] ?? null)}</StatValue>
              </Stat>
            ))}
          </Rowline>

          <Chart
            buckets={snap?.series ?? []}
            warnPct={cfg?.warnPct ?? 75}
            criticalPct={cfg?.criticalPct ?? 90}
          />

          <Muted>
            {snap?.ready
              ? `${snap.sampleCount ?? 0} samples stored for ${snap.host} · retention ${cfg?.retentionDays ?? "—"} days`
              : "Collection hasn't started — the host_metric_samples table doesn't exist yet."}
          </Muted>
        </Body>
      ),
    },
    {
      id: "collection",
      title: "Collection",
      qmbm:
        "The sampler runs inside the Office process rather than as a system cron, because CPU and bandwidth only exist as a difference between two readings — a one-shot cron script would start cold every time and report 0% CPU forever.\n\n" +
        "The table is applied by hand with psql (sql/host-metric-samples.sql); Office runs no migrations, and a monitor that silently CREATEs against the shared prod DB is a worse problem than the one it solves.",
      body: (
        <Body>
          <Rowline>
            <Pill $tone={snap?.sampler?.running ? "ok" : "critical"}>
              {snap?.sampler?.running ? "SAMPLER RUNNING" : "SAMPLER STOPPED"}
            </Pill>
            <Pill $tone={snap?.ready ? "ok" : "warn"}>
              {snap?.ready ? "TABLE PRESENT" : "TABLE MISSING"}
            </Pill>
            {cfg && !cfg.samplingEnabled && <Pill $tone="warn">SAMPLING DISABLED</Pill>}
          </Rowline>

          <Grid>
            <Cell>
              <StatLabel>Host</StatLabel>
              <StatValue>{snap?.host ?? "—"}</StatValue>
            </Cell>
            <Cell>
              <StatLabel>Last sample</StatLabel>
              <StatValue>{when(snap?.sampler?.lastSampleAt ?? null)}</StatValue>
            </Cell>
            <Cell>
              <StatLabel>Next tick</StatLabel>
              <StatValue>{when(snap?.sampler?.nextRunAt ?? null)}</StatValue>
            </Cell>
            <Cell>
              <StatLabel>Last prune</StatLabel>
              <StatValue>
                {when(snap?.sampler?.lastPruneAt ?? null)}
                {typeof snap?.sampler?.lastPruneDeleted === "number"
                  ? ` (${snap.sampler.lastPruneDeleted} rows)`
                  : ""}
              </StatValue>
            </Cell>
          </Grid>

          {snap?.sampler?.lastError && <ErrText>last error: {snap.sampler.lastError}</ErrText>}

          <Rowline>
            <TBtn $active={false} disabled={busy} onClick={sampleNow}>
              Sample now
            </TBtn>
            {(snap?.hosts?.length ?? 0) > 1 && (
              <Select value={host ?? snap?.host ?? ""} onChange={(e) => setHost(e.target.value)}>
                {snap?.hosts.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </Select>
            )}
          </Rowline>
        </Body>
      ),
    },
    {
      id: "tunables",
      title: "Thresholds & retention",
      qmbm:
        "Amber and red default to 75 / 90 but are per-box: a build server that lives at 85% CPU shouldn't be permanently amber.\n\n" +
        "Out-of-range values are pulled to the nearest allowed one rather than rejected, so a slip in a number field can't leave the box unmonitored. Cadence changes apply at the next tick, without a redeploy.\n\n" +
        "Alerts fire on EDGES, not states: crossing up sends one team alert, and nothing more until it either escalates or recovers. A box parked at 92% would otherwise page 288 times a day, and a muted monitor is worse than none.",
      body: cfg ? (
        <Body>
          <Grid>
            <NumField
              label="Warn at (%)"
              value={cfg.warnPct}
              min={1}
              max={99}
              disabled={busy}
              onCommit={(v) => saveConfig({ warnPct: v })}
            />
            <NumField
              label="Critical at (%)"
              value={cfg.criticalPct}
              min={1}
              max={100}
              disabled={busy}
              onCommit={(v) => saveConfig({ criticalPct: v })}
            />
            <NumField
              label="Sample every (min)"
              value={Math.round(cfg.sampleIntervalMs / 60_000)}
              min={1}
              max={60}
              disabled={busy}
              onCommit={(v) => saveConfig({ sampleIntervalMs: v * 60_000 })}
            />
            <NumField
              label="Keep for (days)"
              value={cfg.retentionDays}
              min={1}
              max={365}
              disabled={busy}
              onCommit={(v) => saveConfig({ retentionDays: v })}
            />
            <NumField
              label="NIC cap (Mbps)"
              value={cfg.nicCapMbps}
              min={1}
              max={100_000}
              disabled={busy}
              onCommit={(v) => saveConfig({ nicCapMbps: v })}
            />
          </Grid>

          <Rowline>
            <TBtn
              $active={cfg.samplingEnabled}
              disabled={busy}
              onClick={() => saveConfig({ samplingEnabled: !cfg.samplingEnabled })}
            >
              Sampling {cfg.samplingEnabled ? "on" : "off"}
            </TBtn>
            <TBtn
              $active={cfg.alertsEnabled}
              disabled={busy}
              onClick={() => saveConfig({ alertsEnabled: !cfg.alertsEnabled })}
            >
              Alerts {cfg.alertsEnabled ? "on" : "off"}
            </TBtn>
            <Muted>Last changed {when(cfg.lastUpdated)}</Muted>
          </Rowline>

          <Muted>
            {snap?.alert?.firedLevel
              ? `Currently alerting at ${snap.alert.firedLevel} — the next alert for this box is a further escalation or a recovery, not a repeat. Last sent ${when(snap.sampler?.lastAlertAt ?? null)}.`
              : `Armed. ${snap?.alert?.level ?? "ok"} for ${snap?.alert?.streak ?? 0} consecutive sample${snap?.alert?.streak === 1 ? "" : "s"} — a level must hold for 3 before anything is sent.`}
          </Muted>
        </Body>
      ) : (
        <Muted>Loading…</Muted>
      ),
    },
  ];

  return (
    <HardeningControlModal
      title="Box Usage"
      subtitle="how full is this box, and which resource gets there first"
      qmbm={
        error
          ? `Snapshot failed to load: ${error}`
          : "Capacity telemetry for the box Office runs on: CPU, RAM, disk and bandwidth, sampled on a cadence and kept as history so 'do we need another box' has an answer with a number in it."
      }
      sections={sections}
      auditLogView={<AuditLogTimeline endpoint="/api/admin/host-metrics/audit-log" />}
      onClose={onClose}
    />
  );
}

/**
 * The history chart. Deliberately hand-rolled SVG rather than a charting
 * dependency — it draws bars, two threshold rules and a peak tick, and every
 * library that does that also ships a layout engine we'd never use.
 */
function Chart({
  buckets,
  warnPct,
  criticalPct,
}: {
  buckets: Bucket[];
  warnPct: number;
  criticalPct: number;
}) {
  const H = 120;
  const W = 640;
  if (!buckets.length) return <ChartEmpty>No history yet.</ChartEmpty>;
  const bw = W / buckets.length;
  const y = (v: number) => H - (v / 100) * H;

  return (
    <ChartWrap>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H}>
        <line x1={0} x2={W} y1={y(warnPct)} y2={y(warnPct)} stroke={colors.gold} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />
        <line x1={0} x2={W} y1={y(criticalPct)} y2={y(criticalPct)} stroke={colors.red} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />
        {buckets.map((b, i) => {
          if (b.worstPct === null) return null;
          const color =
            b.worstPct >= criticalPct ? colors.red : b.worstPct >= warnPct ? colors.gold : colors.green;
          return (
            <g key={i}>
              <rect
                x={i * bw}
                y={y(b.worstPct)}
                width={Math.max(1, bw - 1)}
                height={H - y(b.worstPct)}
                fill={color}
                opacity={0.55}
              />
              {b.peakPct !== null && b.peakPct > b.worstPct && (
                <rect x={i * bw} y={y(b.peakPct)} width={Math.max(1, bw - 1)} height={1.5} fill={color} />
              )}
            </g>
          );
        })}
      </svg>
      <ChartAxis>
        <span>0%</span>
        <span>
          amber {warnPct}% · red {criticalPct}%
        </span>
        <span>100%</span>
      </ChartAxis>
    </ChartWrap>
  );
}

/**
 * A number input that only writes on blur/Enter. Saving per keystroke would
 * PATCH (and audit-log) once per digit typed.
 */
function NumField({
  label,
  value,
  min,
  max,
  disabled,
  onCommit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onCommit: (v: number) => void;
}) {
  // Re-sync on a saved change without an effect — React's "adjust state during
  // render" pattern, which is one render instead of two.
  const [draft, setDraft] = useState(String(value));
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setDraft(String(value));
  }

  const commit = () => {
    const n = Number(draft);
    if (!Number.isFinite(n) || n === value) {
      setDraft(String(value));
      return;
    }
    onCommit(n);
  };

  return (
    <Cell>
      <StatLabel>{label}</StatLabel>
      <Input
        type="number"
        min={min}
        max={max}
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </Cell>
  );
}

// ── styled ───────────────────────────────────────────────────────────────

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const Rowline = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-wrap: wrap;
`;

const Spacer = styled.div`
  flex: 1 1 auto;
`;

const Headline = styled.div`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  flex-wrap: wrap;
`;

const Big = styled.div`
  font-size: 2.5rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1;
`;

const HeadlineMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const LiveNow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding-left: 0.9rem;
  border-left: 1px solid var(--t-border);
`;

const LiveValue = styled.div`
  font-size: 1.15rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
`;

const Pill = styled.span<{ $tone: "ok" | "warn" | "critical" | "none" }>`
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  width: fit-content;
  color: ${(p) => TONE_COLOR[p.$tone]};
  border: 1px solid ${(p) => (p.$tone === "none" ? "var(--t-border)" : TONE_COLOR[p.$tone])};
  background: rgba(0, 0, 0, 0.2);
`;

const Muted = styled.div`
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;

const Findings = styled.div`
  display: flex; flex-direction: column; gap: 8px;
`;
const Finding = styled.div`
  display: grid; grid-template-columns: minmax(150px, max-content) 1fr; gap: 10px; align-items: start;
  @media (max-width: 640px) { grid-template-columns: 1fr; }
`;
const AppTable = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; }
  td:first-child { font-family: ui-monospace, monospace; font-size: 11.5px; }
`;
const ErrText = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
  font-family: var(--font-geist-mono), monospace;
`;

const Bars = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

const BarRow = styled.div`
  display: grid;
  grid-template-columns: 5.5rem 1fr 3.5rem;
  align-items: center;
  gap: 0.625rem;
`;

const BarLabel = styled.span`
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;

const BarTrack = styled.div`
  height: 0.5rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
`;

const BarFill = styled.div`
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
`;

const BarValue = styled.span`
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--t-textMuted);
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.625rem;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 4rem;
`;

const StatLabel = styled.span`
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;

const StatValue = styled.span`
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--t-text);
`;

const TBtn = styled.button<{ $active: boolean }>`
  padding: 0.35rem 0.75rem;
  font-size: 0.72rem;
  font-weight: 650;
  border-radius: 0.4rem;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    color: ${colors.gold};
    border-color: rgba(${rgb.gold}, 0.5);
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const Select = styled.select`
  font-size: 0.72rem;
  padding: 0.3rem 0.5rem;
  border-radius: 0.4rem;
  background: var(--t-inputBg);
  color: var(--t-text);
  border: 1px solid var(--t-border);
`;

const Input = styled.input`
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  padding: 0.3rem 0.5rem;
  border-radius: 0.4rem;
  background: var(--t-inputBg);
  color: var(--t-text);
  border: 1px solid var(--t-border);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.5);
  }
`;

const ChartWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
`;

const ChartAxis = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.625rem;
  color: var(--t-textFaint);
`;

const ChartEmpty = styled.div`
  font-size: 0.75rem;
  font-style: italic;
  color: var(--t-textFaint);
  text-align: center;
  padding: 1.5rem;
  border: 1px dashed var(--t-border);
  border-radius: 0.5rem;
`;

/** RAID arrays (/proc/mdstat) and per-disk SMART, under Box health. A box with neither says so. */
function StorageTables({ storage, wearWarn, tempWarn }: { storage: StorageReading; wearWarn: number; tempWarn: number }) {
  const raid = storage.raid ?? [];
  const smart = storage.smart;
  return (
    <>
      {raid.length > 0 ? (
        <AppTable>
          <thead>
            <tr><th>RAID array</th><th>level</th><th>state</th><th>members</th></tr>
          </thead>
          <tbody>
            {raid.map((a) => (
              <tr key={a.name}>
                <td>{a.name}</td>
                <td>{a.level}</td>
                <td style={{ color: a.state === "healthy" ? colors.green : a.state === "rebuilding" ? colors.gold : colors.red }}>
                  {a.state === "rebuilding" ? `rebuilding${a.progressPct === null ? "" : ` ${a.progressPct}%`}` : a.state}
                  {a.map ? ` [${a.map}]` : ""}
                  {a.sync === "check" && a.progressPct !== null ? ` · scrub ${a.progressPct}%` : ""}
                </td>
                <td>{a.members.map((m) => (a.failed.includes(m) ? `${m} (failed)` : m)).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </AppTable>
      ) : (
        <Muted>RAID: not applicable — no software RAID on this box (virtual disk or a single drive).</Muted>
      )}
      {smart ? (
        <>
          <AppTable>
            <thead>
              <tr><th>disk</th><th>SMART</th><th>wear</th><th>temp</th><th>media errors</th><th>warning</th></tr>
            </thead>
            <tbody>
              {smart.disks.map((d) => (
                <tr key={d.dev}>
                  <td>{d.dev.replace("/dev/", "")}{d.model ? <Muted as="span"> · {d.model}</Muted> : null}</td>
                  <td style={{ color: d.passed === false ? colors.red : d.passed ? colors.green : colors.gold }}>
                    {d.error ? "unreadable" : d.passed === false ? "FAILED" : d.passed ? "passed" : "—"}
                  </td>
                  <td style={{ color: d.percentUsed !== null && d.percentUsed >= wearWarn ? colors.gold : undefined }}>{d.percentUsed === null ? "—" : `${d.percentUsed}%`}</td>
                  <td style={{ color: d.tempC !== null && d.tempC >= tempWarn ? colors.gold : undefined }}>{d.tempC === null ? "—" : `${d.tempC} °C`}</td>
                  <td style={{ color: d.mediaErrors ? colors.red : undefined }}>{d.mediaErrors ?? "—"}</td>
                  <td style={{ color: d.criticalWarning ? colors.red : undefined }}>{d.criticalWarning ? `0x${d.criticalWarning.toString(16)}` : d.criticalWarning === 0 ? "none" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </AppTable>
          <Muted>SMART read {new Date(smart.at).toLocaleString()} by the root disk-health timer (every 15 min).</Muted>
        </>
      ) : (
        <Muted>Disk SMART: not applicable — no readings on this box (virtual disk, or the disk-health collector isn&apos;t installed).</Muted>
      )}
    </>
  );
}

/** Comma-separated email list; saves on blur/Enter. The server cleans and caps it. */
function RecipientsField({ value, disabled, onCommit }: { value: string[]; disabled?: boolean; onCommit: (v: string[]) => void }) {
  const joined = value.join(", ");
  const [draft, setDraft] = useState(joined);
  const [seen, setSeen] = useState(joined);
  if (seen !== joined) {
    setSeen(joined);
    setDraft(joined);
  }
  const commit = () => {
    const next = draft.split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
    if (next.join(", ") !== joined) onCommit(next);
  };
  return (
    <RecipientsInput
      aria-label="Alert email recipients"
      value={draft}
      disabled={disabled}
      placeholder="name@example.com, …"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); }}
    />
  );
}

const RecipientsInput = styled.input`
  flex: 1 1 16rem;
  min-width: 12rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.4rem;
  font-size: 0.78rem;
  background: var(--t-inputBg, transparent);
  color: var(--t-text);
  border: 1px solid var(--t-border);
`;
