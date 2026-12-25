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
export type View = { q: string; kind: string; app: string; lane: string };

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

export const EMPTY: View = { q: "", kind: "", app: "", lane: "" };
export function parseView(raw: string | null): View {
  const p = new URLSearchParams(raw ?? "");
  return { q: p.get("q") ?? "", kind: p.get("kind") ?? "", app: p.get("app") ?? "", lane: p.get("lane") ?? "" };
}
export function viewString(v: View): string | null {
  const p = new URLSearchParams();
  (Object.keys(v) as (keyof View)[]).forEach((k) => { if (v[k]) p.set(k, v[k]); });
  return p.toString() || null;
}
