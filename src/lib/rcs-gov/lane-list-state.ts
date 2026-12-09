// Daily lane list — the Office side (fs). Reads the whole file; writes ONLY `config`, re-reading the
// file first so what lane-daily-list.py recorded between our read and write is kept.
import fs from "node:fs";
import path from "node:path";
import { STATE_DIR } from "./state";
import { LANE_LIST_DEFAULTS, coerceLaneList, type LaneListConfig, type LaneListEvent, type LaneListRun, type LaneListState } from "./lane-list";

export * from "./lane-list";

const FILE = () => path.join(STATE_DIR, "lane-list.json");

export function readLaneList(): LaneListState {
  try {
    const j = JSON.parse(fs.readFileSync(FILE(), "utf8")) as { config?: unknown; runs?: Record<string, LaneListRun>; history?: LaneListEvent[] };
    return {
      config: coerceLaneList(j.config),
      runs: j.runs && typeof j.runs === "object" ? j.runs : {},
      history: Array.isArray(j.history) ? j.history : [],
    };
  } catch {
    return { config: { ...LANE_LIST_DEFAULTS }, runs: {}, history: [] };
  }
}

export function writeLaneListConfig(patch: Partial<LaneListConfig>): LaneListState {
  const cur = readLaneList();
  const next: LaneListState = { ...cur, config: coerceLaneList({ ...cur.config, ...patch }, cur.config) };
  const tmp = `${FILE()}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 1), { mode: 0o664 });
  fs.renameSync(tmp, FILE());
  return next;
}
