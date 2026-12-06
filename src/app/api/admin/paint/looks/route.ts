// /api/admin/paint/looks (t338 P6) — the PLATFORM Look library (paint presets every tenant sees).
//   GET                          → { ok, looks }  stored platform Looks (built-ins are code; the client adds them)
//   PUT { id, name, schema }     → { ok, look }   create / replace — super-admin, audited
//   DELETE ?id=<id>              → { ok, removed } super-admin, audited
// Every schema is run through validateStyleSchema before it is stored (the paint XSS boundary).
import { NextResponse, type NextRequest } from "next/server";
import { requireTgvStaff, auditAdmin } from "@/lib/tgv-staff";
import { query, readPlatformLooks } from "@/lib/paint/paintLooksStore";
import { validateWritePreset, writePreset, deletePreset } from "@tgv/module-page-editor/editor/paint/presetStore";
import { validateStyleSchema } from "@tgv/module-page-editor/editor/paint/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/i;

export async function GET(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  return NextResponse.json({ ok: true, looks: await readPlatformLooks() });
}

export async function PUT(req: NextRequest) {
  const who = await requireTgvStaff(req, { superadmin: true });
  if (who instanceof NextResponse) return who;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const input = validateWritePreset({ ...(body ?? {}), scope: "platform" });
  if (typeof input === "string") return NextResponse.json({ ok: false, error: input }, { status: 400 });
  const schema = validateStyleSchema(input.schema);
  const before = (await readPlatformLooks()).find((l) => l.id === input.id) ?? null;
  await writePreset(query, { ...input, schema: schema as unknown as Record<string, unknown> });
  await auditAdmin({
    actor: who.memberId, action: before ? "paint.look.update" : "paint.look.create", targetType: "paint-preset",
    targetId: input.id, before: before ? { name: before.name, schema: before.schema } : undefined, after: { name: input.name, schema },
  });
  return NextResponse.json({ ok: true, look: { id: input.id, name: input.name, scope: "platform", schema } });
}

export async function DELETE(req: NextRequest) {
  const who = await requireTgvStaff(req, { superadmin: true });
  if (who instanceof NextResponse) return who;
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!ID_RE.test(id)) return NextResponse.json({ ok: false, error: "bad id" }, { status: 400 });
  const before = (await readPlatformLooks()).find((l) => l.id === id) ?? null;
  const removed = await deletePreset(query, { id, scope: "platform" });
  if (removed) {
    await auditAdmin({
      actor: who.memberId, action: "paint.look.delete", targetType: "paint-preset", targetId: id,
      before: before ? { name: before.name, schema: before.schema } : undefined,
    });
  }
  return NextResponse.json({ ok: true, removed });
}
