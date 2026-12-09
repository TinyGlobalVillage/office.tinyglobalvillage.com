// GET /api/admin/studio/usage
//
// Cross-tenant studio analytics for the StudioControlModal (Villagers → Studio Suite). Reads each
// tenant's `studio_*` tables in tgv_db DIRECTLY via raw db.execute(sql) — Office's pool has NO
// search_path, so every table is SCHEMA-QUALIFIED (`refusionist.studio_*` / `public.studio_*`) and
// we loop the per-tenant registry from the shared config. Each row is additionally scoped
// `site_id = <tenant venue>` because the `public` schema is shared platform space (one schema can
// hold more than one Site). Raw SQL also dodges the Turbopack is(Column) crash.
//
// Studio has no operator-"preview" flag (unlike course's source='member'), so no exclusion filter is
// needed; `booked_online` instead splits online self-service from operator/walk-in bookings (shown,
// not filtered).
//
// Read-only. Gated by requireAdmin. Each tenant is in its own try/catch so a missing table or a
// missing GRANT surfaces as that tenant's `error` without breaking the others.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getStudioUsage } from "@/lib/studio/studio.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({ tenants: await getStudioUsage() });
}
