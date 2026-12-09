import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { restartTenantApp } from "@/lib/tenant-apps/tenant-apps.service";

// POST /api/admin/tenant-apps/restart  { slug: string }
//
// Restarts the pm2 process for a tenant app. Operator-visible action —
// recorded in the audit log.
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const body = (await req.json().catch(() => ({}))) as { slug?: string };
  const slug = body.slug?.trim();
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });

  const result = await restartTenantApp(slug, auth.username);
  if ("reason" in result) {
    return NextResponse.json({ error: result.error }, { status: result.reason === "not_found" ? 404 : 500 });
  }
  return NextResponse.json({ ok: true });
}
