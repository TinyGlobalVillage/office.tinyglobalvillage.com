// System Atlas — published PageModel use of a reusable part. Content is not returned;
// only stable section/block ids and public page coordinates are shown to Office staff.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { pgPool } from "@/lib/pg-pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PageRow = { site: string; slug: string; lang: string; kind: string; model_json: unknown };
type Usage = { type: string; occurrence: string; section: number };

function refsFromModel(raw: unknown): Usage[] {
  if (!raw || typeof raw !== "object") return [];
  const model = raw as { sections?: unknown };
  if (!Array.isArray(model.sections)) return [];
  const refs: Usage[] = [];
  const walkLayer = (node: unknown, section: number, trail: string) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach((child, i) => walkLayer(child, section, `${trail}.${i}`)); return; }
    const row = node as Record<string, unknown>;
    if (row.type === "block" && row.blockRef && typeof row.blockRef === "object") {
      const type = (row.blockRef as Record<string, unknown>).type;
      if (typeof type === "string") refs.push({ type, occurrence: `${trail} · blockRef`, section });
    }
    if (Array.isArray(row.children)) row.children.forEach((child, i) => walkLayer(child, section, `${trail}.children.${i}`));
  };
  model.sections.forEach((value, i) => {
    if (!value || typeof value !== "object") return;
    const section = value as Record<string, unknown>;
    if (typeof section.type === "string") refs.push({ type: section.type, occurrence: "section", section: i });
    if (Array.isArray(section.layers)) section.layers.forEach((layer, j) => walkLayer(layer, i, `layers.${j}`));
  });
  return refs;
}

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const rawId = (req.nextUrl.searchParams.get("id") ?? "").trim();
  const id = rawId.slice(0, 120);
  if (rawId && !/^[a-zA-Z0-9_./:-]+$/.test(id)) {
    return NextResponse.json({ ok: false, error: "invalid_id" }, { status: 400 });
  }
  try {
    const result = await pgPool.query<PageRow>(`
      SELECT p.site, p.slug, p.lang, p.kind, p.model_json
        FROM public.page_models p
       WHERE p.mode = 'published'
         AND p.user_id IS NULL
         AND p.deleted_at IS NULL
         AND p.is_public = true
         AND (
           p.site = 'main'
           OR EXISTS (
             SELECT 1 FROM public.villager_sites s
              WHERE s.subdomain = p.site AND s.env = 'live' AND s.deploy_status = 'live'
                AND s.refunded_at IS NULL AND (s.reserved_until IS NULL OR s.reserved_until > now())
           )
         )
       ORDER BY p.site, p.slug, p.lang
    `);
    const pages = result.rows.map((row) => ({ ...row, refs: refsFromModel(row.model_json) }));
    if (id) {
      const matches = pages.flatMap((page) => page.refs.filter((ref) => ref.type === id).map((ref) => ({
        site: page.site, slug: page.slug, lang: page.lang, pageKind: page.kind,
        type: ref.type, occurrence: ref.occurrence, section: ref.section,
      })));
      const bySite = new Map<string, number>();
      for (const page of matches) bySite.set(page.site, (bySite.get(page.site) ?? 0) + 1);
      return NextResponse.json({ ok: true, id, total: matches.length, pages: matches, by_site: [...bySite].map(([site, count]) => ({ site, count })) });
    }
    const counts = new Map<string, { occurrences: number; pages: Set<string>; sites: Set<string> }>();
    for (const page of pages) for (const ref of page.refs) {
      const cell = counts.get(ref.type) ?? { occurrences: 0, pages: new Set<string>(), sites: new Set<string>() };
      cell.occurrences += 1; cell.pages.add(`${page.site}/${page.slug}/${page.lang}`); cell.sites.add(page.site); counts.set(ref.type, cell);
    }
    const types = [...counts].map(([type, cell]) => ({ type, occurrences: cell.occurrences, pages: cell.pages.size, sites: cell.sites.size }))
      .sort((a, b) => b.occurrences - a.occurrences || a.type.localeCompare(b.type));
    return NextResponse.json({ ok: true, pages_scanned: pages.length, types });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
