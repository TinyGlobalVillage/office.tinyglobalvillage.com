// The Office "Build now" deploy job: build-target config and the detached deploy-dispatch.sh run.
import * as fs from "node:fs";
import * as crypto from "node:crypto";
import { ROOT, SITE_RE, jobFile, mergeStatus, spawnDetached } from "./shared";
import type { ReleaseState } from "./release";

const DISPATCH = `${ROOT}/utils/scripts/build-pipeline/deploy-dispatch.sh`;
const TARGETS = `${ROOT}/data/workshop/build-targets.json`;

export type DeployState = {
  jobId: string;
  client: string;
  startedBy: string;
  state: ReleaseState;
  phase: string;
  detail?: string;
  startedAt?: string;
  updatedAt?: string;
  finishedAt?: string;
};

export type BuildTarget = { name: string; sshAlias: string; wsRoot?: string; note?: string };
export type BuildTargetsConfig = {
  _comment?: string;
  targets: BuildTarget[];
  lastResort: "rcs" | false;
  reachTimeoutSec?: number;
};

/** Latest deploy status for one client (null if never deployed via Office). */
export function readDeploy(client: string): DeployState | null {
  try {
    return JSON.parse(fs.readFileSync(jobFile(client), "utf8")) as DeployState;
  } catch {
    return null;
  }
}

/** Latest deploy status for many clients (for the Utils tile grid). */
export function readDeploys(clients: string[]): Record<string, DeployState | null> {
  const out: Record<string, DeployState | null> = {};
  for (const c of clients) out[c] = readDeploy(c);
  return out;
}

/** Is a deploy currently in flight for this client? */
export function isDeploying(client: string): boolean {
  const d = readDeploy(client);
  return !!d && (d.state === "resolving" || d.state === "building");
}

/** Read the ordered build-target config (for the modal / resolver display). */
export function readBuildTargets(): BuildTargetsConfig {
  try {
    return JSON.parse(fs.readFileSync(TARGETS, "utf8")) as BuildTargetsConfig;
  } catch {
    return { targets: [], lastResort: "rcs", reachTimeoutSec: 5 };
  }
}

export function writeBuildTargets(cfg: BuildTargetsConfig): void {
  fs.writeFileSync(TARGETS, JSON.stringify(cfg, null, 2));
}

/**
 * Kick off a deploy (detached, survives Office restarts). Seeds the status file
 * synchronously so the first poll sees "resolving", then spawns the dispatcher.
 * Returns the jobId. Throws if a deploy is already in flight for this client.
 */
export function startDeploy(client: string, startedBy: string): string {
  if (!SITE_RE.test(client)) throw new Error("invalid client name");
  if (isDeploying(client)) throw new Error(`a deploy is already in flight for ${client}`);
  const jobId = "dp-" + crypto.randomBytes(3).toString("hex");
  const now = new Date().toISOString();
  mergeStatus(client, { jobId, startedBy, state: "resolving", phase: "queued", startedAt: now, finishedAt: null });
  spawnDetached([DISPATCH, client, jobFile(client), startedBy]);
  return jobId;
}
