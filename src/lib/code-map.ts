// code-map.ts — Office's door to the generated code map (utils/scripts/code-map/README.md).
// One query implementation lives in codemap.py; Office shells out to it (`--json`) so the CLI
// (`where`), the MCP tool and this page can never disagree. The SQLite file is
// /srv/refusion-core/data/code-map/code-map.db (TGV_CODE_MAP_DB overrides).
import { promises as fs } from "fs";
import path from "path";
import { workshopPython } from "@/lib/workshop-python";

export type CodeMapEntry = {
  sid: string; kind: string; name: string; repo: string; app: string; path: string;
  line: number; end_line: number; descr: string; exported: number;
  lane: string | null; lanes: string[];
  human: string | null; human_by: string | null; human_at: string | null;
};
export type CodeMapFacets = {
  apps: { app: string; count: number }[];
  kinds: { kind: string; count: number }[];
  lanes: { lane: string; branch: string; files: number; entries: number }[];
  meta: Record<string, string>;
  described: number;
};

/** Run codemap.py with `--json`; throws a readable Error (the script's own message) on failure. */
export const codeMap = <T>(args: string[]): Promise<T> =>
  workshopPython<T>({ script: "code-map/codemap.py", env: "TGV_CODE_MAP_SCRIPT", label: "Code map" }, args);

/** `codemap.py health --json` — the Code health cockpit (utils/scripts/code-map/health.py). */
export type CodeHealthClone = { id: number; lines: number; members: string[] };
export type CodeHealthMetrics = {
  classes: Record<string, number>;
  sourceFiles: number; sourceLines: number;
  over800: number; over1500: number; bigFiles: [string, number][];
  cloneGroups: number; cloneLines: number; topClones: CodeHealthClone[];
  layerViolations: string[];
  unusedNames: number; deadFiles: string[]; unusedSource: string;
};
export type CodeHealthEntry = { id: number; at: string; lines: string[]; bad: string[]; alerted: boolean };
export type KnipState = "asking" | "waiting" | "running" | "paused" | "done" | "skipped" | "failed";
export type CodeHealth = {
  latest: CodeHealthMetrics | null;
  series: Record<"over800" | "over1500" | "cloneLines" | "unusedNames" | "layerViolations" | "deadFiles" | "sourceLines", number[]>;
  at: string[];
  feed: CodeHealthEntry[];
  knip: { state: KnipState; detail: string; at: string } | null;
  knipLast: { at: string; secs?: number; pauses?: number; restarts?: number; failed?: boolean } | null;
};

/** The nightly knip ask is answered here (its email links to the Code health view). Office writes
 *  knip.answer.json beside the code map; knip_consent.py reads it within 15 seconds and removes it. */
export const KNIP_ANSWERS = ["go", "snooze", "skip"] as const;
export type KnipAnswer = (typeof KNIP_ANSWERS)[number];
const CODE_MAP_DATA = path.dirname(process.env.TGV_CODE_MAP_DB || "/srv/refusion-core/data/code-map/code-map.db");

export async function answerKnip(answer: KnipAnswer, by: string): Promise<void> {
  const file = path.join(CODE_MAP_DATA, "knip.answer.json");
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify({ answer, by, at: new Date().toISOString() }), { mode: 0o664 });
  await fs.rename(tmp, file);
}
