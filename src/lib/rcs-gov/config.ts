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
};
export type NumericKey = Exclude<keyof RcsGovConfig, "enabled" | "metric" | "browserCap">;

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
};
export const TUNABLE = ["enabled", "metric", "browserCap", ...(Object.keys(CLAMPS) as NumericKey[])] as const;

/** Coerce anything into a valid config; bad fields fall back to `base`. Same rules as the daemon. */
export function coerce(raw: unknown, base: RcsGovConfig = DEFAULTS): RcsGovConfig {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: RcsGovConfig = { ...base };
  if (typeof o.enabled === "boolean") out.enabled = o.enabled;
  if (typeof o.browserCap === "boolean") out.browserCap = o.browserCap;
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
  if (out.sliceMaxGB < out.sliceHighGB + 2) out.sliceMaxGB = Math.min(CLAMPS.sliceMaxGB[1], out.sliceHighGB + 2);
  if (out.triggerGB > out.sliceHighGB - 2) out.triggerGB = Math.max(CLAMPS.triggerGB[0], out.sliceHighGB - 2);
  return out;
}
