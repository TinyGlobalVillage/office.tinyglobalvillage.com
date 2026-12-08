// The cross-member leak gate, for Office's Leak Gate panel (Gio 2026-12-07: "before beta all checks and
// balances are made to ensure that my data isn't going to leak into a stranger's dashboard"). Written by
// utils/scripts/leak-audit/run.sh at /srv/refusion-core/data/leak-audit/status.json; TGV_LEAK_AUDIT_DIR
// overrides. Office never runs the checks itself: "Run again" drops a request file that the box's
// tgv-leak-audit.path unit picks up (the run needs a workshop dev server and the postgres account).
import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export const LEAK_DIR = process.env.TGV_LEAK_AUDIT_DIR || "/srv/refusion-core/data/leak-audit";

export type LeakItem = { status: "fail" | "check" | "expected" | "info" | "minor"; title: string; detail: string };
export type LeakCheck = {
  id: "two-stranger" | "database-workshop" | "database-live" | "database-lock" | "route-sweep" | "findings";
  label: string;
  status: "pass" | "warn" | "fail" | "error" | "skipped";
  headline: string;
  numbers: Record<string, number>;
  items: LeakItem[];
  coverage?: Array<{ surface: string; kinds: number; exercised: number; leaks: number; proven: boolean }>;
  gaps?: Array<{ surface: string; kind: string; probe: string; detail: string }>;
  publicByDesign?: Array<{ surface: string; kind: string; probe: string; detail: string }>;
};
export type LeakStatus = {
  verdict: "pass" | "warn" | "fail";
  beta: "clear" | "held";
  headline: string;
  startedAt: string;
  finishedAt: string;
  by: string;
  checks: LeakCheck[];
  history: Array<{ at: string; verdict: string; by: string; checks: Record<string, string> }>;
};

export async function readLeakStatus(): Promise<{ status: LeakStatus | null; running: { startedAt: string; by: string } | null; requested: boolean }> {
  const read = async <T,>(name: string): Promise<T | null> => {
    try { return JSON.parse(await fs.readFile(path.join(LEAK_DIR, name), "utf8")) as T; } catch { return null; }
  };
  const requested = await fs.stat(path.join(LEAK_DIR, "request")).then(() => true, () => false);
  return { status: await read<LeakStatus>("status.json"), running: await read("running.json"), requested };
}

/** Ask the box for a fresh run. False when the state folder is not writable (the unit is not installed). */
export async function requestLeakRun(by: string): Promise<boolean> {
  try {
    await fs.mkdir(LEAK_DIR, { recursive: true });
    await fs.writeFile(path.join(LEAK_DIR, "request"), `${by}\n`);
    return true;
  } catch {
    return false;
  }
}
