// /api/admin/villagers/onboard-templates — published curated templates for the
// Onboard Villager modal's gallery rail. Reads shared_templates straight from
// the shared tgv_db (Office villagers pattern — raw SQL via db.execute; the
// wizard's own gallery route is member-session-gated so Office can't use it).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listOnboardTemplates } from "@/lib/villagers/onboard.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  return NextResponse.json({
    templates: await listOnboardTemplates(),
  });
}
