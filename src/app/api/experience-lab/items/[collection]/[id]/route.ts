// GET · PUT · DELETE /api/experience-lab/items/<collection>/<id>
import { type NextRequest, NextResponse } from "next/server";
import { bad, requireLab } from "@/lib/experience-lab/gate";
import { cleanInput, deleteAsset, deleteItem, getItem, isCollection, isUuid, updateItem } from "@/lib/experience-lab/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ collection: string; id: string }> };

async function open(req: NextRequest, ctx: Ctx) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const { collection, id } = await ctx.params;
  if (!isCollection(collection) || !isUuid(id)) return bad("Not found.", 404);
  return { who, collection, id };
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const o = await open(req, ctx);
  if (o instanceof NextResponse) return o;
  const item = await getItem(o.who.owner, o.collection, o.id);
  return item ? NextResponse.json({ ok: true, item }) : bad("Not found.", 404);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const o = await open(req, ctx);
  if (o instanceof NextResponse) return o;
  const input = cleanInput(await req.json().catch(() => ({})));
  if (typeof input === "string") return bad(input);
  const item = await updateItem(o.who.owner, o.collection, o.id, o.who.username, input);
  return item ? NextResponse.json({ ok: true, item }) : bad("Not found.", 404);
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const o = await open(req, ctx);
  if (o instanceof NextResponse) return o;
  const item = await getItem(o.who.owner, o.collection, o.id);
  if (!item) return bad("Not found.", 404);
  await deleteItem(o.who.owner, o.collection, o.id);
  // A reference's uploaded picture goes with it.
  const assetId = o.collection === "references" ? item.data.assetId : null;
  if (isUuid(assetId)) await deleteAsset(o.who.owner, assetId);
  return NextResponse.json({ ok: true });
}
