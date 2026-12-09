import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { deprovisionTenantApp } from "@/lib/tenant-apps/tenant-apps.service";

// POST /api/admin/tenant-apps/deprovision  { slug: string, finalize?: boolean }
//
// Soft-delete by default: pm2 stop + status='deprovisioning'. With finalize=true,
// fully tears down (pm2 delete + nginx rm + clients/<slug>/ rm + DB row delete).
// finalize requires the row to already be in 'deprovisioning' state — two-step
// gate prevents accidental nuke.
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const body = (await req.json().catch(() => ({}))) as {
    slug?: string;
    finalize?: boolean;
  };
  const slug = body.slug?.trim();
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });

  const result = await deprovisionTenantApp(slug, body.finalize, auth.username);
  if ("reason" in result) {
    return NextResponse.json({ error: result.error }, { status: result.reason === "not_found" ? 404 : 500 });
  }
  return NextResponse.json({ ok: true });
}
