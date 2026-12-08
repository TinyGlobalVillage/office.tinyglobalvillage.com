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
};
export type BuildMemRun = { t: string; peakMb: number; capGb: number; clean: boolean; killed: boolean; mono: string };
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
  history?: BuildMemRun[];
};
export type BuildMemState = { config: BuildMemConfig; apps: Record<string, BuildMemApp> };
export type BuildMemNumericKey = "marginPct" | "warnPct" | "ceilingGb";

export const BUILD_MEM_DEFAULTS: BuildMemConfig = { marginPct: 30, warnPct: 80, ceilingGb: 26, cleanRetry: true };
export const BUILD_MEM_CLAMPS: Record<BuildMemNumericKey, [number, number]> = {
  marginPct: [10, 100],
  warnPct: [50, 95],
  ceilingGb: [8, 28],
};
export const BUILD_MEM_TUNABLE = ["marginPct", "warnPct", "ceilingGb", "cleanRetry"] as const;

/** Coerce anything into a valid config; bad fields fall back to `base`. Same rules as build-mem.mjs. */
export function coerceBuildMem(raw: unknown, base: BuildMemConfig = BUILD_MEM_DEFAULTS): BuildMemConfig {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: BuildMemConfig = { ...base };
  if (typeof o.cleanRetry === "boolean") out.cleanRetry = o.cleanRetry;
  for (const k of Object.keys(BUILD_MEM_CLAMPS) as BuildMemNumericKey[]) {
    const v = o[k];
    if (typeof v === "number" && Number.isFinite(v)) {
      const [lo, hi] = BUILD_MEM_CLAMPS[k];
      out[k] = Math.round(Math.min(hi, Math.max(lo, v)));
    }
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
