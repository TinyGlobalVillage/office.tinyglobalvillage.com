// GET /api/code-map/health — staff (same access as Code Map). The Code health cockpit's data: latest numbers,
// trends, the report feed (one entry per inventory run) and knip's live state.
// POST /api/code-map/health — admin. { answer: go|snooze|skip } → the answer to tonight's knip ask (the ask is an
// email to the server inbox that links here); knip_consent.py reads it.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { requireStaff } from "@/lib/api-staff";
import { KNIP_ANSWERS, answerKnip, codeMap, type CodeHealth, type KnipAnswer } from "@/lib/code-map";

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

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const b = (await req.json().catch(() => null)) as { answer?: unknown } | null;
  const answer = KNIP_ANSWERS.find((a) => a === b?.answer) as KnipAnswer | undefined;
  if (!answer) return NextResponse.json({ ok: false, error: "answer must be go, snooze or skip" }, { status: 400 });
  try {
    await answerKnip(answer, gate.username);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
