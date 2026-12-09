// workshop-deploy shared internals: the paths every part writes under, the name guards, the
// per-client status file and the detached spawner (internal to workshop-deploy/, not the barrel's API
// except SITE_RE, SHA_RE, mergeStatus and readJsonl, which it re-exports).
import { spawn } from "node:child_process";
import * as fs from "node:fs";

export const ROOT = "/srv/refusion-core";
export const DEPLOY_DIR = `${ROOT}/data/workshop/deploys`;
export const LOG_DIR = `${ROOT}/logs/workshop`;

// Same shape as workshop-engine SITE_RE — no shell metachars, no path separators.
export const SITE_RE = /^[a-z0-9][a-z0-9.-]*$/;
export const SHA_RE = /^[0-9a-f]{40}$/;

export const jobFile = (client: string) => `${DEPLOY_DIR}/${client}.json`;

export function readStatusFile(client: string): Record<string, unknown> {
  try { return JSON.parse(fs.readFileSync(jobFile(client), "utf8")); } catch { return {}; }
}

/** Merge-write the status file (the same file deploy-dispatch / rcs-promote / deploy-watch write). */
export function mergeStatus(client: string, patch: Record<string, unknown>): void {
  fs.mkdirSync(DEPLOY_DIR, { recursive: true });
  const j = { ...readStatusFile(client), ...patch, client, updatedAt: new Date().toISOString() };
  const tmp = `${jobFile(client)}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(j, null, 2));
  fs.renameSync(tmp, jobFile(client));
}

export const safeBy = (u: string) => (u || "office").replace(/[^A-Za-z0-9@._-]/g, "").slice(0, 64) || "office";

/**
 * setsid -f: the child forks into its own session and is reparented to init,
 * so a `pm2 restart office.tinyglobalvillage.com` (which tree-kills Office's
 * descendants) cannot kill a promote of Office itself halfway through.
 */
export function spawnDetached(args: string[], logName = "deploy.log"): void {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  const fd = fs.openSync(`${LOG_DIR}/${logName}`, "a");
  const child = spawn("setsid", ["-f", "bash", ...args], {
    cwd: ROOT,
    env: { ...process.env, REFUSION_ROOT: ROOT },
    detached: true,
    stdio: ["ignore", fd, fd],
  });
  child.unref();
  fs.closeSync(fd);
}

/** Every jsonl line, oldest first, the last `limit` of them. */
export function readJsonl<T>(file: string, limit = 500): T[] {
  try {
    return fs.readFileSync(file, "utf8").trim().split("\n").slice(-limit)
      .map((l) => { try { return JSON.parse(l) as T; } catch { return null; } })
      .filter((x): x is T => !!x);
  } catch { return []; }
}
