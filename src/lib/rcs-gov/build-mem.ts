// Build memory — shared shapes + CLAMPS (no node imports, so client components can use it).
// The file is written by mono utils/scripts/build-pipeline/build-mem.mjs after every build
// (apps.*) and by Office (config). CLAMPS mirror build-mem.mjs — keep the two in step.
export type BuildMemConfig = {
  /** Limit = last clean build's peak + this %. */
  marginPct: number;
  /** Warn when a build's peak reaches this % of its limit. */
  warnPct: number;
  /** The limit never rises above this (the workshop slice minus room for everything else). */
  ceilingGb: number;
  /** A build that hits its own limit is rebuilt once on a clean cache. */
  cleanRetry: boolean;
  /** The 5am routine (mono nightly-maint.sh) runs at all. */
  nightly: boolean;
  /** The routine restarts the cmux server before the build. */
  nightlyCmux: boolean;
  /** Apps built from an empty cache each night (comma-separated). */
  nightlyApps: string;
  /** TIM usernames told "starting / done" (comma-separated). */
  nightlyNotify: string;
  /** TIM usernames told when it fails or the from-scratch build nears the ceiling. */
  nightlyAlert: string;
  /** Past this the cmux server is restarted at the next quiet moment, never mid-work (checked every 5 minutes). 0 = no cap. */
  cmuxCapGb: number;
  /** Still waiting for a quiet moment and past this: one TIM note to nightlyAlert, and it keeps waiting. Never under the cap. */
  cmuxCeilingGb: number;
  /** "Quiet" = no Claude session wrote anything for this many minutes (plus no moving tab, no build or deploy). */
  cmuxIdleMin: number;
  /** cmux cleanup (mono cmux-tidy.py, every 10 minutes): ended terminals, idle shells with no tab, empty workspaces. */
  cmuxTidy: boolean;
  /** A shell with no tab must sit still this many minutes before the cleanup closes it. */
  cmuxTidyIdleMin: number;
};
/** One cmux cleanup run (mono cmux-tidy.py). exited / shells / workspaces = how many of each it closed. */
export type BuildMemCmuxTidyRun = { at: string; exited: number; shells: number; workspaces: number; terminals?: number; tabs?: number; keptNoTab?: number; workspaces_total?: number; screens?: number; serverMb?: number };
export type BuildMemCmuxTidy = { last?: BuildMemCmuxTidyRun; totals?: { exited: number; shells: number; workspaces: number; runs: number; since?: string }; history?: BuildMemCmuxTidyRun[] };
/** A cmux restart that is waiting for a quiet moment (mono nightly-maint.sh). Absent when nothing waits. Times are epoch seconds. */
export type BuildMemCmuxWait = { reason?: "cap" | "5am"; why?: string; mb?: number; since?: number; checkedAt?: number; alertedAt?: number };
/** One automatic cmux restart at the memory cap (mono nightly-maint.sh cmux-cap). */
export type BuildMemCmuxCapRun = { at: string; capMb: number; reason?: "cap" | "5am"; ran?: boolean; ok?: boolean; note?: string; beforeMb?: number; afterMb?: number; runningBefore?: number; runningAfter?: number; downSec?: number };
export type BuildMemNightlyRun = {
  at: string;
  ok: boolean;
  cmux?: { ran: boolean; postponed?: boolean; ok?: boolean; note?: string; beforeMb?: number; afterMb?: number; runningBefore?: number; runningAfter?: number; downSec?: number };
  builds?: { client: string; ok: boolean; peakMb: number; capGb: number; pctOfCeiling: number }[];
};
/** stopped = the memory governor stopped it (not its own limit). wallMb = the workshop's slow-down line at that build. */
export type BuildMemRun = { t: string; peakMb: number; capGb: number; clean: boolean; killed: boolean; stopped?: boolean; wallMb?: number; mono: string };
export type BuildMemApp = {
  capGb?: number;
  lastPeakMb?: number;
  lastAt?: string;
  lastPct?: number;
  warn?: boolean;
  cleanPeakMb?: number;
  cleanAt?: string;
  kills?: number;
  lastKillAt?: string;
  /** Builds the memory governor stopped, and the workshop's slow-down line (MB) the percentages are measured against. */
  govStops?: number;
  lastGovStopAt?: string;
  wallMb?: number;
  history?: BuildMemRun[];
  /** One reading per from-scratch build (the growth line). */
  cleanTrend?: { t: string; peakMb: number }[];
  cleanPctOfCeiling?: number;
};
/** ceilingBoundGb: the most the ceiling may be — 1 GB under the workshop's hard wall (rcs-gov sliceMaxGB). Read-only, never stored. */
export type BuildMemState = { config: BuildMemConfig; apps: Record<string, BuildMemApp>; nightly?: BuildMemNightlyRun; cmuxCap?: { history: BuildMemCmuxCapRun[] }; cmuxWait?: BuildMemCmuxWait; cmuxTidy?: BuildMemCmuxTidy; ceilingBoundGb?: number };
export type BuildMemTextKey = "nightlyApps" | "nightlyNotify" | "nightlyAlert";
export type BuildMemBoolKey = "cleanRetry" | "nightly" | "nightlyCmux" | "cmuxTidy";
/** Usernames / app names: letters, digits, _ . @ - , space. Mirrors build-mem.mjs NAMES. */
export const BUILD_MEM_NAMES = /^[A-Za-z0-9_.@, -]{0,200}$/;
export type BuildMemNumericKey = "marginPct" | "warnPct" | "ceilingGb";

export const BUILD_MEM_DEFAULTS: BuildMemConfig = {
  marginPct: 30, warnPct: 80, ceilingGb: 23, cleanRetry: true,
  nightly: true, nightlyCmux: true, nightlyApps: "tinyglobalvillage.com", nightlyNotify: "marmar", nightlyAlert: "refusionist",
  cmuxCapGb: 16, cmuxCeilingGb: 20, cmuxIdleMin: 10,
  cmuxTidy: true, cmuxTidyIdleMin: 10,
};
/** Minutes. Mirrors build-mem.mjs CLAMPS.cmuxTidyIdleMin. */
export const CMUX_TIDY_IDLE_RANGE: [number, number] = [5, 240];
/** cmuxCapGb is 0 (no cap) or inside this range. Mirrors build-mem.mjs CLAMPS.cmuxCapGb. */
export const CMUX_CAP_RANGE: [number, number] = [2, 32];
/** Mirrors build-mem.mjs CLAMPS.cmuxCeilingGb. The ceiling is also never under the cap. */
export const CMUX_CEILING_RANGE: [number, number] = [4, 40];
/** Minutes. Mirrors build-mem.mjs CLAMPS.cmuxIdleMin. */
export const CMUX_IDLE_RANGE: [number, number] = [2, 120];
export const BUILD_MEM_CLAMPS: Record<BuildMemNumericKey, [number, number]> = {
  marginPct: [10, 100],
  warnPct: [50, 95],
  ceilingGb: [8, 28],
};
export const BUILD_MEM_TUNABLE = ["marginPct", "warnPct", "ceilingGb", "cleanRetry", "nightly", "nightlyCmux", "nightlyApps", "nightlyNotify", "nightlyAlert", "cmuxCapGb", "cmuxCeilingGb", "cmuxIdleMin", "cmuxTidy", "cmuxTidyIdleMin"] as const;

/** Coerce anything into a valid config; bad fields fall back to `base`. Same rules as build-mem.mjs. */
export function coerceBuildMem(raw: unknown, base: BuildMemConfig = BUILD_MEM_DEFAULTS): BuildMemConfig {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: BuildMemConfig = { ...base };
  for (const k of ["cleanRetry", "nightly", "nightlyCmux", "cmuxTidy"] as BuildMemBoolKey[]) if (typeof o[k] === "boolean") out[k] = o[k] as boolean;
  for (const k of ["nightlyApps", "nightlyNotify", "nightlyAlert"] as BuildMemTextKey[]) {
    const v = o[k];
    if (typeof v === "string" && BUILD_MEM_NAMES.test(v)) out[k] = v.trim();
  }
  for (const k of Object.keys(BUILD_MEM_CLAMPS) as BuildMemNumericKey[]) {
    const v = o[k];
    if (typeof v === "number" && Number.isFinite(v)) {
      const [lo, hi] = BUILD_MEM_CLAMPS[k];
      out[k] = Math.round(Math.min(hi, Math.max(lo, v)));
    }
  }
  if (typeof o.cmuxCapGb === "number" && Number.isFinite(o.cmuxCapGb)) {
    out.cmuxCapGb = o.cmuxCapGb === 0 ? 0 : Math.round(Math.min(CMUX_CAP_RANGE[1], Math.max(CMUX_CAP_RANGE[0], o.cmuxCapGb)));
  }
  if (typeof o.cmuxCeilingGb === "number" && Number.isFinite(o.cmuxCeilingGb)) {
    out.cmuxCeilingGb = Math.round(Math.min(CMUX_CEILING_RANGE[1], Math.max(CMUX_CEILING_RANGE[0], o.cmuxCeilingGb)));
  }
  if (out.cmuxCapGb && out.cmuxCeilingGb < out.cmuxCapGb) out.cmuxCeilingGb = out.cmuxCapGb; // the ceiling is never under the cap
  if (typeof o.cmuxIdleMin === "number" && Number.isFinite(o.cmuxIdleMin)) {
    out.cmuxIdleMin = Math.round(Math.min(CMUX_IDLE_RANGE[1], Math.max(CMUX_IDLE_RANGE[0], o.cmuxIdleMin)));
  }
  if (typeof o.cmuxTidyIdleMin === "number" && Number.isFinite(o.cmuxTidyIdleMin)) {
    out.cmuxTidyIdleMin = Math.round(Math.min(CMUX_TIDY_IDLE_RANGE[1], Math.max(CMUX_TIDY_IDLE_RANGE[0], o.cmuxTidyIdleMin)));
  }
  return out;
}

/** The limit the next build of an app will run under (mirror of build-mem.mjs capFor; floor = its current limit). */
export function nextCapGb(cfg: BuildMemConfig, app: BuildMemApp): number | null {
  const recent = Math.max(app.cleanPeakMb ?? 0, ...(app.history ?? []).slice(-20).filter((h) => !h.killed).map((h) => h.peakMb || 0));
  if (!recent) return app.capGb ?? null;
  const fromPeak = Math.ceil((recent * (1 + cfg.marginPct / 100)) / 1024);
  return Math.max(app.capGb ?? 0, Math.min(fromPeak, cfg.ceilingGb));
}
