// GET /api/admin/rcs-gov/calls?range=6h|24h|7d|14d — the call record rcs-gov keeps (one line a minute:
// calls and people on the call server, the call programs' processor and memory, the box's network),
// bucketed for the chart, with the range's peaks and the cost per person. Read-only.
// See src/lib/rcs-gov/calls-state.ts.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { isHistoryRange } from "@/lib/rcs-gov/history-state";
import { readCalls } from "@/lib/rcs-gov/calls-state";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const range = req.nextUrl.searchParams.get("range") ?? "24h";
  if (!isHistoryRange(range)) return NextResponse.json({ error: "unknown range" }, { status: 400 });
  try {
    return NextResponse.json(readCalls(range));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
