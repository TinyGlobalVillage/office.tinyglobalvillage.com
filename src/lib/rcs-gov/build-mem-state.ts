// Build memory — the Office side (fs). Reads the whole file; writes ONLY `config`, re-reading the
// file first so the build results build-mem.mjs appends between our read and write are kept.
import fs from "node:fs";
import path from "node:path";
import { STATE_DIR } from "./state";
import { BUILD_MEM_DEFAULTS, coerceBuildMem, type BuildMemApp, type BuildMemConfig, type BuildMemCmuxCapRun, type BuildMemNightlyRun, type BuildMemState } from "./build-mem";

export * from "./build-mem";

const FILE = () => path.join(STATE_DIR, "build-mem.json");

export function readBuildMem(): BuildMemState {
  try {
    const j = JSON.parse(fs.readFileSync(FILE(), "utf8")) as { config?: unknown; apps?: Record<string, BuildMemApp>; nightly?: BuildMemNightlyRun; cmuxCap?: { history?: BuildMemCmuxCapRun[] } };
    const out: BuildMemState = { config: coerceBuildMem(j.config), apps: j.apps && typeof j.apps === "object" ? j.apps : {} };
    if (j.nightly && typeof j.nightly === "object") out.nightly = j.nightly;
    if (j.cmuxCap && Array.isArray(j.cmuxCap.history)) out.cmuxCap = { history: j.cmuxCap.history };
    return out;
  } catch {
    return { config: { ...BUILD_MEM_DEFAULTS }, apps: {} };
  }
}

export function writeBuildMemConfig(patch: Partial<BuildMemConfig>): BuildMemState {
  const cur = readBuildMem();
  const next: BuildMemState = { ...cur, config: coerceBuildMem({ ...cur.config, ...patch }, cur.config) };
  const tmp = `${FILE()}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 1), { mode: 0o664 });
  fs.renameSync(tmp, FILE());
  return next;
}
