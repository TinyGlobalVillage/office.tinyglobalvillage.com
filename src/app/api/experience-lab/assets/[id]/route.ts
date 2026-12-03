// GET /api/experience-lab/assets/<id>  the owner's own uploaded picture.
import { type NextRequest, NextResponse } from "next/server";
import { bad, requireLab } from "@/lib/experience-lab/gate";
import { getAsset, isUuid } from "@/lib/experience-lab/store";

export const runtime = "nodejs";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const { id } = await ctx.params;
  const asset = isUuid(id) ? await getAsset(who.owner, id) : null;
  if (!asset) return bad("Not found.", 404);
  return new NextResponse(new Uint8Array(asset.bytes), {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
