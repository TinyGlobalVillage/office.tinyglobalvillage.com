// Workshop tuning — shared shapes (no node imports, so client components can use it). The numbers
// come from mono utils/scripts/build-pipeline/workshop-tune.mjs (README beside it): a weekly scan
// that SUGGESTS new limits and never applies them by itself. The server side is ./tune-state.ts.

export type TuneKnob = "cores" | "memoryGb" | "liveFloorGb";
export const TUNE_KNOBS: TuneKnob[] = ["cores", "memoryGb", "liveFloorGb"];
export const TUNE_NAMES = /^[A-Za-z0-9_.@, -]{0,200}$/;

export type TuneSuggestion = { knob: TuneKnob; from: number; to: number; why: string };
export type TunePending = { id: string; t: number; items: TuneSuggestion[]; status: "pending" | "approved" | "manual"; decidedAt?: number };
export type TuneLiveUnit = { unit: string; label: string; floorMb: number | null; needMb: number | null; peakMb: number | null };
export type TuneFigures = {
  from: number | null; to: number | null; hours: number; samples: number;
  workshop: { capHitPct: number; cpuWaitPct: number; memWaitPct: number; memStoodStillPct: number; slowdowns: number; kills: number; peakUsedGb: number };
  live: { cpuWaitPct: number; memWaitPct: number; peakNeedGb: number };
  boxLowestFreeGb: number | null;
};
export type TuneState = {
  config: { enabled: boolean; notify: string; liveFloorGb: number; liveCpuWeight: number; liveSlice: string };
  knobs: { cores: number; memoryGb: number; liveFloorGb: number; liveFloorAppliedGb: number | null; liveCpuWeight: number | null };
  bounds: Record<TuneKnob, [number, number]>;
  liveUnits: TuneLiveUnit[];
  box: { totalGb: number; cores: number; reserveGb: number };
  scan: { t: number; figures: TuneFigures; enough: boolean } | null;
  pending: TunePending | null;
  history: { t: number; knob: string; to: number }[];
  samples: number;
  firstSampleAt: number | null;
  nextScan: number | string | null;
};

export type TuneAction =
  | { action: "approve" | "manual" | "scan" }
  | { action: "set"; knob: TuneKnob; value: number }
  | { action: "notify"; value: string }
  | { action: "enabled"; value: boolean };

/** Validate a request body into an action, or say why not. Bounds are checked again by the script. */
export function parseTuneAction(body: unknown): TuneAction | string {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  if (o.action === "approve" || o.action === "manual" || o.action === "scan") return { action: o.action };
  if (o.action === "set") {
    if (!TUNE_KNOBS.includes(o.knob as TuneKnob)) return "Unknown setting.";
    const v = Number(o.value);
    if (!Number.isInteger(v)) return "Enter a whole number.";
    return { action: "set", knob: o.knob as TuneKnob, value: v };
  }
  if (o.action === "notify") return typeof o.value === "string" && TUNE_NAMES.test(o.value) ? { action: "notify", value: o.value.trim() } : "Names may hold letters, digits, dots, commas, @ and dashes.";
  if (o.action === "enabled") return typeof o.value === "boolean" ? { action: "enabled", value: o.value } : "Expected on or off.";
  return "Unknown action.";
}
