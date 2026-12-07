// GET /api/code-map/health — staff (same access as Code Map). The Code health cockpit's data: latest numbers,
// trends, the report feed (one entry per inventory run) and knip's live state.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { codeMap, type CodeHealth } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json({ ok: true, ...(await codeMap<CodeHealth>(["health"])) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
