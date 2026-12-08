// Pure helpers for the dashboard copy canon (Office writes, tgv.com reads). Moved out of
// api/admin/dashboard-copy/route.ts verbatim (t359, split-rules R7/R4).
import { COPY_SPEC_BY_KEY } from "@tgv/module-component-library/helpers/dashboardCopy/registry";

export function rowsOf<T>(r: unknown): T[] {
  return ((r as { rows?: T[] })?.rows ?? (Array.isArray(r) ? (r as T[]) : [])) as T[];
}

/** BCP-47-ish, lowercased, primary subtag only — the same normalisation tgv.com reads with. */
export function normLang(v: unknown): string {
  const s = String(v ?? "").trim().toLowerCase();
  if (!/^[a-z]{2,8}(-[a-z0-9]{2,8})*$/.test(s)) return "";
  return s.split("-")[0];
}

export function knownField(modalKey: string, fieldKey: string): boolean {
  return !!COPY_SPEC_BY_KEY[modalKey]?.fields.some((f) => f.key === fieldKey);
}
