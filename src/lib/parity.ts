// The parity orchestrator's ledger, for Office's Parity panel (Gio 2026-12-06). Written by
// utils/scripts/parity/parity.py (daemon + nightly) at /srv/refusion-core/data/parity/ledger.json;
// TGV_PARITY_DIR overrides. Office never writes the ledger: its buttons drop a request file in requests/,
// which the daemon applies within ~20 s (same verbs as the alert's Fix now / Snooze).
import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export const PARITY_DIR = process.env.TGV_PARITY_DIR || "/srv/refusion-core/data/parity";

export type ParityState = "open" | "snoozed" | "fixing" | "resolved";
export type ParityTask = {
  id: string; platform: "mobile" | "desktop"; lane: string; key: string; label: string; where: string;
  state: ParityState; created: string; updated?: string; snoozeUntil?: number; score: number | null; urgent: boolean;
  newFeature?: boolean; reasons: string[];
  commits: Array<{ repo: string; sha: string; subject: string; at: string }>;
  history: Array<{ at: string; what: string }>;
};
export type ParityScore = { pct: number; worst: string | null; note: string | null; commit: string | null; at: string };
export type ParityLedger = {
  updatedAt?: string;
  tasks: Record<string, ParityTask>;
  alerts: Record<string, { id: string; tasks: string[]; sent: string; state: string; title: string; answer?: string; by?: string }>;
  scores: Record<string, Record<string, ParityScore>>;
  matrix?: { ok: boolean | null; line: string; at: string };
  registryKeys?: string[];
};
export type ParityAction = "fix" | "snooze" | "resolve" | "reopen";

export async function readLedger(): Promise<ParityLedger> {
  try {
    return JSON.parse(await fs.readFile(path.join(PARITY_DIR, "ledger.json"), "utf8")) as ParityLedger;
  } catch {
    return { tasks: {}, alerts: {}, scores: {} };
  }
}

export async function readRuns(n = 30): Promise<Array<Record<string, unknown>>> {
  try {
    const lines = (await fs.readFile(path.join(PARITY_DIR, "runs.jsonl"), "utf8")).trim().split("\n").slice(-n);
    return lines.flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }).reverse();
  } catch {
    return [];
  }
}

const ID = /^(mobile|desktop):[a-z0-9_-]{1,80}$|^all$/;
export async function requestAction(action: ParityAction, ids: string[], dur: string | undefined, by: string): Promise<boolean> {
  const clean = ids.filter((x) => ID.test(x)).slice(0, 200);
  if (!clean.length) return false;
  const dir = path.join(PARITY_DIR, "requests");
  await fs.mkdir(dir, { recursive: true });
  const f = path.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`);
  await fs.writeFile(f, JSON.stringify({ action, ids: clean, dur: ["1h", "1d", "1w"].includes(dur ?? "") ? dur : undefined, by }));
  return true;
}
