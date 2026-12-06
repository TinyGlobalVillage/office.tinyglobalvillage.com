// GET /api/admin/paint/sites            → { ok, sites, me: { role } }  every site with pages, painted + Looks counts
// GET /api/admin/paint/sites?site=<sub> → { ok, items, looks, truncated } that tenant's paint (instance + default) + Looks
// Read-only (t338 P6): Office views villagers' paint, it never edits it. TGV staff only.
import { NextResponse, type NextRequest } from "next/server";
import { requireTgvStaff } from "@/lib/tgv-staff";
import { listPaintSites, readTenantPaint } from "@/lib/paint/paintLooksStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SITE_RE = /^[a-z0-9][a-z0-9.-]{0,62}$/i;

export async function GET(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  const site = req.nextUrl.searchParams.get("site");
  if (site) {
    if (!SITE_RE.test(site)) return NextResponse.json({ ok: false, error: "bad site" }, { status: 400 });
    return NextResponse.json({ ok: true, ...(await readTenantPaint(site)) });
  }
  return NextResponse.json({ ok: true, sites: await listPaintSites(), me: { role: who.role } });
}
