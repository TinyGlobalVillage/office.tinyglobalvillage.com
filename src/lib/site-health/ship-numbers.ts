// How changes went — five numbers per app for the last 7 days (shared shapes; no node imports).
// Counted by mono utils/scripts/weekly-note/ship-numbers.mjs; exact definitions in its README.
// The server side is ./ship-numbers-state.ts.
export type ShipCause = { kind: string; label: string; count: number };
export type ShipApp = {
  app: string; days: number;
  shipped: number;
  toLiveMin: number | null; toLiveCounted: number;
  runs: number; staged: number; stagedLive: number;
  failed: number; failedBuilds: number; failedDeploys: number; refused: number; held: number;
  topCause: ShipCause | null; causes: ShipCause[];
  recoverMin: number | null; recoverCounted: number;
  wasted: number;
};
export type ShipNumbers = { at: number; from: number; days: number; apps: ShipApp[] };
