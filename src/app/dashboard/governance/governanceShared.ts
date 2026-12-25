// Governance — the shapes the engine sends (utils/scripts/governance/README.md), the page's view, and its two calls.
import type { GlowColor } from "@/app/theme";

export type Section = { level: number; title: string; anchor: string; line: number; about: string };
export type Version = { sha: string; at: string; by: string | null; what: string };
export type Doc = { path: string; text: string; base: string; sections: Section[]; version: Version | null; canDecide?: boolean };
export type RuleFile = { path: string; name: string; title: string; role: "doc" | "rule" | "startup"; bytes: number; changedAt: string };

export type Action = "edit" | "ratify" | "trial" | "reject" | "send_back" | "comment" | "assign" | "reopen" | "false_alarm" | "done" | "keep" | "release";
export type Status = "review" | "open" | "sent_back" | "held" | "rejected" | "ratified" | "false_alarm" | "done" | "info";
export type EntryType = "law" | "flag" | "exception" | "lane" | "doc" | "deploy";
export type Entry = {
  id: string; type: EntryType; title: string; body: string; section: string | null; status: Status;
  lane: string | null; assignee: string | null; by: string | null; at: string; decidedBy: string | null; decidedAt: string | null;
  trialUntil: string | null; reverseBy: string | null; reverseTo: string | null; comments: number; actions: Action[];
  source: { path?: string; line?: number; old?: string; oldLine?: number } | null;
  history?: { action: string; text: string | null; by: string; at: string }[];
};
export type Log = { entries: Entry[]; counts: Partial<Record<Status, number>>; sites: string[]; canDecide: boolean };

export type LaneAction = "update" | "ask" | "stop" | "resume" | "reboot";
export type Lane = {
  lane: string; agent: string | null; state: "working" | "idle" | "stopped" | "off"; current: boolean | null; user: string | null;
  waiting: boolean; canStop: boolean; canType: boolean;
  ack: { text: string; at: string } | null;
  last: { action: string; ok: boolean; text: string; at: string; by: string } | null;
  check: { at: string; open: number; new: number; fixed: number } | null;
  running: { action: string; at: string } | null;
};

export const STATUS: Record<Status, { label: string; glow: GlowColor }> = {
  review: { label: "To decide", glow: "gold" },
  held: { label: "On hold", glow: "red" },
  open: { label: "Being fixed", glow: "orange" },
  sent_back: { label: "Sent back", glow: "orange" },
  rejected: { label: "Rejected", glow: "red" },
  ratified: { label: "Ratified", glow: "green" },
  false_alarm: { label: "False alarm", glow: "violet" },
  done: { label: "Done", glow: "cyan" },
  info: { label: "Recorded", glow: "violet" },
};
export const TYPE: Record<EntryType, string> = { law: "Law", flag: "Flag", exception: "Exception", lane: "Lane", doc: "Doc", deploy: "Deploy hold" };

/** The Log's groups, in the order a person works through them. */
export const GROUPS: { key: string; label: string; glow: GlowColor; has: Status[] }[] = [
  { key: "decide", label: "Needs you", glow: "gold", has: ["review", "held"] },
  { key: "fixing", label: "With the lanes", glow: "orange", has: ["open", "sent_back", "rejected"] },
  { key: "ratified", label: "Ratified", glow: "green", has: ["ratified"] },
  { key: "closed", label: "Closed", glow: "cyan", has: ["done", "false_alarm"] },
  { key: "record", label: "Record", glow: "violet", has: ["info"] },
];
/** Rejected code is a job for its lane; a rejected or removed law is simply closed. */
export const groupOf = (e: Entry): string | undefined =>
  e.status === "rejected" && e.type === "law" ? "closed" : GROUPS.find((g) => g.has.includes(e.status))?.key;

/** A lane that never reported back (the box restarted mid-way) stops showing as busy after this. */
const BUSY_MS = 3 * 60_000;
export const isBusy = (l: Lane) => !!l.running && Date.now() - new Date(l.running.at).getTime() < BUSY_MS;

export type Tab = "contents" | "doc" | "files" | "log";
/** at = the doc's section · file = the open rule file · group/type/lane/days/id = the Log's filters. */
export type View = { tab: Tab; at: string; file: string; group: string; type: string; lane: string; days: string; id: string };
const TABS: Tab[] = ["contents", "doc", "files", "log"];
const START: View = { tab: "contents", at: "", file: "", group: "decide", type: "", lane: "", days: "", id: "" };
export function parseView(raw: string | null): View {
  const p = new URLSearchParams(raw ?? "");
  const v = { ...START };
  (Object.keys(START) as (keyof View)[]).forEach((k) => { const x = p.get(k); if (x !== null) (v as Record<string, string>)[k] = x; });
  if (!TABS.includes(v.tab)) v.tab = "contents";
  return v;
}
export function viewString(v: View): string | null {
  const p = new URLSearchParams();
  (Object.keys(START) as (keyof View)[]).forEach((k) => { if (v[k] !== START[k]) p.set(k, v[k]); });
  return p.toString() || null;
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const j = await (await fetch(url, { cache: "no-store", ...init })).json().catch(() => null);
  if (!j?.ok) throw new Error(j?.error ?? "Governance is not answering");
  return j as T;
}
export const getGov = <T>(view: string, params: Record<string, string> = {}) => call<T>(`/api/governance?${new URLSearchParams({ view, ...params })}`);
export const postGov = <T = { ok: true }>(body: Record<string, unknown>) =>
  call<T>("/api/governance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
