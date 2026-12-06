// font_library (t490) — Office's side of the shared typeface library. Same table and same rules as tgv.com's
// src/lib/fonts/fontLibraryStore.ts: every row goes through asLibraryFamily on the way in AND out, so a bad row
// can never reach a picker. Office reads/writes tgv_db directly (its own pool) rather than proxying tgv.com.
import "server-only";
import { pgPool } from "@/lib/pg-pool";
import { FONT_LIBRARY, asLibraryFamily, type LibraryRow } from "@tgv/module-page-editor/editor/helpers/fontLibrary";

type Row = {
  slug: string; family: string; category: string; license: string; note: string; stack: string | null;
  faces: unknown; archived_at: Date | null;
};

export type StaffLibraryEntry = LibraryRow & { source: "catalog" | "library" };

export async function readLibraryRows(includeArchived: boolean): Promise<LibraryRow[]> {
  const q = await pgPool.query<Row>(
    `SELECT slug, family, category, license, note, stack, faces, archived_at FROM public.font_library ${includeArchived ? "" : "WHERE archived_at IS NULL"} ORDER BY created_at`,
  );
  return q.rows
    .map((r) => asLibraryFamily({ ...r, stack: r.stack ?? undefined, archived: !!r.archived_at }))
    .filter((x): x is LibraryRow => !!x);
}

/** The whole library as an operator sees it: the catalog entries (replaced by any row with their slug) + the rows. */
export async function readLibraryForStaff(): Promise<StaffLibraryEntry[]> {
  const rows = await readLibraryRows(true);
  const by = new Map(rows.map((r) => [r.slug, r]));
  const out: StaffLibraryEntry[] = FONT_LIBRARY.map((f) => ({ ...(by.get(f.slug) ?? f), source: "catalog" as const }));
  for (const r of rows) if (!FONT_LIBRARY.some((f) => f.slug === r.slug)) out.push({ ...r, source: "library" });
  return out;
}

export async function upsertLibraryRow(raw: unknown, by: string): Promise<LibraryRow | null> {
  const f = asLibraryFamily(raw);
  if (!f || !f.faces.length) return null;
  await pgPool.query(
    `INSERT INTO public.font_library (slug, family, category, license, note, stack, faces, archived_at, updated_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb, CASE WHEN $8 THEN now() ELSE NULL END, $9)
     ON CONFLICT (slug) DO UPDATE SET family = EXCLUDED.family, category = EXCLUDED.category, license = EXCLUDED.license,
       note = EXCLUDED.note, stack = EXCLUDED.stack, faces = EXCLUDED.faces,
       archived_at = CASE WHEN $8 THEN COALESCE(font_library.archived_at, now()) ELSE NULL END,
       updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [f.slug, f.family, f.category, f.license, f.note, f.stack, JSON.stringify(f.faces), !!f.archived, by],
  );
  return f;
}
