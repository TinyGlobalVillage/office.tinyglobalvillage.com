// POST /api/experience-lab/assets  multipart: file (a reference picture the
// client has already downsized) → { id }. Private: served back only through
// /api/experience-lab/assets/<id> to the same owner.
import { type NextRequest, NextResponse } from "next/server";
import { bad, requireLab } from "@/lib/experience-lab/gate";
import { ASSET_MAX_BYTES, ASSET_MIME, saveAsset } from "@/lib/experience-lab/store";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  if (!rateLimit(`xlab-asset:${who.username}`, 30, 60_000).ok) return bad("Too many uploads. Wait a minute.", 429);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return bad("No file.");
  if (!(ASSET_MIME as readonly string[]).includes(file.type)) return bad("Use a JPEG, PNG or WebP picture.", 415);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length === 0 || bytes.length > ASSET_MAX_BYTES) return bad("The picture is too large.", 413);
  const id = await saveAsset(who.owner, who.username, file.type, bytes);
  return NextResponse.json({ ok: true, id });
}
