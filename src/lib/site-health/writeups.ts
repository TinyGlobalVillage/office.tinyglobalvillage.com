// Outage write-ups — shared shapes (no node imports). Stored and validated by mono
// utils/scripts/site-health/outage-writeups.mjs (README beside it): one file per write-up plus an
// index. The server side is ./writeups-state.ts.
export type WriteupStatus = "open" | "draft" | "done";
export type WriteupRow = {
  id: string; title: string; site: string;
  startedAt: number | null; endedAt: number | null;
  status: WriteupStatus; done: boolean; source: "person" | "alert" | "seed";
  createdAt: number; updatedAt: number;
};
export type Writeup = Omit<WriteupRow, "status"> & {
  affected: string; whatHappened: string; why: string; fix: string; owner: string;
  causeProven: boolean | null;
  counts: { errors: number; requests: number } | null;
  paths: { path: string; status: number; count: number }[];
  updatedBy?: string;
};
/** What a person may write. Lengths are checked again by the script. */
export type WriteupInput = {
  id?: string;
  title?: string; site?: string; affected?: string; whatHappened?: string; why?: string; fix?: string; owner?: string;
  startedAt?: number | null; endedAt?: number | null;
  done?: boolean; causeProven?: boolean | null;
};
export const WRITEUP_ID = /^[a-z0-9][a-z0-9-]{4,59}$/;
const TEXT = ["title", "site", "affected", "whatHappened", "why", "fix", "owner"] as const;
const LIMIT: Record<string, number> = { title: 140, site: 200, owner: 80 };

/** Validate a POST body into a WriteupInput, or say why not. */
export function parseWriteupInput(body: unknown): WriteupInput | string {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const out: WriteupInput = {};
  if (o.id !== undefined) { if (typeof o.id !== "string" || !WRITEUP_ID.test(o.id)) return "That is not a write-up."; out.id = o.id; }
  for (const k of TEXT) if (o[k] !== undefined) {
    if (typeof o[k] !== "string") return "Text expected.";
    if ((o[k] as string).length > (LIMIT[k] ?? 4000)) return `Too long: at most ${LIMIT[k] ?? 4000} characters.`;
    out[k] = o[k] as string;
  }
  for (const k of ["startedAt", "endedAt"] as const) if (o[k] !== undefined) {
    if (o[k] !== null && (typeof o[k] !== "number" || !Number.isFinite(o[k]))) return "A time is expected.";
    out[k] = o[k] as number | null;
  }
  if (o.done !== undefined) { if (typeof o.done !== "boolean") return "Done is yes or no."; out.done = o.done; }
  if (o.causeProven !== undefined) { if (o.causeProven !== null && typeof o.causeProven !== "boolean") return "Proven is yes, no or not said."; out.causeProven = o.causeProven as boolean | null; }
  if (!out.id && !out.title?.trim()) return "A write-up needs a title.";
  return out;
}
