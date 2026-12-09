// Pipeline board: one read of everything that decides whether a "deploy" will happen.
import * as fs from "node:fs";
import { DEPLOY_DIR, readStatusFile } from "./shared";
import { WATCHER_HB, readWatcherConfig, readWatcherHealth, type WatcherConfig, type WatcherHealth } from "./watcher";
import { REQUEST_HISTORY, readPromoteRequest, readPromoteRequestHistory, type PromoteRequest } from "./promote-requests";
import { DIRECT_HISTORY, readDirectRoute, readDirectRouteHistory, type DirectRoute, type DirectRouteEvent } from "./direct-route";
import { readStamp, releaseTargets, type ReleaseState } from "./release";

// ---------------------------------------------------------------------------
// Pipeline board (pipeline control, 2026-11-01). One read of everything that
// decides whether a "deploy" will happen: the watcher, each client's state and
// blocker, queued requests, the direct route, and the Mac's own half (shipped
// by deploy-watch inside _watcher.json → `mac`, see pipeline-snapshot.sh).
// ---------------------------------------------------------------------------
export const PIPELINE_FILES = { directHistory: DIRECT_HISTORY, requestHistory: REQUEST_HISTORY };

/** One perf-budget verdict, one line per build (`utils/scripts/perf/perf-budget.README.md`). */
export type BudgetReport = {
  client: string;
  at: string;
  mono: string;
  clientSha: string;
  range: string;
  mode: "warn" | "enforce";
  warnUntil: string;
  status: "ok" | "over-warn" | "over-enforced";
  routes: number;
  over: { route: string; kb: number; budgetKb: number; overKb: number; overPct: number; unbudgeted: boolean }[];
  newRoutes: string[];
  heavyClientFiles: { file: string; imports: number }[];
};

/** Every client's `<client>.budget.jsonl` mac-deploy has shipped. */
export function budgetHistoryFiles(): string[] {
  try {
    return fs.readdirSync(DEPLOY_DIR).filter((f) => f.endsWith(".budget.jsonl")).map((f) => `${DEPLOY_DIR}/${f}`);
  } catch { return []; }
}

/** The blocker deploy-watch records on a blocked client (deploy-watch.sh `block`). */
export type Blocker = {
  kind: "off-main" | "dirty" | "fetch" | "unpushed" | "ff" | string;
  repo: string;
  branch?: string;
  files?: string[];
  commits?: Array<{ sha: string; at: string; subject: string }>;
};
export type MacCheckout = { repo: string; branch: string; dirty: string[]; unpushed: Array<{ sha: string; at: string; subject: string }> };
export type LinkVerdict = "ok" | "mesh-throttled" | "mesh-down" | "network-bad";
export type MacSnapshot = {
  at: string;
  host: string;
  checkouts: MacCheckout[];
  buildLock: { label: string; pid: number | null; ageSec: number; alive: boolean } | null;
  queue: Array<{ label: string; pid: number; waitingSec: number; turnSec: number | null }>;
  running: Array<{ pid: number; elapsed: string; cmd: string; lane: string | null }>;
  memory: { pressure: string; availGb: number; swapUsedGb: number; sessions: Array<{ lane: string; gb: number }> } | null;
  /** memgov's dev-server stops over the last `days`, by lane (pipeline-snapshot.sh). */
  devCaps?: { days: number; total: number; lanes: Array<{ lane: string; stops: number; killed: number; peakGb: number; last: string; lastReason: string }> } | null;
  link: { at: string; ageSec?: number; verdict: LinkVerdict; why: string; mesh: { loss: number; avgMs: number | null }; direct: { loss: number; avgMs: number | null } } | null;
};
export type PipelineClient = {
  client: string;
  follows: string | null;
  state: ReleaseState | null;
  phase: string | null;
  updatedAt: string | null;
  blocked: Blocker | null;
  blockedSince: string | null;
  request: PromoteRequest | null;
  liveMono: string | null;
  stagedMono: string | null;
  mainMono: string | null;
  /** The last perf-budget verdict mac-deploy shipped for this client. */
  budget: { at: string; status: BudgetReport["status"]; mode: BudgetReport["mode"]; over: number; worst: BudgetReport["over"][number] | null; mono: string } | null;
};
export type Pipeline = {
  at: string;
  health: WatcherHealth;
  mac: MacSnapshot | null;
  clients: PipelineClient[];
  directRoute: DirectRoute | null;
  directHistory: DirectRouteEvent[];
  requestHistory: PromoteRequest[];
  config: WatcherConfig;
};

export function readMacSnapshot(): MacSnapshot | null {
  try {
    const m = (JSON.parse(fs.readFileSync(WATCHER_HB, "utf8")) as { mac?: MacSnapshot | null }).mac;
    return m && typeof m === "object" && Array.isArray(m.checkouts) ? m : null;
  } catch { return null; }
}

function readBudget(client: string): PipelineClient["budget"] {
  try {
    const b = JSON.parse(fs.readFileSync(`${DEPLOY_DIR}/${client}.budget.json`, "utf8")) as BudgetReport;
    return { at: b.at, status: b.status, mode: b.mode, over: b.over?.length ?? 0, worst: b.over?.[0] ?? null, mono: b.mono };
  } catch { return null; }
}

export function readPipeline(): Pipeline {
  const clients = releaseTargets().map(({ client, follows }): PipelineClient => {
    const j = readStatusFile(client) as Record<string, any>;
    const b = j.blocked && typeof j.blocked === "object" ? (j.blocked as Blocker) : null;
    return {
      client, follows,
      state: (j.state as ReleaseState) ?? null,
      phase: j.phase ?? null,
      updatedAt: j.updatedAt ?? null,
      blocked: j.state === "blocked" ? b : null,
      blockedSince: j.state === "blocked" && typeof j.blockedSince === "string" ? j.blockedSince : null,
      request: readPromoteRequest(client),
      liveMono: readStamp(client, ".next")?.mono ?? null,
      stagedMono: readStamp(client, ".next.incoming")?.mono ?? null,
      mainMono: j.main?.mono ?? null,
      budget: readBudget(client),
    };
  });
  return {
    at: new Date().toISOString(),
    health: readWatcherHealth(),
    mac: readMacSnapshot(),
    clients,
    directRoute: readDirectRoute(),
    directHistory: readDirectRouteHistory(20),
    requestHistory: readPromoteRequestHistory(20),
    config: readWatcherConfig(),
  };
}
