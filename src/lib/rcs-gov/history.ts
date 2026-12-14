// Memory record — the shapes Office and the Dev Server Pool panel share (no node imports: the panel
// imports this file too). rcs-gov (mono utils/scripts/build-pipeline/rcs-gov.py, class Record) writes one
// line a minute to history.jsonl for the two memory groups: the lanes' Claude sessions and the workshop.
// Gio 2026-12-14, after a tab freeze nobody could trace: "build the record step first".

export type HistoryGroup = "lanes" | "work";
export type HistoryRange = "6h" | "24h" | "7d" | "14d";

export const HISTORY_RANGES: Record<HistoryRange, { label: string; sec: number }> = {
  "6h": { label: "6 hours", sec: 6 * 3600 },
  "24h": { label: "24 hours", sec: 24 * 3600 },
  "7d": { label: "7 days", sec: 7 * 86400 },
  "14d": { label: "14 days", sec: 14 * 86400 },
};
export const HISTORY_GROUPS: Record<HistoryGroup, string> = { lanes: "Lane sessions", work: "Workshop" };
/** Spare room a limit should keep above the highest use seen (capacity rule: peak + 25%). */
export const HEADROOM = 1.25;

/** One line of history.jsonl, per group. Counters are how much they moved in that minute. */
export type HistoryRawGroup = {
  peakMb: number; anonMb: number; fileMb: number; swapMb: number; maxMb: number | null;
  waitMs: number | null; stallMs: number | null; majflt: number | null; refault: number | null;
  wall: number | null; kills: number | null; swapFail: number | null;
  sessions?: number; topMb?: number | null; top?: string | null;
};
export type HistoryRawLine = { t: number; lanes?: HistoryRawGroup; work?: HistoryRawGroup; box?: { availMb: number | null; load: number | null } };

/** One point on the chart: a bucket of one or more minutes. */
export type HistoryPoint = {
  t: number;
  peakMb: number;       // highest total in the bucket (programs + file cache)
  anonMb: number;       // highest "programs' own memory" in the bucket
  maxMb: number | null; // the group's wall at that time
  stallPct: number;     // share of the bucket the group's programs stood fully still
  rereads: number;      // re-reads from disk per second (major faults)
  sessions: number | null;
};

export type HistorySummary = {
  lines: number;
  firstAt: number | null;
  lastAt: number | null;
  peakMb: number | null;
  peakAt: number | null;
  wallMb: number | null;          // the wall now
  roomMb: number | null;          // peak × HEADROOM: what the wall would need to keep spare room
  stallSec: number;               // total time stood still in the range
  worstStallPct: number;          // the worst single minute
  worstStallAt: number | null;
  wallTouches: number;
  kills: number;
  sessionsMax: number | null;
  topLane: string | null;         // the largest session at the peak
  topMb: number | null;
};

export type HistoryReply = { group: HistoryGroup; range: HistoryRange; recording: boolean; points: HistoryPoint[]; summary: HistorySummary };

export const isHistoryRange = (v: unknown): v is HistoryRange => typeof v === "string" && v in HISTORY_RANGES;
export const isHistoryGroup = (v: unknown): v is HistoryGroup => v === "lanes" || v === "work";

/** Turn raw lines (oldest first) into at most ~`target` chart points plus the range's summary. */
export function summarize(lines: HistoryRawLine[], group: HistoryGroup, rangeSec: number, target = 240): { points: HistoryPoint[]; summary: HistorySummary } {
  const step = Math.max(60, Math.ceil(rangeSec / target / 60) * 60);
  const points: HistoryPoint[] = [];
  const s: HistorySummary = { lines: 0, firstAt: null, lastAt: null, peakMb: null, peakAt: null, wallMb: null, roomMb: null, stallSec: 0, worstStallPct: 0, worstStallAt: null, wallTouches: 0, kills: 0, sessionsMax: null, topLane: null, topMb: null };
  let cur: (HistoryPoint & { stallMs: number; faults: number; spanSec: number }) | null = null;
  let prevT: number | null = null;
  const close = () => {
    if (!cur) return;
    const span = Math.max(60, cur.spanSec);
    points.push({ t: cur.t, peakMb: cur.peakMb, anonMb: cur.anonMb, maxMb: cur.maxMb, stallPct: Math.min(100, (cur.stallMs / 1000 / span) * 100), rereads: cur.faults / span, sessions: cur.sessions });
    cur = null;
  };
  for (const l of lines) {
    const g = l[group];
    if (!g || typeof l.t !== "number") continue;
    const dt = prevT == null ? 60 : Math.min(600, Math.max(1, l.t - prevT)); // a gap (daemon restart) never stretches one line
    prevT = l.t;
    s.lines++;
    s.firstAt ??= l.t;
    s.lastAt = l.t;
    s.wallMb = g.maxMb ?? s.wallMb;
    if (s.peakMb == null || g.peakMb > s.peakMb) { s.peakMb = g.peakMb; s.peakAt = l.t; s.topLane = g.top ?? null; s.topMb = g.topMb ?? null; }
    const stallMs = g.stallMs ?? 0;
    s.stallSec += stallMs / 1000;
    const pct = Math.min(100, (stallMs / 1000 / dt) * 100);
    if (pct > s.worstStallPct) { s.worstStallPct = pct; s.worstStallAt = l.t; }
    s.wallTouches += g.wall ?? 0;
    s.kills += g.kills ?? 0;
    if (typeof g.sessions === "number") s.sessionsMax = Math.max(s.sessionsMax ?? 0, g.sessions);
    const bucket = Math.floor(l.t / step) * step;
    if (cur && cur.t !== bucket) close();
    cur ??= { t: bucket, peakMb: 0, anonMb: 0, maxMb: null, stallPct: 0, rereads: 0, sessions: null, stallMs: 0, faults: 0, spanSec: 0 };
    cur.peakMb = Math.max(cur.peakMb, g.peakMb);
    cur.anonMb = Math.max(cur.anonMb, g.anonMb);
    cur.maxMb = g.maxMb ?? cur.maxMb;
    cur.stallMs += stallMs;
    cur.faults += g.majflt ?? 0;
    cur.spanSec += dt;
    if (typeof g.sessions === "number") cur.sessions = Math.max(cur.sessions ?? 0, g.sessions);
  }
  close();
  s.roomMb = s.peakMb == null ? null : Math.ceil(s.peakMb * HEADROOM);
  return { points, summary: s };
}
