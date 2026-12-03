// POST /api/experience-lab/capture  { url } → the page shot at desktop, tablet
// and phone widths, as JPEG data URLs. Public pages only; one capture at a
// time. 503 when this server has no browser (the page then asks for pictures).
import { type NextRequest, NextResponse } from "next/server";
import { CaptureError, capturePage, cleanCaptureUrl } from "@/lib/experience-lab/capture";
import { bad, requireLab } from "@/lib/experience-lab/gate";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  if (!rateLimit(`xlab-capture:${who.username}`, 6, 60_000).ok) return bad("Too many captures. Wait a minute.", 429);
  const body = (await req.json().catch(() => ({}))) as { url?: unknown };
  try {
    const url = await cleanCaptureUrl(body.url);
    const shots = await capturePage(url);
    return NextResponse.json({
      ok: true,
      url: url.toString(),
      shots: shots.map((s) => ({ screen: s.screen, width: s.width, height: s.height, dataUrl: `data:image/jpeg;base64,${s.base64}` })),
    });
  } catch (e) {
    if (e instanceof CaptureError) return bad(e.message, e.status);
    return bad("The capture failed.", 502);
  }
}
