// Build memory — the Office side (fs). Reads the whole file; writes ONLY `config`, re-reading the
// file first so the build results build-mem.mjs appends between our read and write are kept.
import fs from "node:fs";
import path from "node:path";
import { STATE_DIR, readConfig } from "./state";
import { BUILD_MEM_DEFAULTS, coerceBuildMem, type BuildMemApp, type BuildMemConfig, type BuildMemCmuxCapRun, type BuildMemCmuxTidy, type BuildMemCmuxWait, type BuildMemNightlyRun, type BuildMemState } from "./build-mem";

export * from "./build-mem";

const FILE = () => path.join(STATE_DIR, "build-mem.json");

export function readBuildMem(): BuildMemState {
  try {
    const j = JSON.parse(fs.readFileSync(FILE(), "utf8")) as { config?: unknown; apps?: Record<string, BuildMemApp>; nightly?: BuildMemNightlyRun; cmuxCap?: { history?: BuildMemCmuxCapRun[] }; cmuxWait?: BuildMemCmuxWait; cmuxTidy?: BuildMemCmuxTidy };
    const out: BuildMemState = { config: coerceBuildMem(j.config), apps: j.apps && typeof j.apps === "object" ? j.apps : {} };
    // The ceiling follows the workshop's hard wall (same rule as build-mem.mjs ceilingBoundGb): never above wall − 1.
    out.ceilingBoundGb = readConfig().sliceMaxGB - 1;
    if (out.config.ceilingGb > out.ceilingBoundGb) out.config.ceilingGb = out.ceilingBoundGb;
    if (j.nightly && typeof j.nightly === "object") out.nightly = j.nightly;
    if (j.cmuxCap && Array.isArray(j.cmuxCap.history)) out.cmuxCap = { history: j.cmuxCap.history };
    // A restart that waits for a quiet moment (nightly-maint.sh). Kept on write too, or saving a setting would drop it.
    if (j.cmuxWait && typeof j.cmuxWait === "object" && !Array.isArray(j.cmuxWait)) out.cmuxWait = j.cmuxWait;
    if (j.cmuxTidy && typeof j.cmuxTidy === "object" && !Array.isArray(j.cmuxTidy)) out.cmuxTidy = j.cmuxTidy;   // cmux-tidy.py's runs
    return out;
  } catch {
    return { config: { ...BUILD_MEM_DEFAULTS }, apps: {} };
  }
}

export function writeBuildMemConfig(patch: Partial<BuildMemConfig>): BuildMemState {
  const cur = readBuildMem();
  const next: BuildMemState = { ...cur, config: coerceBuildMem({ ...cur.config, ...patch }, cur.config) };
  if (cur.ceilingBoundGb != null && next.config.ceilingGb > cur.ceilingBoundGb) next.config.ceilingGb = cur.ceilingBoundGb;
  const { ceilingBoundGb: _bound, ...stored } = next;
  void _bound;
  const tmp = `${FILE()}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(stored, null, 1), { mode: 0o664 });
  fs.renameSync(tmp, FILE());
  return next;
}
