// Governance → Duplicates — the shapes the de-dup engine sends (utils/scripts/governance/dedup.py) and what a ruling is called.
import type { GlowColor } from "@/app/theme";

/** One styled declaration, drawable: its real CSS, scoped to `.dd-x`. */
export type Piece = {
  id: string; name: string; path: string; line: number; css: string; tag: string; props: string[]; needs: string[];
  scope: { night: Record<string, string>; day: Record<string, string> } | null;
};
export type Atom = Piece & { label: string; importPath: string | null; uses: number; usedIn: string[]; look: string; apart?: string[] };

export type Verdict = "use_atom" | "variant" | "promote" | "keep";
export type CardState = "todo" | "open" | "kept" | "done";
export type Ruling = { verdict: Verdict; atom: string | null; atom_label: string | null; note: string | null; by: string; at: string; left: number; logId: string };
/** The copies of one look on one surface: what a person rules on. */
export type Card = {
  id: string; look: string; surface: string; name: string; names: string[]; copies: number; variants: number; looks: Piece[];
  usedIn: string[]; uses: number; props: string[]; needs: string[]; members: { path: string; line: number; name: string; uses: number }[];
  differs: { prop: string; here: string | null; atom: string | null }[]; state: CardState; fresh: number; ruling: Ruling | null;
};
export type Group = { family: string; id: string; label: string; exact: boolean; atoms: Atom[]; cards: Card[]; pick: { id: string; label: string; look: string }[] };
export type QueueLook = {
  id: string; label: string; cards: number; copies: number; todo: number; open: number; kept: number; atom: string | null; exact: boolean;
  surfaces: Record<string, number>;
};
export type Queue = {
  family: string; families: { key: string; label: string; cards: number; todo: number }[]; groups: QueueLook[];
  counts: Record<CardState, number>; surfaces: { key: string; copies: number }[]; atoms: number; canDecide: boolean;
  scan: { at: string | null; items: number; seconds: number; failed: number; stale: boolean; running: boolean; never: boolean;
    /** Why the last read failed, until one succeeds. */
    error: string | null };
};
export type Finished = {
  rulings: { id: string; look: string; surface: string; verdict: Verdict; atom_label: string | null; note: string | null; by: string; at: string; name: string;
    members: { path: string; line: number; name: string }[]; css: string | null; logId: string; tag: string }[];
};

export const VERDICT: Record<Verdict, { label: string; glow: GlowColor; done: string }> = {
  use_atom: { label: "Use atom", glow: "green", done: "Use" },
  variant: { label: "Make variant", glow: "cyan", done: "A variant of" },
  promote: { label: "Promote to library", glow: "gold", done: "Promote to the library" },
  keep: { label: "Keep", glow: "violet", done: "Kept" },
};
export const SHOW: { key: CardState | "all"; label: string; glow: GlowColor }[] = [
  { key: "todo", label: "To rule", glow: "gold" },
  { key: "open", label: "With the lanes", glow: "orange" },
  { key: "kept", label: "Kept", glow: "violet" },
  { key: "done", label: "Done", glow: "cyan" },
  { key: "all", label: "All", glow: "pink" },
];
/** "all" in the address bar = every surface. */
export const EVERYWHERE = "all";
