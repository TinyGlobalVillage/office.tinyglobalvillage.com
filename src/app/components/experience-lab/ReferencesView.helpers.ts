import { EXTRACTION_LENSES } from "@tgv/module-page-editor/editor/experience/index";

export type RefKind = "link" | "upload" | "text";
export type RefData = { kind: RefKind; source: string; notes: string; assetId?: string; lenses: Record<string, string>; rules: string[] };

export const blank = (): RefData => ({ kind: "link", source: "", notes: "", lenses: {}, rules: [] });
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function referenceText(title: string, d: RefData): string {
  const lenses = EXTRACTION_LENSES.filter((l) => d.lenses[l.id]?.trim()).map((l) => `${l.name}: ${d.lenses[l.id].trim()}`);
  const rules = d.rules.filter((r) => r.trim()).map((r, i) => `${i + 1}. ${r.trim()}`);
  return [
    `REFERENCE — ${title || "Untitled"}`,
    d.kind === "link" && d.source ? d.source : null,
    "", ...(lenses.length ? ["LENSES", ...lenses, ""] : []),
    "DESIGN RULES", ...(rules.length ? rules : ["(none yet)"]),
  ].filter((l) => l !== null).join("\n");
}
