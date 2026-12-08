// The "go direct" route: its state as RCS wrote it, its history, and Office's Close request.
import * as fs from "node:fs";
import { ROOT, readJsonl, safeBy } from "./shared";

const DIRECT_FILE = `${ROOT}/data/workshop/direct-route.json`;
export const DIRECT_HISTORY = `${ROOT}/data/workshop/direct-route.jsonl`;
const DIRECT_LOCK = `${ROOT}/data/workshop/.direct-route.lock`;

export type DirectLease = { host: string; pid: number; label: string; at: string };
export type DirectRoute = {
  open: boolean;
  ip: string | null;
  port: number | null;
  by: string | null;
  host: string | null;
  openedAt: string | null;
  closeBy: string | null;
  adopted: boolean;
  rule: string | null;
  leases: DirectLease[];
  everLeased: boolean;
  idleSince: string | null;
  heartbeatAt: string | null;
  currentIp: string | null;
  closeRequested: { by: string; at: string } | null;
  closedAt: string | null;
  closeWhy: string | null;
  closedBy: string | null;
  updatedAt: string | null;
};
export type DirectRouteEvent = { at: string; event: "open" | "reopen" | "close"; ip: string | null; by?: string | null; why?: string; host?: string; openMin?: number; adopted?: boolean };

/** The direct route as RCS last wrote it (null: never opened). */
export function readDirectRoute(): DirectRoute | null {
  try {
    const j = JSON.parse(fs.readFileSync(DIRECT_FILE, "utf8")) as Partial<DirectRoute>;
    return {
      open: j.open === true, ip: j.ip ?? null, port: typeof j.port === "number" ? j.port : null, by: j.by ?? null, host: j.host ?? null,
      openedAt: j.openedAt ?? null, closeBy: j.closeBy ?? null, adopted: j.adopted === true, rule: j.rule ?? null,
      leases: Array.isArray(j.leases) ? j.leases : [], everLeased: j.everLeased === true, idleSince: j.idleSince ?? null,
      heartbeatAt: j.heartbeatAt ?? null, currentIp: j.currentIp ?? null,
      closeRequested: j.closeRequested && typeof j.closeRequested === "object" ? j.closeRequested : null,
      closedAt: j.closedAt ?? null, closeWhy: j.closeWhy ?? null, closedBy: j.closedBy ?? null, updatedAt: j.updatedAt ?? null,
    };
  } catch { return null; }
}

/** Open/close history, newest first. */
export function readDirectRouteHistory(limit = 30): DirectRouteEvent[] {
  return readJsonl<DirectRouteEvent>(DIRECT_HISTORY, limit).reverse();
}

/**
 * Office's Close button. Office cannot touch UFW, so it marks the request and the
 * RCS reaper (cron, every minute, `direct-route-rcs.sh reap`) deletes the rule —
 * the same lock the shell side takes, so the two never write over each other.
 */
export function requestDirectClose(by: string): DirectRoute {
  for (let i = 0; i < 80; i++) {
    try {
      fs.mkdirSync(DIRECT_LOCK);
      try {
        const cur = JSON.parse(fs.readFileSync(DIRECT_FILE, "utf8")) as Record<string, unknown>;
        if (cur.open !== true) throw new Error("the direct route is already closed");
        if (!cur.closeRequested) {
          const now = new Date().toISOString();
          Object.assign(cur, { closeRequested: { by: safeBy(by), at: now }, updatedAt: now });
          const tmp = `${DIRECT_FILE}.tmp${process.pid}`;
          fs.writeFileSync(tmp, JSON.stringify(cur, null, 2));
          fs.renameSync(tmp, DIRECT_FILE);
        }
        return readDirectRoute()!;
      } finally { try { fs.rmdirSync(DIRECT_LOCK); } catch { /* */ } }
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code === "ENOENT") throw new Error("the direct route has never been opened");
      if (code !== "EEXIST") throw e;
      try { if (Date.now() - fs.statSync(DIRECT_LOCK).mtimeMs > 60_000) fs.rmdirSync(DIRECT_LOCK); } catch { /* */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
    }
  }
  throw new Error("the direct-route lock is busy — try again");
}
