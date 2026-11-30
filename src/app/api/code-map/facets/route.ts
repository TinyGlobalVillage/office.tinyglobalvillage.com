// GET /api/code-map/facets — staff. Apps, kinds and open lanes with counts + when the map was built.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { codeMap, type CodeMapFacets } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json({ ok: true, ...(await codeMap<CodeMapFacets>(["facets"])), me: gate.username });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
