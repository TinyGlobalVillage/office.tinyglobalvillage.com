// Dev Server Pool — shared shapes + CLAMPS for rcs-gov (no node imports, so client components can use it).
// The server side (fs) is ./state.ts. CLAMPS mirror mono utils/scripts/build-pipeline/rcs-gov.py.
export type RcsGovConfig = {
  enabled: boolean;
  /** workingSet = memory.current − inactive_file; current = the raw cgroup figure. */
  metric: "workingSet" | "current";
  triggerGB: number;
  idleMin: number;
  cooldownSec: number;
  /** Legacy: lean-dev.sh no longer reads it (devSharePct replaced it 2026-12-03). */
  heapMB: number;
  /** A dev server may use this % of the slice soft cap (its restart line). */
  devSharePct: number;
  floorMB: number;
  sliceHighGB: number;
  sliceMaxGB: number;
  /** Workshop CPU cap in threads (0 = off). */
  cpuCapThreads: number;
  /** Alert when the whole box stays at or above this CPU % … */
  cpuAlertPct: number;
  /** … for this many minutes. */
  cpuAlertMin: number;
  /** Teglov (the assistant's model server) — threads with no build running / while one runs, and its memory caps. */
  teglovIdleThreads: number;
  teglovBuildThreads: number;
  teglovMemHighGB: number;
  teglovMemMaxGB: number;
  /** Test browser cap (Gio 2026-12-09): close any Playwright/Puppeteer browser open this long. Its own switch. */
  browserCap: boolean;
  browserCapMin: number;
  /** Limits that stop one job (Gio 2026-12-09; mono utils/scripts/build-pipeline/workshop-limits.README.md). */
  /** All the lanes' Claude sessions together (tgv-lanes.slice), hard. Comes out of the 36 GB budget. */
  lanesMaxGB: number;
  /** One lane's Claude session home, hard. Applies to sessions started after a change. */
  sessionMaxMB: number;
  /** Everything one lane runs (its work scope), hard. Applies when the lane's work scope is next created. */
  laneWorkMaxGB: number;
  /** One dev server, all its memory counted, hard. Applies to dev servers started after a change. */
  devMaxGB: number;
  /** Pressure watch: stop the largest heavy job when the workshop stands still. Its own switch. */
  pressureWatch: boolean;
  pressurePct: number;
  pressureSec: number;
  /** Lanes watch (2026-12-14). The alert is always on; this switch is the STOPPING: idle lanes' browser
   *  helpers first, then the longest-idle lane. Off until it has been tested. */
  lanesWatch: boolean;
  /** Lane sessions' own memory at this % of their limit → one alert (TIM, Mac, governor log). */
  lanesAlertPct: number;
  /** Lane sessions standing still this % of the time … */
  lanesStallPct: number;
  /** … for this many seconds → the watch acts (or, switched off, only tells). */
  lanesStallSec: number;
  /** A lane that worked more recently than this many minutes is never touched. */
  lanesIdleMin: number;
  /** Lanes watch also acts when the lane sessions re-read their own files from disk this many times a second (0 = not used). */
  lanesRereads: number;
  /** The cmux server holding this many GB → one alert (TIM, Mac, governor log). 0 = no alert. */
  cmuxAlertGB: number;
};
export type NumericKey = Exclude<keyof RcsGovConfig, "enabled" | "metric" | "browserCap" | "pressureWatch" | "lanesWatch">;

/** Lanes + workshop together never pass these (GB: slow-down line / hard). Mirrors rcs-gov.py.
 *  Gio 2026-12-08: "do not raise budget" (28/30). Gio 2026-12-17 raised it to 34/36 so a tgv.com build fits (22/24 GB beside the lanes' 10). */
export const BUDGET_HIGH_GB = 34;
export const BUDGET_MAX_GB = 36;

export type RcsGovLaneSession = { unit: string; lane: string; user: string | null; layout: "old" | "new"; mb: number };
export type RcsGovStop = { t: number; kind: "limit-stop" | "pressure-stop" | "lanes-stop"; what: string; lane: string | null; mb: number | null; reason: string };

export type RcsGovBrowser = {
  pid: number;
  name: string;
  user: string | null;
  lane: string | null;
  scope: string | null;
  ageMin: number;
  mb: number;
  closing?: boolean | null;
};

export type RcsGovServer = {
  unit: string;
  lane: string;
  port: number;
  pid: number;
  alive: boolean;
  mb: number;
  workingSetMb: number;
  anonMb: number;
  idleMin: number | null;
  canRestart: boolean;
  eligible: boolean;
};
export type RcsGovStatus = {
  t: number;
  error?: string;
  over?: boolean;
  lastActionAt?: number | null;
  slice?: {
    currentMb: number;
    workingSetMb: number;
    anonMb: number;
    highMb: number | null;
    maxMb: number | null;
    usedMb: number;
    triggerMb: number;
  } | null;
  servers?: RcsGovServer[];
  cpu?: { boxPct: number; capThreads: number; lentToTeglov?: number; highSince: number | null; alerted: boolean } | null;
  browsers?: {
    error?: string;
    enabled?: boolean;
    capMin?: number;
    running?: number;
    mb?: number;
    oldestMin?: number | null;
    lastSweepAt?: number;
    closed24h?: number;
    lastClosedAt?: number | null;
    list?: RcsGovBrowser[];
  } | null;
  lanes?: {
    installed: boolean;
    currentMb: number | null;
    maxMb: number | null;
    newLayout: number;
    oldLayout: number;
    movedThisTick?: number;
    sessions: RcsGovLaneSession[];
  } | null;
  limits?: {
    budgetHighGB: number;
    budgetMaxGB: number;
    appliedHighGB: number;
    appliedMaxGB: number;
    /** True while sessions on the old layout still live inside the workshop: it keeps the lanes' unused share. */
    transition: boolean;
    work: { unit: string; lane: string; mb: number; maxMb: number | null }[];
    stops24h: number;
    lastStops: RcsGovStop[];
  } | null;
  pressure?: { error?: string; enabled?: boolean; pct?: number; sec?: number; full10?: number | null; some10?: number | null; since?: number | null; lastStopAt?: number | null } | null;
  /** The cmux server's memory (rcs-gov reads it every tick). */
  cmux?: { error?: string; pid?: number | null; mb?: number | null; alertGb?: number; alerted?: boolean } | null;
  lanesWatch?: { error?: string; enabled?: boolean; alertPct?: number; stallPct?: number; stallSec?: number; idleMin?: number; rereadsAt?: number; rereads?: number | null; ownMb?: number | null; ownPct?: number | null; highSince?: number | null; full10?: number | null; since?: number | null; lastActAt?: number | null } | null;
  record?: { everySec: number; lastAt: number | null } | null;
  teglov?: { running: boolean; busy?: boolean; threads?: number | null; capThreads?: number; build?: boolean; memMb?: number; memHighGB?: number } | null;
};
export type RcsGovLogLine = {
  t: number;
  kind: string;
  what: string;
  lane: string | null;
  pid: number | null;
  mb: number | null;
  reason: string;
  port?: number;
  ok?: boolean;
};

/** The protect window — never configurable below this (the daemon enforces it too). */
export const PROTECT_MIN = 10;

export const DEFAULTS: RcsGovConfig = {
  enabled: false,
  metric: "workingSet",
  triggerGB: 32,
  idleMin: 10,
  cooldownSec: 90,
  heapMB: 12288,
  devSharePct: 50,
  floorMB: 1536,
  sliceHighGB: 36,
  sliceMaxGB: 40,
  cpuCapThreads: 10,
  cpuAlertPct: 80,
  cpuAlertMin: 5,
  teglovIdleThreads: 8,
  teglovBuildThreads: 3,
  teglovMemHighGB: 27,
  teglovMemMaxGB: 31,
  browserCap: true,
  browserCapMin: 60,
  lanesMaxGB: 6,
  sessionMaxMB: 2048,
  laneWorkMaxGB: 12,
  devMaxGB: 8,
  pressureWatch: true,
  pressurePct: 20,
  pressureSec: 30,
  lanesWatch: false,
  lanesAlertPct: 80,
  lanesStallPct: 10,
  lanesStallSec: 30,
  lanesIdleMin: 10,
  lanesRereads: 1000,
  cmuxAlertGB: 4,
};

// CLAMPS — mirror rcs-gov.py's CLAMPS (box: 62 GB, prod floor 24 GB). Keep the two in step.
export const CLAMPS: Record<NumericKey, [number, number]> = {
  triggerGB: [8, 46],
  idleMin: [PROTECT_MIN, 240],
  cooldownSec: [30, 600],
  heapMB: [2048, 16384],
  devSharePct: [10, 90],
  floorMB: [0, 4096],
  sliceHighGB: [16, 46],
  sliceMaxGB: [18, 48],
  cpuCapThreads: [0, 15],
  cpuAlertPct: [50, 100],
  cpuAlertMin: [1, 60],
  teglovIdleThreads: [1, 12],
  teglovBuildThreads: [1, 8],
  teglovMemHighGB: [8, 32],
  teglovMemMaxGB: [10, 34],
  browserCapMin: [10, 720],
  lanesMaxGB: [2, 10],
  sessionMaxMB: [1024, 6144],
  laneWorkMaxGB: [2, 24],
  devMaxGB: [4, 16],
  pressurePct: [5, 90],
  pressureSec: [15, 300],
  lanesAlertPct: [50, 95],
  lanesStallPct: [5, 90],
  lanesStallSec: [15, 300],
  lanesIdleMin: [5, 240],
  lanesRereads: [0, 50000],
  cmuxAlertGB: [0, 32],
};
export const TUNABLE = ["enabled", "metric", "browserCap", "pressureWatch", "lanesWatch", ...(Object.keys(CLAMPS) as NumericKey[])] as const;

/** Coerce anything into a valid config; bad fields fall back to `base`. Same rules as the daemon. */
export function coerce(raw: unknown, base: RcsGovConfig = DEFAULTS): RcsGovConfig {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: RcsGovConfig = { ...base };
  if (typeof o.enabled === "boolean") out.enabled = o.enabled;
  if (typeof o.browserCap === "boolean") out.browserCap = o.browserCap;
  if (typeof o.pressureWatch === "boolean") out.pressureWatch = o.pressureWatch;
  if (typeof o.lanesWatch === "boolean") out.lanesWatch = o.lanesWatch;
  if (o.metric === "workingSet" || o.metric === "current") out.metric = o.metric;
  for (const k of Object.keys(CLAMPS) as NumericKey[]) {
    const v = o[k];
    if (typeof v === "number" && Number.isFinite(v)) {
      const [lo, hi] = CLAMPS[k];
      out[k] = Math.trunc(Math.min(hi, Math.max(lo, v)));
    }
  }
  if (out.teglovMemMaxGB < out.teglovMemHighGB + 2) out.teglovMemMaxGB = Math.min(CLAMPS.teglovMemMaxGB[1], out.teglovMemHighGB + 2);
  if (out.teglovBuildThreads > out.teglovIdleThreads) out.teglovBuildThreads = out.teglovIdleThreads;
  // The budget: the workshop's wall is what is left of the budget after the lanes' share; its slow-down line sits 2 GB under.
  const wall = BUDGET_MAX_GB - out.lanesMaxGB;
  out.sliceHighGB = Math.min(out.sliceHighGB, wall - 2);
  out.sliceMaxGB = Math.min(Math.max(out.sliceMaxGB, out.sliceHighGB + 2), wall);
  out.laneWorkMaxGB = Math.min(out.laneWorkMaxGB, out.sliceMaxGB);
  out.devMaxGB = Math.min(out.devMaxGB, out.sliceMaxGB);
  if (out.triggerGB > out.sliceHighGB - 2) out.triggerGB = Math.max(CLAMPS.triggerGB[0], out.sliceHighGB - 2);
  return out;
}
