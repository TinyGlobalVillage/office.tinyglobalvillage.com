// GET    /api/admin/site-health/writeups/<id> — one outage write-up, in full
// DELETE /api/admin/site-health/writeups/<id> — remove one (a blank opened by mistake)
//
// Staff only. Stored by mono utils/scripts/site-health/outage-writeups.mjs.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { readWriteup, removeWriteup, WRITEUP_ID } from "@/lib/site-health/writeups-state";
import { logHardeningAction } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const { id } = await ctx.params;
  if (!WRITEUP_ID.test(id)) return NextResponse.json({ error: "That is not a write-up." }, { status: 400 });
  try {
    return NextResponse.json(await readWriteup(id));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 404 });
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const { id } = await ctx.params;
  if (!WRITEUP_ID.test(id)) return NextResponse.json({ error: "That is not a write-up." }, { status: 400 });
  try {
    await removeWriteup(id);
    logHardeningAction({ action: "site-health.writeup-remove", target: id, user: gate.username, success: true });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
