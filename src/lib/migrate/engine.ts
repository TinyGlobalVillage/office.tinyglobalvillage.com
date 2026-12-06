// The migration engine, driven out-of-process from Office. Office never imports the engine: it spawns its CLIs
// with tsx from the live monorepo (the run-job worker detached; the review CLI awaited for its one JSON line).
import "server-only";
import { spawn, execFile } from "node:child_process";
import { openSync, closeSync, mkdirSync } from "node:fs";

export const RCS_ROOT = "/srv/refusion-core";
const TSX = `${RCS_ROOT}/node_modules/.bin/tsx`;
const SCRIPTS = `${RCS_ROOT}/packages/@tgv/module-marketplace/migration-engine/scripts`;
const LOG_DIR = `${RCS_ROOT}/data/migrate/logs`;

/** Start run-job detached, logging to data/migrate/logs/<jobId>.log. Throws if the spawn itself fails. */
export function spawnRunJob(jobId: string, args: string[]): void {
  mkdirSync(LOG_DIR, { recursive: true });
  const logFd = openSync(`${LOG_DIR}/${jobId}.log`, "a");
  try {
    const child = spawn(TSX, [`${SCRIPTS}/run-job.ts`, "--job-id", jobId, ...args], {
      cwd: RCS_ROOT, detached: true, stdio: ["ignore", logFd, logFd], env: process.env,
    });
    child.unref();
  } finally {
    closeSync(logFd); // the child holds its own copy of the fd
  }
}

/** Run review.ts <cmd> …args and return the JSON object it prints as its last stdout line. */
export function runReviewCli(cmd: string, args: string[]): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    execFile(
      TSX,
      [`${SCRIPTS}/review.ts`, cmd, ...args],
      { cwd: RCS_ROOT, env: process.env, timeout: 120_000, maxBuffer: 16 * 1024 * 1024 },
      (err, stdout, stderr) => {
        const line = String(stdout).trim().split("\n").filter(Boolean).pop() ?? "";
        let parsed: Record<string, unknown> | null = null;
        try { parsed = JSON.parse(line) as Record<string, unknown>; } catch { /* not JSON */ }
        if (parsed) return resolve(parsed);
        const errText = String(stderr);
        if (/ERR_MODULE_NOT_FOUND|Cannot find module/.test(errText) && errText.includes("review.ts")) {
          return reject(new Error("The migration engine's review CLI isn't installed on this server yet."));
        }
        // The first error line, not the whole stack — the full output stays in the server log.
        const first = errText.split("\n").find((l) => /error/i.test(l))?.trim();
        console.warn("[migrate/review] CLI failed:", err?.message, errText.slice(-2000));
        reject(new Error(first || err?.message || "The review CLI printed no result."));
      },
    );
  });
}
