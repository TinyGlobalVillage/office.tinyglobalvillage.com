// POST /api/code-map/describe { sid, text } — staff. Writes the human description of one entry
// (empty text clears it). Stored apart from the generated map, signed with the staffer's username.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { codeMap } from "@/lib/code-map";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { sid?: unknown; text?: unknown } | null;
  const sid = typeof body?.sid === "string" ? body.sid : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!sid || sid.startsWith("-") || sid.length > 600) return NextResponse.json({ ok: false, error: "Bad entry id" }, { status: 400 });
  if (text.length > 2000) return NextResponse.json({ ok: false, error: "Keep it under 2000 characters" }, { status: 400 });
  try {
    const out = await codeMap<{ human: string | null; human_by: string; human_at: string }>(["describe", "--by", gate.username, "--", sid, text]);
    return NextResponse.json({ ...out, ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
