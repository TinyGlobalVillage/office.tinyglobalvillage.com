// GET /api/admin/course/audit-feed?limit=N
//
// Activity Timeline for the CourseControlModal. MERGES two sources into the shared
// AuditLogTimeline contract ({ rows: TimelineRow[] }), newest-first:
//   1. Operator config changes — admin_audit_log, action `course.*` (typed select; public schema).
//   2. Per-tenant course activity — each tenant's `<schema>.course_audit` (raw, schema-qualified).
//
// Read-only. Gated by requireAdmin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listCourseAuditFeed } from "@/lib/course/course.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit") ?? "120")));

  return NextResponse.json({ rows: await listCourseAuditFeed(limit) });
}
