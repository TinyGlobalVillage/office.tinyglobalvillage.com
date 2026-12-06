// /api/admin/fonts/library (t490) — TGV staff curate the shared typeface library from Office.
//   GET → { ok, families } every family: the catalog (with any override) + the rows, archived included
//   PUT { slug, family, category, license, note, faces, archived? } → { ok, family } — add / edit / archive / restore
// Same contract as tgv.com's route of the same path, so FontLibraryPanel mounts against either host.
import { NextResponse, type NextRequest } from "next/server";
import { requireTgvStaff, auditAdmin } from "@/lib/tgv-staff";
import { readLibraryForStaff, upsertLibraryRow } from "@/lib/fonts/fontLibraryStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  return NextResponse.json({ ok: true, families: await readLibraryForStaff() });
}

export async function PUT(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  const body = await req.json().catch(() => null);
  const saved = await upsertLibraryRow(body, who.memberId);
  if (!saved) return NextResponse.json({ ok: false, error: "A family needs a name and at least one font file." }, { status: 400 });
  await auditAdmin({ actor: who.memberId, action: saved.archived ? "fonts.library.archive" : "fonts.library.save", targetType: "font_library", targetId: saved.slug, after: { family: saved.family, faces: saved.faces.length } });
  return NextResponse.json({ ok: true, family: saved });
}
