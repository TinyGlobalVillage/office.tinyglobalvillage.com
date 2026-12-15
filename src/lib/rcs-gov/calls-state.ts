// Call record — the Office side: reads the `calls` block of rcs-gov's history.jsonl. Read-only.
// See ./calls.ts for the shapes.
import { recordLines } from "./history-state";
import { HISTORY_RANGES, summarizeCalls, type CallsLine, type CallsReply } from "./calls";
import type { HistoryRange } from "./history";

export function readCalls(range: HistoryRange): CallsReply {
  const now = Math.floor(Date.now() / 1000);
  const sec = HISTORY_RANGES[range].sec;
  const { points, summary } = summarizeCalls(recordLines(sec) as unknown as CallsLine[], sec);
  return { range, recording: summary.lastAt != null && now - summary.lastAt < 180, points, summary };
}
