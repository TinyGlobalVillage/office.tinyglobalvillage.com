// GET  /api/experience-lab/items/<collection>   the owner's items, newest first
// POST /api/experience-lab/items/<collection>   { title, data, parentId? } → the new item
// Collections: briefs · references · recipes · evaluations.
import { type NextRequest, NextResponse } from "next/server";
import { bad, requireLab } from "@/lib/experience-lab/gate";
import { cleanInput, createItem, isCollection, listItems } from "@/lib/experience-lab/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ collection: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const { collection } = await ctx.params;
  if (!isCollection(collection)) return bad("Unknown collection.", 404);
  return NextResponse.json({ ok: true, items: await listItems(who.owner, collection) });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const { collection } = await ctx.params;
  if (!isCollection(collection)) return bad("Unknown collection.", 404);
  const input = cleanInput(await req.json().catch(() => ({})));
  if (typeof input === "string") return bad(input);
  const item = await createItem(who.owner, collection, who.username, input);
  if (!item) return bad("The linked item was not found.", 404);
  return NextResponse.json({ ok: true, item });
}
