import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { adoptTenantApp } from "@/lib/tenant-apps/tenant-apps.service";

// POST /api/admin/tenant-apps/adopt  { pm2Name, hostname, slug? }
//
// Promotes a drifting pm2 app into the tenant_apps registry. Reads the live
// cwd + port from `pm2 jlist`, then INSERTs a tenant_apps row. If the live
// port is < 3101 (tenant floor), the caller must rerun the app on a reassigned
// port — adopt itself only registers the existing state.
//
// Caller can override `slug` (defaults to pm2Name). After insert, the offender
// is removed from the drift state file so the cron stops re-announcing.
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const body = (await req.json().catch(() => ({}))) as {
    pm2Name?: string;
    hostname?: string;
    slug?: string;
  };
  const pm2Name = body.pm2Name?.trim();
  const hostname = body.hostname?.trim();
  const slug = (body.slug ?? body.pm2Name)?.trim();
  if (!pm2Name || !hostname || !slug) {
    return NextResponse.json(
      { error: "pm2Name, hostname, and slug required" },
      { status: 400 },
    );
  }

  const result = await adoptTenantApp(pm2Name, hostname, slug, auth.username);
  if ("reason" in result) {
    const status = result.reason === "not_found" ? 404 : result.reason === "unprocessable" ? 422 : 500;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json({ ok: true, slug, port: result.port });
}
