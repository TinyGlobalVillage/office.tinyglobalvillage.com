// The parity orchestrator's ledger, for Office's Parity panel (Gio 2026-12-06). Written by
// utils/scripts/parity/parity.py (daemon + nightly) at /srv/refusion-core/data/parity/ledger.json;
// TGV_PARITY_DIR overrides. Office never writes the ledger: its buttons drop a request file in requests/,
// which the daemon applies within ~20 s (same verbs as the alert's Fix now / Snooze).
import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

export const PARITY_DIR = process.env.TGV_PARITY_DIR || "/srv/refusion-core/data/parity";

export type ParityState = "open" | "snoozed" | "fixing" | "resolved";
export type ParityPlatform = "web" | "mobile" | "desktop";
export type ParityTask = {
  id: string; platform: ParityPlatform; lane: string; key: string; label: string; where: string;
  state: ParityState; created: string; updated?: string; snoozeUntil?: number; score: number | null; urgent: boolean;
  newFeature?: boolean; reasons: string[]; map?: { cols: string[]; at: string };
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
export type MapAction = "approve" | "unapprove" | "shoot";

// ── The screen map (Gio 2026-12-09): every screen a row, eight kinds of device the columns, four checks per cell.
// Written by utils/scripts/parity/checks.mjs as map.json; pictures under shots/<column>/ and baselines/<column>/.
export type CheckState = "pass" | "fail" | "none" | "look";
export type CellState = "ok" | "warn" | "bad" | "stale" | "none" | "na";
export type MapFinding = { kind: string; what?: string; text: string; by?: string };
export type MapCell = {
  state: CellState; at?: string | null; device?: string | null; note?: string; shot?: boolean; stale?: boolean; waived?: number;
  approved?: { at: string; by: string; was?: number } | null;
  checks?: {
    parts: { s: CheckState; why?: string; of?: number; nMissing?: number; against?: string; missing?: MapFinding[] };
    fits: { s: CheckState; why?: string; n?: number; findings?: MapFinding[] };
    looks: { s: CheckState; why?: string; pct?: number; worst?: string; accepted?: boolean; was?: number };
    fresh: { s: CheckState; why?: string; commit?: string | null };
    /** Draw once: the phone app's pane laid over the phone browser's. Only on rows drawn once. */
    same?: { s: CheckState; why?: string; pct?: number; worst?: string; against?: string };
  };
  devices?: Record<string, MapCell>;
};
export type MapColumn = { id: string; label: string; sub: string; size: string; rig: string; engine: string; reference: string | null; platform: ParityPlatform; lane: string | null; devices?: string[]; holdsInstall?: boolean };
export type MapRow = { id: string; kind: string; label: string; group: string; parent?: string; needs?: string[]; drawn?: "once" | "separately"; path?: string; component?: string; cells: Record<string, MapCell> };
export type ScreenMap = {
  at: string; screensAt: string | null; codeMapAt: string | null; looks: number; same?: number;
  drawnOnce?: { build: string | null; rows: string[]; listed: string[] } | null;
  columns: MapColumn[]; rows: MapRow[];
  summary: Record<string, Record<CellState, number>>;
  coverage: { mapped: number; total: number; unmapped: number; pct: number; byKind: Record<string, number> };
  unmapped: Array<{ name: string; path: string; kind: string; row?: string; why: string }>;
  installHold: Record<string, { hold: boolean; cells: Array<{ row: string; label: string; device?: string; findings: MapFinding[] }> }>;
};

/** map.json without the checks' own cache keys. null until the first run. */
export async function readMap(): Promise<ScreenMap | null> {
  try {
    const raw = await fs.readFile(path.join(PARITY_DIR, "map.json"), "utf8");
    return JSON.parse(raw, (k, v) => (k === "sig" ? undefined : v)) as ScreenMap;
  } catch {
    return null;
  }
}

const SAFE = /^[A-Za-z0-9_.-]{1,90}(@[A-Za-z0-9_.-]{1,40})?$/;
/** The picture of one cell: the latest shot, or the approved one. null when the names are not plain or it is not there. */
export async function readShot(column: string, row: string, which: "shot" | "approved"): Promise<Buffer | null> {
  if (!/^[a-z0-9-]{1,40}$/.test(column) || !SAFE.test(row) || row.includes("..")) return null;
  const dir = path.join(PARITY_DIR, which === "approved" ? "baselines" : "shots", column);
  // A rig may name a desktop window by its bare key ("landing" for the row "window-landing").
  for (const name of [row, row.replace(/^window-/, "")]) {
    try {
      return await fs.readFile(path.join(dir, `${name}.png`));
    } catch {
      /* try the next name */
    }
  }
  return null;
}

/** Approve / un-approve a cell's picture ("column:row"), or shoot rows now. Same request seam as the task buttons. */
export async function requestMapAction(action: MapAction, ids: string[], by: string): Promise<boolean> {
  const ok = action === "shoot" ? /^[A-Za-z0-9_.-]{1,90}$/ : /^[a-z0-9-]{1,40}:[A-Za-z0-9_.-]{1,90}$/;
  const clean = ids.filter((x) => ok.test(x)).slice(0, 200);
  if (!clean.length) return false;
  const dir = path.join(PARITY_DIR, "requests");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`), JSON.stringify({ action, ids: clean, by }));
  return true;
}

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

const ID = /^(web|mobile|desktop):[a-z0-9_-]{1,80}$|^all$/;
export async function requestAction(action: ParityAction, ids: string[], dur: string | undefined, by: string, reason?: string): Promise<boolean> {
  const clean = ids.filter((x) => ID.test(x)).slice(0, 200);
  if (!clean.length) return false;
  const dir = path.join(PARITY_DIR, "requests");
  await fs.mkdir(dir, { recursive: true });
  const f = path.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`);
  await fs.writeFile(f, JSON.stringify({ action, ids: clean, dur: ["1h", "1d", "1w"].includes(dur ?? "") ? dur : undefined, by, reason: reason?.trim().slice(0, 500) || undefined }));
  return true;
}
