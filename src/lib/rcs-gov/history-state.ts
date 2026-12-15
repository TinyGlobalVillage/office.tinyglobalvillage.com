// Memory record — the Office side: reads rcs-gov's history.jsonl (and the rotated file before it) from
// the state dir it shares with the daemon. Read-only. See ./history.ts for the shapes.
import fs from "node:fs";
import path from "node:path";
import { STATE_DIR } from "./state";
import { HISTORY_RANGES, summarize, type HistoryGroup, type HistoryRange, type HistoryRawLine, type HistoryReply } from "./history";

export * from "./history";

export function linesSince(file: string, since: number): HistoryRawLine[] {
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return [];
  }
  const out: HistoryRawLine[] = [];
  for (const row of text.split("\n")) {
    if (!row) continue;
    try {
      const j = JSON.parse(row) as HistoryRawLine;
      if (j && typeof j.t === "number" && j.t >= since) out.push(j);
    } catch {
      /* a line cut by a rotation */
    }
  }
  return out;
}

/** The lines of the record for a range, newest file first, reaching into the rotated file when needed. */
export function recordLines(sec: number): HistoryRawLine[] {
  const now = Math.floor(Date.now() / 1000);
  const file = path.join(STATE_DIR, "history.jsonl");
  let lines = linesSince(file, now - sec);
  if (!lines.length || lines[0].t > now - sec + 600) lines = [...linesSince(`${file}.1`, now - sec), ...lines];
  return lines;
}

export function readHistory(group: HistoryGroup, range: HistoryRange): HistoryReply {
  const now = Math.floor(Date.now() / 1000);
  const sec = HISTORY_RANGES[range].sec;
  const file = path.join(STATE_DIR, "history.jsonl");
  let lines = linesSince(file, now - sec);
  // The rotated file is only read when the current one does not reach back far enough.
  if (!lines.length || lines[0].t > now - sec + 600) lines = [...linesSince(`${file}.1`, now - sec), ...lines];
  const { points, summary } = summarize(lines, group, sec);
  return { group, range, recording: summary.lastAt != null && now - summary.lastAt < 180, points, summary };
}
