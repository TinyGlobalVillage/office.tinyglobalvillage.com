import type { PageRef } from "./MigrationReviewModal.types";

export const slugOfPage = (p: PageRef): string => (typeof p === "string" ? p : p.slug ?? "");
/** "home · pass · d 96% t 91% m 88%" — the page's verdict and per-device fidelity. */
export function pageLabel(p: PageRef): string {
  if (typeof p === "string") return p;
  const pct = (n?: number) => (typeof n === "number" ? `${Math.round(n * 100)}%` : "–");
  const f = p.faces;
  const faces = f ? ` · d ${pct(f.desktop)} t ${pct(f.tablet)} m ${pct(f.mobile)}` : "";
  const verdict = p.pass === undefined ? "" : p.pass ? " · pass" : " · FAIL";
  return `${p.slug ?? "?"}${verdict}${faces}`;
}
export const fmtFidelity = (f: number | null | undefined) =>
  typeof f === "number" ? `${Math.round(f <= 1 ? f * 100 : f)}%` : "—";

/** The original page's URL: the source origin + the page's slug (the slug "/" or "" is the home page). */
export function originalUrl(source: string | undefined, slug: string): string | null {
  if (!source) return null;
  try {
    const u = new URL(source);
    const clean = slug.replace(/^\/+/, "");
    return clean && clean !== "home" ? new URL(`/${clean}`, u.origin).toString() : u.toString();
  } catch {
    return null;
  }
}
