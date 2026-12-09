// Durable deploy requests (deploy-request.sh): read, file, history, expire and cancel.
import * as fs from "node:fs";
import { DEPLOY_DIR, ROOT, SHA_RE, SITE_RE, safeBy } from "./shared";

/**
 * A durable "deploy" (utils/scripts/build-pipeline/deploy-request.sh, 2026-11-01): filed by
 * `mac-deploy --promote --wait` when main is not staged yet; fulfilled by that waiter or, once
 * it is gone, by deploy-watch; expires after requestTtlMin; cancellable here.
 */
export type PromoteRequest = {
  client: string;
  status: "waiting" | "promoting" | "done" | "failed" | "expired" | "cancelled";
  by: string[];
  at: string;
  expiresAt: string;
  ttlMin: number;
  wantMono: string | null;
  wantClient: string | null;
  pid: number | null;
  host: string | null;
  claimedBy?: string | null;
  claimedAt?: string | null;
  finishedAt?: string | null;
  finishedBy?: string | null;
  note?: string | null;
};

// ---------------------------------------------------------------------------
// Durable deploy requests (pipeline control, 2026-11-01). The file is written by
// deploy-request.sh under a mkdir lock; Office takes the same lock to cancel.
// ---------------------------------------------------------------------------
const requestFile = (client: string) => `${DEPLOY_DIR}/${client}.promote-request.json`;
export const REQUEST_HISTORY = `${DEPLOY_DIR}/promote-requests.jsonl`;

/** The client's request while it is open (waiting/promoting) or closed within the last day. */
export function readPromoteRequest(client: string): PromoteRequest | null {
  if (!SITE_RE.test(client)) return null;
  try {
    const j = JSON.parse(fs.readFileSync(requestFile(client), "utf8")) as PromoteRequest;
    if (!j || typeof j.status !== "string") return null;
    // Past its expiresAt but still "waiting": nobody has closed it yet (deploy-watch closes
    // it from its heartbeat; a Mac that is off never will). Close it here, so the history
    // line — and the expiry alert that reads it — land on time either way.
    if (j.status === "waiting" && Date.parse(j.expiresAt) <= Date.now()) return expirePromoteRequest(client) ?? j;
    if (j.status === "waiting" || j.status === "promoting") return j;
    const fin = Date.parse(j.finishedAt ?? "");
    return Number.isFinite(fin) && Date.now() - fin < 86_400_000 ? j : null;
  } catch { return null; }
}

const REQUEST_SCRIPT = `${ROOT}/utils/scripts/build-pipeline/deploy-request.sh`;

/**
 * File a durable "deploy" for each client (deploy-request.sh file) wanting origin/main as it is
 * now — deploy-watch stages main and promotes it, even after the asker has gone. Joins an open
 * request rather than duplicating it. Returns what was filed per client.
 */
export async function filePromoteRequests(
  clients: string[], by: string,
): Promise<{ mono: string; filed: Array<{ client: string; ok: boolean; error?: string }> }> {
  const { execFile } = await import("node:child_process");
  const run = (cmd: string, args: string[]) => new Promise<string>((res, rej) =>
    execFile(cmd, args, { timeout: 30_000, env: { ...process.env, REFUSION_ROOT: ROOT } },
      (e, out, err) => (e ? rej(new Error((err || e.message).trim().split("\n").pop())) : res(out))));
  const mono = (await run("git", ["-C", ROOT, "ls-remote", "origin", "refs/heads/main"])).split(/\s/)[0];
  if (!SHA_RE.test(mono)) throw new Error("could not read origin/main");
  const filed: Array<{ client: string; ok: boolean; error?: string }> = [];
  for (const c of clients) {
    if (!SITE_RE.test(c)) { filed.push({ client: c, ok: false, error: "invalid client" }); continue; }
    try {
      await run("bash", [REQUEST_SCRIPT, "file", c, "--by", `office:${safeBy(by)}`, "--mono", mono, "--host", "office"]);
      filed.push({ client: c, ok: true });
    } catch (e) {
      filed.push({ client: c, ok: false, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return { mono, filed };
}

/** Request history, newest first (the jsonl deploy-request.sh appends every final state to). */
export function readPromoteRequestHistory(limit = 50): PromoteRequest[] {
  try {
    const lines = fs.readFileSync(REQUEST_HISTORY, "utf8").trim().split("\n").slice(-limit);
    return lines.map((l) => { try { return JSON.parse(l) as PromoteRequest; } catch { return null; } })
      .filter((x): x is PromoteRequest => !!x).reverse();
  } catch { return []; }
}

function withRequestLock<T>(client: string, fn: () => T): T {
  const lock = `${DEPLOY_DIR}/.${client}.request.lock`;
  for (let i = 0; i < 50; i++) {
    try {
      fs.mkdirSync(lock);
      try { return fn(); } finally { try { fs.rmdirSync(lock); } catch { /* */ } }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      try { if (Date.now() - fs.statSync(lock).mtimeMs > 30_000) fs.rmdirSync(lock); } catch { /* */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
  throw new Error("the request lock is busy — try again");
}

/** Close a WAITING request that is past its expiresAt, as deploy-request.sh would. */
function expirePromoteRequest(client: string): PromoteRequest | null {
  try {
    return withRequestLock(client, () => {
      const j = JSON.parse(fs.readFileSync(requestFile(client), "utf8")) as PromoteRequest;
      if (j.status !== "waiting" || !(Date.parse(j.expiresAt) <= Date.now())) return j;
      Object.assign(j, { status: "expired", finishedAt: new Date().toISOString(), finishedBy: "office", note: "not promoted before it expired" });
      const tmp = `${requestFile(client)}.tmp${process.pid}`;
      fs.writeFileSync(tmp, JSON.stringify(j, null, 2));
      fs.renameSync(tmp, requestFile(client));
      fs.appendFileSync(REQUEST_HISTORY, JSON.stringify({ ...j, client }) + "\n");
      return j;
    });
  } catch { return null; }
}

/** Cancel a WAITING request. A promoting one is already running and cannot be called back. */
export function cancelPromoteRequest(client: string, by: string): PromoteRequest {
  if (!SITE_RE.test(client)) throw new Error("invalid client name");
  return withRequestLock(client, () => {
    let j: PromoteRequest;
    try { j = JSON.parse(fs.readFileSync(requestFile(client), "utf8")); } catch { throw new Error("no deploy request for this client"); }
    if (j.status === "promoting") throw new Error("already promoting — it can no longer be cancelled");
    if (j.status !== "waiting") throw new Error(`the request is already ${j.status}`);
    const now = new Date().toISOString();
    Object.assign(j, { status: "cancelled", finishedAt: now, finishedBy: safeBy(by), note: "cancelled from Office" });
    const tmp = `${requestFile(client)}.tmp${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(j, null, 2));
    fs.renameSync(tmp, requestFile(client));
    fs.appendFileSync(REQUEST_HISTORY, JSON.stringify({ ...j, client }) + "\n");
    return j;
  });
}
