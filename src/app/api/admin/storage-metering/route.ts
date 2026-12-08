// /api/admin/storage-metering — per-site storage usage across the fleet.
//
// GET → { sites, buckets, totals }. Three sources merged per site:
//   media (DB-tracked)  member_storage_files.size_bytes (module-storage rows; only
//                       tenants that mount the module write here — tgv.com today)
//   media (disk)        recursive walk of the site's CDN bucket dir(s); covers the
//                       legacy flat layout (media-reducer, cdn/upload) that has no
//                       DB rows at all
//   db footprint        SUM(pg_column_size(row)) over the heavy per-site content
//                       tables — page_models, blog_posts, shared_templates (site
//                       lives inside bundle_json), forms + form_responses,
//                       member_storage_files. Approximate (compressed value size,
//                       no index overhead) but proportionally honest.
//
// Site keying: villager_sites rows are the spine (uuid tables join by site_id,
// text tables by subdomain); text scopes with no site row (main/demo/demo2 house
// scopes, 'shared' templates) surface as house rows. CDN top-level dirs that match
// no site (office, chat, project buckets) are listed separately as buckets.
//
// Raw SQL via db.execute() — none of these tables are in Office's drizzle schema
// (same rationale as /api/admin/dashboard-config). Every query is individually
// guarded: a missing table (migration not applied) degrades to zeros, never a 500.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getStorageMetering } from "@/lib/storage/metering";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json(await getStorageMetering());
}
