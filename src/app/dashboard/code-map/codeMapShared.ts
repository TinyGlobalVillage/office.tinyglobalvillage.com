// Code Map — shared shapes and the one grouping of kinds the page is organised around
// (sidebar, overview and row colours all read it). API: /api/code-map/*.
import type { GlowColor } from "@/app/theme";

export type Entry = {
  sid: string; kind: string; name: string; app: string; path: string; line: number; descr: string;
  lane: string | null; lanes: string[]; human: string | null; human_by: string | null; human_at: string | null;
  artifact?: { url?: string | null; verdict?: string | null; reasons?: string[]; category?: string | null; author?: string | null; updated?: string | null } | null; // kind "artifact" rows only
};
export type Facets = {
  apps: { app: string; count: number }[];
  kinds: { kind: string; count: number }[];
  lanes: { lane: string; files: number; entries: number }[];
  meta: Record<string, string>;
  described: number;
};
/** `log` = the reuse log is open, on that status ("all" = every status). */
export type View = { q: string; kind: string; app: string; lane: string; log: string };

/** One line of the reuse log: code a lane kept although it matches code that exists (code-map/reuse.py). */
export type ReuseStatus = "pending" | "approved" | "rejected" | "cleaned";
export type ReuseEntry = {
  id: string; kind: "copy" | "name"; new_path: string; new_line: number; new_name: string | null;
  old_path: string; old_line: number; lines: number; others: string[]; lane: string | null;
  reason: string | null; reason_by: string | null; note: string | null; status: ReuseStatus;
  created_at: string; decided_by: string | null; decided_at: string | null;
};
export type ReuseLog = { entries: ReuseEntry[]; counts: Partial<Record<ReuseStatus, number>>; canDecide: boolean };
export const REUSE_STATUSES: { status: ReuseStatus; label: string; glow: GlowColor }[] = [
  { status: "pending", label: "To review", glow: "gold" },
  { status: "rejected", label: "To clean up", glow: "red" },
  { status: "approved", label: "Approved", glow: "green" },
  { status: "cleaned", label: "Cleaned up", glow: "cyan" },
];

export type KindGroup = { title: string; blurb: string; glow: GlowColor; kinds: { kind: string; label: string }[] };

/** What a person looks for, in the order they tend to look for it. */
export const KIND_GROUPS: KindGroup[] = [
  { title: "Screens", blurb: "What people open, and what those screens call.", glow: "green",
    kinds: [{ kind: "page", label: "Pages" }, { kind: "api", label: "API routes" }] },
  { title: "Building blocks", blurb: "The pieces screens are made of.", glow: "pink",
    kinds: [{ kind: "component", label: "Components" }, { kind: "hook", label: "Hooks" }, { kind: "function", label: "Functions" }, { kind: "type", label: "Types" }] },
  { title: "Data & tools", blurb: "Where data is kept, and what we run.", glow: "gold",
    kinds: [{ kind: "table", label: "Tables" }, { kind: "package", label: "Packages" }, { kind: "script", label: "Scripts" }] },
  { title: "Our words", blurb: "Names, rules and notes we wrote.", glow: "orange",
    kinds: [{ kind: "vocab", label: "Vocabulary" }, { kind: "procedure", label: "Procedures" }, { kind: "doc", label: "Docs" }, { kind: "breadcrumb", label: "Breadcrumbs" }] },
  { title: "Artifacts", blurb: "Saved Claude pages, checked against the house style.", glow: "cyan",
    kinds: [{ kind: "artifact", label: "Artifacts" }] },
];

const GLOW: Record<string, GlowColor> = { class: "pink", interface: "pink", enum: "pink", export: "gold", const: "pink", styled: "pink", section: "orange", file: "violet" };
KIND_GROUPS.forEach((g) => g.kinds.forEach((k) => { GLOW[k.kind] = g.glow; }));
export const kindGlow = (kind: string): GlowColor => GLOW[kind] ?? "violet";

const LABEL: Record<string, string> = {};
KIND_GROUPS.forEach((g) => g.kinds.forEach((k) => { LABEL[k.kind] = k.label; }));
export const kindLabel = (kind: string): string => LABEL[kind] ?? kind;

export const EMPTY: View = { q: "", kind: "", app: "", lane: "", log: "" };
export function parseView(raw: string | null): View {
  const p = new URLSearchParams(raw ?? "");
  return { q: p.get("q") ?? "", kind: p.get("kind") ?? "", app: p.get("app") ?? "", lane: p.get("lane") ?? "", log: p.get("log") ?? "" };
}
export function viewString(v: View): string | null {
  const p = new URLSearchParams();
  (Object.keys(v) as (keyof View)[]).forEach((k) => { if (v[k]) p.set(k, v[k]); });
  return p.toString() || null;
}
