// Call record — the shapes Office and the Dev Server Pool panel share (no node imports). rcs-gov (mono
// utils/scripts/build-pipeline/rcs-gov.py, class Calls) adds a `calls` block to each line of history.jsonl:
// how many calls and people are on the call server, and what the call programs and the box used that minute.
// Gio 2026-12-14: "build the call record", to size how much room calls need beside the sites.
import { HISTORY_RANGES, type HistoryRange } from "./history";

/** The `calls` block of one history.jsonl line. Processor figures: 100 = one whole core. */
export type CallsRaw = {
  calls?: number; people?: number; senders?: number; biggest?: number; pageRooms?: number; roomsError?: string; error?: string;
  lkMb?: number; captionsMb?: number; recordingMb?: number | null;
  lkCpuPct?: number | null; captionsCpuPct?: number | null; recordingCpuPct?: number | null;
  inMbps?: number | null; outMbps?: number | null; udpDropped?: number | null; boxCpuPct?: number | null;
};
export type CallsLine = { t: number; calls?: CallsRaw };

/** One point on the chart: a bucket of one or more minutes (the highest value in the bucket). */
export type CallsPoint = { t: number; people: number; calls: number; lkCpuPct: number; lkMb: number; inMbps: number; outMbps: number; boxCpuPct: number };

export type CallsSummary = {
  lines: number; firstAt: number | null; lastAt: number | null;
  callMinutes: number;                 // minutes with at least one call open
  peakPeople: number; peakPeopleAt: number | null; peakCalls: number;
  peakLkCpuPct: number; peakLkMb: number; peakOutMbps: number; peakInMbps: number;
  /** While calls were open: the call server's processor and the box's outgoing network, per person (null until a call is recorded). */
  cpuPctPerPerson: number | null; outMbpsPerPerson: number | null;
  /** The box's usual outgoing network with no call open, taken off before dividing per person. */
  idleOutMbps: number | null;
  udpDropped: number;
};
export type CallsReply = { range: HistoryRange; recording: boolean; points: CallsPoint[]; summary: CallsSummary };

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

export function summarizeCalls(lines: CallsLine[], rangeSec: number, target = 240): { points: CallsPoint[]; summary: CallsSummary } {
  const rows = lines.filter((l) => l.calls && !l.calls.error).map((l) => ({ t: l.t, c: l.calls as CallsRaw }));
  const s: CallsSummary = {
    lines: rows.length, firstAt: rows[0]?.t ?? null, lastAt: rows[rows.length - 1]?.t ?? null, callMinutes: 0,
    peakPeople: 0, peakPeopleAt: null, peakCalls: 0, peakLkCpuPct: 0, peakLkMb: 0, peakOutMbps: 0, peakInMbps: 0,
    cpuPctPerPerson: null, outMbpsPerPerson: null, idleOutMbps: null, udpDropped: 0,
  };
  const idleOut: number[] = [], cpuPer: number[] = [], busy: { out: number; people: number }[] = [];
  for (const { t, c } of rows) {
    const people = c.people ?? 0;
    if ((c.calls ?? 0) > 0) s.callMinutes += 1;
    if (people > s.peakPeople) { s.peakPeople = people; s.peakPeopleAt = t; }
    s.peakCalls = Math.max(s.peakCalls, c.calls ?? 0);
    s.peakLkCpuPct = Math.max(s.peakLkCpuPct, c.lkCpuPct ?? 0);
    s.peakLkMb = Math.max(s.peakLkMb, c.lkMb ?? 0);
    s.peakOutMbps = Math.max(s.peakOutMbps, c.outMbps ?? 0);
    s.peakInMbps = Math.max(s.peakInMbps, c.inMbps ?? 0);
    s.udpDropped += c.udpDropped ?? 0;
    if (people > 0) {
      if (typeof c.lkCpuPct === "number") cpuPer.push(c.lkCpuPct / people);
      if (typeof c.outMbps === "number") busy.push({ out: c.outMbps, people });
    } else if (typeof c.outMbps === "number") idleOut.push(c.outMbps);
  }
  s.cpuPctPerPerson = avg(cpuPer);
  s.idleOutMbps = avg(idleOut);
  const base = s.idleOutMbps ?? 0;
  s.outMbpsPerPerson = avg(busy.map((b) => Math.max(0, b.out - base) / b.people));

  const step = Math.max(60, Math.ceil(rangeSec / target / 60) * 60);
  const buckets = new Map<number, CallsPoint>();
  for (const { t, c } of rows) {
    const k = Math.floor(t / step) * step;
    const p = buckets.get(k) ?? { t: k, people: 0, calls: 0, lkCpuPct: 0, lkMb: 0, inMbps: 0, outMbps: 0, boxCpuPct: 0 };
    p.people = Math.max(p.people, c.people ?? 0); p.calls = Math.max(p.calls, c.calls ?? 0);
    p.lkCpuPct = Math.max(p.lkCpuPct, c.lkCpuPct ?? 0); p.lkMb = Math.max(p.lkMb, c.lkMb ?? 0);
    p.inMbps = Math.max(p.inMbps, c.inMbps ?? 0); p.outMbps = Math.max(p.outMbps, c.outMbps ?? 0); p.boxCpuPct = Math.max(p.boxCpuPct, c.boxCpuPct ?? 0);
    buckets.set(k, p);
  }
  return { points: [...buckets.values()].sort((a, b) => a.t - b.t), summary: s };
}
export { HISTORY_RANGES };
