/**
 * Update window — the one nightly time every automatic box update runs in
 * (apt upgrades + the service restarts they cause, certificate renewals, snap
 * refreshes). The root-owned helper /usr/local/sbin/tgv-update-window owns the
 * systemd drop-ins; this file only asks it. Source + README:
 * utils/scripts/system/update-window/ (Gio 2026-12-09: "the security updates
 * and box updates should all happen around 5am PST").
 */
import { execFile } from "child_process";
import { promisify } from "util";

const execFileP = promisify(execFile);
const HELPER = "/usr/local/sbin/tgv-update-window";

export type UpdatePackage = { name: string; from: string | null; to: string | null };
export type UpdateRun = {
  startedAt: number;
  endedAt: number;
  /** Seconds it waited for the 5am routine, a build, a deploy or a backup to finish. */
  waitedSec: number;
  waitedFor: string | null;
  result: string;
  packages: UpdatePackage[];
  /** Services restarted to pick up the new code. */
  restarted: string[];
  /** Services left on the old code until the next reboot. */
  deferred: string[];
  rebootNeeded: boolean;
};
export type UpdateWindowStatus = {
  installed: boolean;
  /** "HH:MM" Pacific, or null when the packaged (random) schedule is in force. */
  window: string | null;
  default: string;
  bounds: [string, string];
  timezone: string;
  next: Record<string, string | null>;
  snapTimer: string | null;
  automaticReboot: boolean;
  reboot: { needed: boolean; pkgs: string[] };
  runs: UpdateRun[];
};

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** "HH:MM" inside the helper's bounds, or null. The helper checks again as root. */
export function cleanWindow(raw: unknown, bounds: [string, string] = ["03:00", "07:00"]): string | null {
  if (typeof raw !== "string" || !HHMM.test(raw)) return null;
  const m = minutes(raw);
  return m >= minutes(bounds[0]) && m <= minutes(bounds[1]) ? raw : null;
}

export async function readUpdateWindow(): Promise<UpdateWindowStatus> {
  const { stdout } = await execFileP(HELPER, ["status"], { timeout: 15_000, maxBuffer: 4 * 1024 * 1024 });
  return JSON.parse(stdout) as UpdateWindowStatus;
}

/** Moves the window. Reloads timers only; no service is restarted. */
export async function setUpdateWindow(hhmm: string): Promise<void> {
  await execFileP("sudo", ["-n", HELPER, "set", hhmm], { timeout: 30_000 });
}
