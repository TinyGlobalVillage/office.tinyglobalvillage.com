// GET /api/admin/performers/usage
//
// Cross-tenant performers analytics for the PerformersControlModal (Villagers → Performers). Reads
// each tenant's `performer_*` tables in tgv_db DIRECTLY via raw db.execute(sql) — Office's pool has
// NO search_path, so every table is SCHEMA-QUALIFIED (`refusionist.performer_*`) and we loop the
// per-tenant registry from the shared config. Raw SQL also dodges the Turbopack is(Column) crash.
//
// ⚠ Cross-schema GRANT wall — Office connects as `tgv_app`; the tenant's performer tables are owned
// by `<tenant>_app`, so a `GRANT SELECT` (run as the owner) is required first or every query 500s
// with "permission denied for table". See rcs-stack/postgres.md §"Cross-schema operator read grants".
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getPerformersUsage } from "@/lib/performers/performers.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({ tenants: await getPerformersUsage() });
}
