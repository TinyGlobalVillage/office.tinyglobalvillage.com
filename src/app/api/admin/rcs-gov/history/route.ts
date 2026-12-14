// GET /api/admin/rcs-gov/history?group=lanes|work&range=6h|24h|7d|14d — the memory record rcs-gov keeps
// (one line a minute per memory group), bucketed for the chart, with the range's peak and stall totals.
// Read-only. See src/lib/rcs-gov/history-state.ts.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { isHistoryGroup, isHistoryRange, readHistory } from "@/lib/rcs-gov/history-state";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const group = req.nextUrl.searchParams.get("group") ?? "lanes";
  const range = req.nextUrl.searchParams.get("range") ?? "24h";
  if (!isHistoryGroup(group) || !isHistoryRange(range)) return NextResponse.json({ error: "unknown group or range" }, { status: 400 });
  try {
    return NextResponse.json(readHistory(group, range));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
