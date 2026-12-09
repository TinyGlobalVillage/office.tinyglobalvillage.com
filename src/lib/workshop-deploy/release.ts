// Release flow: what each build slot holds, the release status per client, promote and rollback.
import * as fs from "node:fs";
import { ROOT, SHA_RE, SITE_RE, mergeStatus, readStatusFile, safeBy, spawnDetached } from "./shared";
import { readWatcherConfig } from "./watcher";
import { readPromoteRequest, type PromoteRequest } from "./promote-requests";

// ---------------------------------------------------------------------------
// Release flow (deploy-watcher, 2026-10-28). The Mac's deploy-watch.sh stages a
// build on RCS (.next.incoming) whenever main moves; Office promotes it (swap +
// pm2 restart + smoke + auto-rollback) or rolls back to .next.prev. Both run
// rcs-promote.sh right here on RCS — promote builds nothing, so it needs no
// Mac and works while the Mac sleeps. Status: data/workshop/deploys/<c>.json,
// merge-written by deploy-watch (Mac, over ssh), rcs-promote and this file.
// ---------------------------------------------------------------------------
const PROMOTE = `${ROOT}/utils/scripts/build-pipeline/rcs-promote.sh`;

export type ReleaseState =
  | "idle" | "debouncing" | "queued" | "building" | "staged" | "stale"
  | "promoting" | "live" | "rolled_back" | "failed" | "blocked"
  | "resolving" | "done"; // the last two: the legacy "Build now" job

export type Stamp = { mono: string | null; client: string | null; upstream: string | null; at: string | null; host: string | null; run?: string | null };
export type Smoke = { ok: boolean; code: string; secs: number; at: string; url: string };
export type Rollback = { at: string; by: string; from: Stamp | null; to: Stamp | null };
/** One migration file the staged build would apply (rcs-migrate.sh --plan). */
export type PendingMigration = {
  file: string; sha256: string; destructive: boolean; approved: boolean;
  statements: string[]; databases: string[];
};
export type MigrationRun = { at: string; by: string; result: { applied?: number; failed?: { file: string; db: string } }; log: string };
export type ReleaseStatus = {
  client: string;
  follows: string | null;
  state: ReleaseState | null;
  phase: string | null;
  updatedAt: string | null;
  main: { mono: string; client: string; at: string } | null;
  live: Stamp | null;
  staged: Stamp | null;
  prev: Stamp | null;
  smoke: Smoke | null;
  lastRollback: Rollback | null;
  lastError: string | null;
  promoteBy: string | null;
  log: string | null;
  pendingMigrations: PendingMigration[];
  migrations: MigrationRun | null;
  liveTag: string | null;
  request: PromoteRequest | null;
};

/** DEPLOY_STAMP of one build slot — null unless the slot holds a complete build. */
export function readStamp(client: string, slot: ".next" | ".next.incoming" | ".next.prev"): Stamp | null {
  const dir = `${ROOT}/clients/${client}/${slot}`;
  if (!fs.existsSync(`${dir}/BUILD_ID`)) return null;
  let txt = "";
  try { txt = fs.readFileSync(`${dir}/DEPLOY_STAMP`, "utf8"); } catch { /* pre-stamp build */ }
  const get = (k: string) => txt.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1]?.trim() || null;
  let at = get("at");
  if (!at) { try { at = fs.statSync(`${dir}/BUILD_ID`).mtime.toISOString(); } catch { /* */ } }
  return { mono: get("mono"), client: get("client"), upstream: get("upstream"), at, host: get("host"), run: get("run") };
}

/** The release targets in display order: each target, then whoever follows it. */
export function releaseTargets(): Array<{ client: string; follows: string | null }> {
  const cfg = readWatcherConfig();
  const out: Array<{ client: string; follows: string | null }> = [];
  for (const t of cfg.targets) {
    out.push({ client: t, follows: null });
    for (const f of cfg.follow[t] ?? []) out.push({ client: f, follows: t });
  }
  return out;
}

export function readRelease(client: string, follows: string | null = null): ReleaseStatus {
  const j = readStatusFile(client) as Record<string, any>;
  return {
    client,
    follows,
    state: (j.state as ReleaseState) ?? null,
    phase: j.phase ?? null,
    updatedAt: j.updatedAt ?? null,
    main: j.main && typeof j.main === "object" ? j.main : null,
    live: readStamp(client, ".next"),
    staged: readStamp(client, ".next.incoming"),
    prev: readStamp(client, ".next.prev"),
    smoke: j.smoke ?? null,
    lastRollback: j.lastRollback ?? null,
    lastError: j.lastError ?? null,
    promoteBy: j.promoteBy ?? null,
    log: j.log ?? null,
    pendingMigrations: Array.isArray(j.pendingMigrations) ? j.pendingMigrations : [],
    migrations: j.migrations && typeof j.migrations === "object" ? j.migrations : null,
    liveTag: typeof j.liveTag === "string" ? j.liveTag : null,
    request: readPromoteRequest(client),
  };
}

export function readReleases(): ReleaseStatus[] {
  return releaseTargets().map((t) => readRelease(t.client, t.follows));
}

const busy = (s: ReleaseState | null) => s === "promoting" || s === "resolving";

/**
 * Promote the staged build. `expect` pins the exact build the operator saw on
 * the tile: rcs-promote refuses (exit 4) if .next.incoming changed since.
 */
export function startPromote(client: string, by: string, expect: { mono: string; client?: string | null }): void {
  if (!SITE_RE.test(client)) throw new Error("invalid client name");
  if (!SHA_RE.test(expect.mono) || (expect.client && !SHA_RE.test(expect.client))) throw new Error("bad sha");
  const r = readRelease(client);
  if (busy(r.state)) throw new Error(`${client} is already ${r.state}`);
  if (!r.staged) throw new Error("nothing staged");
  if (r.staged.mono !== expect.mono || (expect.client && r.staged.client !== expect.client)) {
    throw new Error("the staged build changed — refresh and look again");
  }
  mergeStatus(client, { state: "promoting", phase: "starting", promoteBy: by, lastError: null });
  const args = [PROMOTE, client, "--by", safeBy(by), "--expect-mono", expect.mono,
    "--smoke-timeout", String(readWatcherConfig().smokeTimeoutSec)];
  if (expect.client) args.push("--expect-client", expect.client);
  spawnDetached(args, "promote.log");
}

/** Swap .next ⇄ .next.prev (smoke-checked; restores what was serving on failure). */
export function startRollback(client: string, by: string): void {
  if (!SITE_RE.test(client)) throw new Error("invalid client name");
  const r = readRelease(client);
  if (busy(r.state)) throw new Error(`${client} is already ${r.state}`);
  if (!r.prev) throw new Error("no previous build to roll back to");
  mergeStatus(client, { state: "promoting", phase: "rolling back", promoteBy: by, lastError: null });
  spawnDetached([PROMOTE, client, "--rollback", "--by", safeBy(by),
    "--smoke-timeout", String(readWatcherConfig().smokeTimeoutSec)], "promote.log");
}
