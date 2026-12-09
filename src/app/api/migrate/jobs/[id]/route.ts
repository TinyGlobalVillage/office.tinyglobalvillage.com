// /api/migrate/jobs/[id] — poll one migration job's live state. The modal hits this
// on an interval while a job runs: phase (status) + per-surface rows → a progress bar,
// the deploy_log narration, the per-job preview site, and whether a recording exists.
//
// Raw SQL (db.execute) for the same cross-bundle is(Column) reason as the list route.

import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getMigrationJobState } from "@/lib/migrate/jobs";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { id } = await ctx.params;
  if (!UUID.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });

  const state = await getMigrationJobState(id);
  if (!state) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json(state);
}
