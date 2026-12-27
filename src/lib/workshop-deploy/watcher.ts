import { staffNoticeRecipients } from "../email/staffNotice";
// The deploy watcher's config (deploy-watch.json, sanitized: values reach a shell) and its health.
import * as fs from "node:fs";
import { DEPLOY_DIR, ROOT, SITE_RE, readStatusFile } from "./shared";

const WATCH_CFG = `${ROOT}/data/workshop/deploy-watch.json`;
export const WATCHER_HB = `${DEPLOY_DIR}/_watcher.json`;

export type WatcherConfig = {
  enabled: boolean;
  pollSec: number;
  debounceSec: number;
  maxBuildsPerHour: number;
  smokeTimeoutSec: number;
  /** A queued "deploy" (deploy-request.sh) expires after this many minutes, with an alert. */
  requestTtlMin: number;
  targets: string[];
  follow: Record<string, string[]>;
  /** Targets the watcher builds only when a deploy asks, never because main moved (deploy-watch.README §Rules). */
  onRequestOnly: string[];
  /** The self-closing "go direct" route (direct-route-rcs.sh reads this block). */
  directRoute: DirectRouteConfig;
  /** Pipeline alerts (pipeline-alerts.ts, Office's sampler tick). */
  alerts: PipelineAlertConfig;
  updatedBy?: string;
  updatedAt?: string;
};
export type DirectRouteConfig = {
  /** Close this long after opening, whatever else is going on (enforced on RCS by cron). */
  hardCapMin: number;
  /** Close once the builds that used it are done. */
  closeWhenIdle: boolean;
  /** Close when the Mac's public IP moves (the rule would open to a stranger). */
  closeOnIpChange: boolean;
  idleGraceSec: number;
  /** Opened but never used → close after this long. */
  unusedMin: number;
  /** No heartbeat from the Mac for this long → close (enforced on RCS). */
  silentMin: number;
};
export type PipelineAlertConfig = {
  enabled: boolean;
  frontDesk: boolean;
  email: boolean;
  recipients: string[];
  /** A deploy blocked this long raises an alert (Gio 2026-11-01: 10). */
  blockedMin: number;
  /** Repeat while it still holds. */
  reminderMin: number;
  /** The watcher's heartbeat this stale raises an alert. */
  offlineMin: number;
  /** Tell the team when the mesh is policed and the direct route is closed. */
  linkAlerts: boolean;
};
export type WatcherHealth = { online: boolean; host: string | null; at: string | null; enabled: boolean | null; pollSec: number | null };

export const WATCHER_DEFAULTS: WatcherConfig = {
  enabled: true, pollSec: 30, debounceSec: 60, maxBuildsPerHour: 20, smokeTimeoutSec: 60, requestTtlMin: 30,
  targets: ["tinyglobalvillage.com", "office.tinyglobalvillage.com"],
  // No followers since the one-build demo (2026-11-21): the demo runs tgv.com's build as a deploy-map rider.
  // Rollback for one release: { "tinyglobalvillage.com": ["demo-hq"] } (demo-parity-deploy.README.md).
  follow: {},
  onRequestOnly: [],
  directRoute: { hardCapMin: 120, closeWhenIdle: true, closeOnIpChange: true, idleGraceSec: 60, unusedMin: 15, silentMin: 15 },
  alerts: {
    enabled: true, frontDesk: true, email: true, recipients: staffNoticeRecipients(),
    blockedMin: 10, reminderMin: 60, offlineMin: 10, linkAlerts: true,
  },
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clamp = (v: unknown, d: number, lo: number, hi: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n) : d;
};

/** Sanitize a watcher config (values reach a shell on the Mac). */
export function sanitizeWatcherConfig(c: Partial<WatcherConfig> | null | undefined): WatcherConfig {
  const d = WATCHER_DEFAULTS;
  const targets = Array.isArray(c?.targets) ? [...new Set(c!.targets.filter((t) => typeof t === "string" && SITE_RE.test(t)))] : d.targets;
  const follow: Record<string, string[]> = {};
  const src = c?.follow && typeof c.follow === "object" ? c.follow : d.follow;
  for (const t of targets) {
    const f = Array.isArray(src[t]) ? src[t].filter((x) => typeof x === "string" && SITE_RE.test(x) && x !== t && !targets.includes(x)) : [];
    if (f.length) follow[t] = [...new Set(f)];
  }
  return {
    enabled: c?.enabled !== false,
    pollSec: clamp(c?.pollSec, d.pollSec, 10, 3600),
    debounceSec: clamp(c?.debounceSec, d.debounceSec, 0, 3600),
    maxBuildsPerHour: clamp(c?.maxBuildsPerHour, d.maxBuildsPerHour, 1, 30),
    smokeTimeoutSec: clamp(c?.smokeTimeoutSec, d.smokeTimeoutSec, 10, 600),
    requestTtlMin: clamp(c?.requestTtlMin, d.requestTtlMin, 5, 240),
    targets,
    follow,
    onRequestOnly: Array.isArray(c?.onRequestOnly)
      ? [...new Set(c!.onRequestOnly.filter((t) => typeof t === "string" && SITE_RE.test(t) && (targets.includes(t) || Object.values(follow).some((f) => f.includes(t)))))]
      : [...d.onRequestOnly],
    directRoute: sanitizeDirectRoute(c?.directRoute),
    alerts: sanitizeAlerts(c?.alerts),
    updatedBy: c?.updatedBy,
    updatedAt: c?.updatedAt,
  };
}

function sanitizeDirectRoute(c: Partial<DirectRouteConfig> | null | undefined): DirectRouteConfig {
  const d = WATCHER_DEFAULTS.directRoute;
  return {
    hardCapMin: clamp(c?.hardCapMin, d.hardCapMin, 10, 240),
    closeWhenIdle: c?.closeWhenIdle !== false,
    closeOnIpChange: c?.closeOnIpChange !== false,
    idleGraceSec: clamp(c?.idleGraceSec, d.idleGraceSec, 0, 1800),
    unusedMin: clamp(c?.unusedMin, d.unusedMin, 2, 120),
    silentMin: clamp(c?.silentMin, d.silentMin, 3, 120),
  };
}

function sanitizeAlerts(c: Partial<PipelineAlertConfig> | null | undefined): PipelineAlertConfig {
  const d = WATCHER_DEFAULTS.alerts;
  const recipients = Array.isArray(c?.recipients)
    ? [...new Set(c!.recipients.filter((r): r is string => typeof r === "string").map((r) => r.trim().toLowerCase()).filter((r) => EMAIL_RE.test(r)))].slice(0, 20)
    : [...d.recipients];
  return {
    enabled: c?.enabled !== false,
    frontDesk: c?.frontDesk !== false,
    email: c?.email !== false,
    recipients,
    blockedMin: clamp(c?.blockedMin, d.blockedMin, 1, 240),
    reminderMin: clamp(c?.reminderMin, d.reminderMin, 10, 1440),
    offlineMin: clamp(c?.offlineMin, d.offlineMin, 3, 240),
    linkAlerts: c?.linkAlerts !== false,
  };
}

export function readWatcherConfig(): WatcherConfig {
  try { return sanitizeWatcherConfig(JSON.parse(fs.readFileSync(WATCH_CFG, "utf8"))); }
  catch { return sanitizeWatcherConfig(WATCHER_DEFAULTS); }
}

export function writeWatcherConfig(cfg: WatcherConfig): void {
  fs.mkdirSync(`${ROOT}/data/workshop`, { recursive: true });
  const tmp = `${WATCH_CFG}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2) + "\n");
  fs.renameSync(tmp, WATCH_CFG);
}

/** The watcher is online when its heartbeat (or a client status write) is fresh. */
export function readWatcherHealth(): WatcherHealth {
  let hb: { host?: string; at?: string; enabled?: boolean; pollSec?: number } = {};
  try { hb = JSON.parse(fs.readFileSync(WATCHER_HB, "utf8")); } catch { /* none yet */ }
  let at = hb.at ?? null;
  let host = hb.host ?? null;
  // A per-client status write carries watcher.lastPollAt too — take the freshest.
  for (const c of readWatcherConfig().targets) {
    const w = (readStatusFile(c).watcher ?? {}) as { lastPollAt?: string; host?: string };
    if (w.lastPollAt && (!at || w.lastPollAt > at)) { at = w.lastPollAt; host = w.host ?? host; }
  }
  const poll = typeof hb.pollSec === "number" ? hb.pollSec : readWatcherConfig().pollSec;
  const online = !!at && Date.now() - Date.parse(at) < Math.max(180, poll * 3 + 120) * 1000;
  return { online, host, at, enabled: typeof hb.enabled === "boolean" ? hb.enabled : null, pollSec: poll };
}
