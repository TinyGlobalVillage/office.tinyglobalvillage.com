/**
 * PM2 health — one verdict per pm2 process, shared by the PM2 APPS light and the PM2 panel
 * (Gio 2026-12-05: "flash yellow that there are runs happening, red when one has crashed, and
 * green when all is fine").
 *
 * Two kinds of process:
 *   app        long-running (autorestart on). Healthy = online and not crash-looping.
 *   scheduled  a cron job (cron_restart set, autorestart off). Between runs pm2 shows it as
 *              "stopped" or "waiting restart"; that is normal. Healthy = its last run exited 0
 *              and wrote nothing to its error log.
 *
 * Pure: no fs, no pm2. live.ts gathers the facts, this file judges them, the client formats them.
 */

export type Pm2Kind = "app" | "scheduled";
/** failed = red · running = a scheduled job mid-run (yellow) · ok = green · idle = scheduled, between runs (green). */
export type Pm2Health = "failed" | "running" | "ok" | "idle";

export type Pm2Facts = {
  status: string;
  kind: Pm2Kind;
  exitCode: number | null;
  /** pm2's own count of restarts that came too fast (min_uptime). */
  unstable: number;
  /** Restarts in the last CLIMB_WINDOW_MS, from the frame-to-frame history. */
  recentRestarts: number;
  /** When the current (or last) run started — pm2's pm_uptime. */
  startedAt: number | null;
  /** The error log's last write and size. */
  errAt: number | null;
  errBytes: number;
};

/** Restarts within this window, at or above CLIMB_MIN, count as a crash loop. A deploy restarts an app
 *  once (twice with a rollback), so three is past what a deploy does. */
export const CLIMB_WINDOW_MS = 10 * 60_000;
export const CLIMB_MIN = 3;

export function judge(f: Pm2Facts): { health: Pm2Health; reason: string } {
  if (f.status === "errored") return { health: "failed", reason: "errored" };
  if (f.kind === "scheduled") {
    if (f.status === "online" || f.status === "launching") return { health: "running", reason: "running now" };
    if (f.exitCode !== null && f.exitCode !== 0) return { health: "failed", reason: `last run exit ${f.exitCode}` };
    if (f.errBytes > 0 && f.errAt !== null && f.startedAt !== null && f.errAt >= f.startedAt) {
      return { health: "failed", reason: "last run wrote errors" };
    }
    return { health: "idle", reason: "between runs" };
  }
  if (f.status !== "online") return { health: "failed", reason: f.status };
  if (f.unstable > 0) return { health: "failed", reason: `crash-looping (${f.unstable} unstable)` };
  if (f.recentRestarts >= CLIMB_MIN) return { health: "failed", reason: `${f.recentRestarts} restarts in 10 min` };
  return { health: "ok", reason: "online" };
}

/** "*\/5 * * * *" → "every 5 min"; the common shapes only, anything else comes back as written. */
export function humanCron(expr: string | null): string | null {
  if (!expr) return null;
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) return expr;
  const [m, h, dom, mon, dow] = p;
  const daily = dom === "*" && mon === "*" && dow === "*";
  const pad = (n: string) => n.padStart(2, "0");
  if (daily && h === "*" && /^\*\/\d+$/.test(m)) return `every ${m.slice(2)} min`;
  if (daily && h === "*" && m === "*") return "every minute";
  if (daily && h === "*" && /^\d+$/.test(m)) return `hourly at :${pad(m)}`;
  if (daily && /^\*\/\d+$/.test(h) && /^\d+$/.test(m)) return `every ${h.slice(2)} h at :${pad(m)}`;
  if (daily && /^\d+$/.test(h) && /^\d+$/.test(m)) return `daily ${pad(h)}:${pad(m)}`;
  return expr;
}

/** Red first, then running, then fine; by name within each. */
const RANK: Record<Pm2Health, number> = { failed: 0, running: 1, ok: 2, idle: 3 };
export const byHealth = <T extends { health: Pm2Health; name: string }>(a: T, b: T) =>
  RANK[a.health] - RANK[b.health] || a.name.localeCompare(b.name);
