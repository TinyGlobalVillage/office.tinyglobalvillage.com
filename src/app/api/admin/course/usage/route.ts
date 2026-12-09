// GET /api/admin/course/usage
//
// Cross-tenant course analytics for the CourseControlModal (Villagers → Course). Reads each tenant's
// `course_*` tables in tgv_db DIRECTLY via raw db.execute(sql) — Office's pool has NO search_path, so
// every table is SCHEMA-QUALIFIED (`refusionist.course_*`) and we loop the per-tenant registry from
// the shared config. Typed db.select can't reach these (they're not in Office's @tgv/module-registry
// schema), and raw SQL also dodges the Turbopack is(Column) crash.
//
// ⚠ Phase-7 §0: EVERY count filters `course_enrollments.source = 'member'` so operator "take as
// student" preview/dogfood runs never inflate real-learner numbers. The filter cascades —
// certificates/attempts join through course_enrollments, so they inherit it.
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getCourseUsage } from "@/lib/course/course.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({ tenants: await getCourseUsage() });
}
