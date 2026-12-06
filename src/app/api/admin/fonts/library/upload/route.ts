// POST /api/admin/fonts/library/upload?slug=<family-slug> (t490) — one font file for a library family, TGV staff only.
// Same gates as tgv.com's route of the same path (narrow MIME map, then looksLikeFont on the bytes before anything
// is written) and the same key layout, so a file uploaded from Office lands where tgv.com's would:
// public/tgv/fonts/library/<slug>/ on the CDN. The family row is written separately (PUT ../library).
import { NextResponse, type NextRequest } from "next/server";
import { createUploadHandler } from "@tgv/module-component-library/helpers/api/createUploadHandler";
import { createPublicUploadAdapterFromEnv } from "@tgv/module-storage/server";
import { looksLikeFont } from "@tgv/module-page-editor/editor/helpers/siteFonts";
import { LIBRARY_SLUG_RE } from "@tgv/module-page-editor/editor/helpers/fontLibrary";
import { requireTgvStaff, auditAdmin } from "@/lib/tgv-staff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CDN_PROJECT = process.env.CDN_PROJECT ?? "tgv";
const FONT_MIMES: Record<string, string> = {
  "font/woff2": "woff2",
  "font/woff": "woff",
  "font/ttf": "ttf",
  "font/otf": "otf",
  "application/font-woff2": "woff2",
  "application/font-woff": "woff",
  "application/x-font-woff": "woff",
  "application/x-font-ttf": "ttf",
  "application/x-font-truetype": "ttf",
  "application/x-font-opentype": "otf",
};

let handler: ReturnType<typeof createUploadHandler> | null = null;
function handleUpload() {
  handler ??= createUploadHandler({
    adapter: createPublicUploadAdapterFromEnv({ tenant: CDN_PROJECT }),
    maxBytes: 4 * 1024 * 1024,
    allowedMimes: FONT_MIMES,
    verify: (buf, ext) => looksLikeFont(buf, ext),
    tenantPrefix: CDN_PROJECT,
  });
  return handler;
}

export async function POST(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!LIBRARY_SLUG_RE.test(slug)) return NextResponse.json({ ok: false, error: "bad family slug" }, { status: 400 });
  const result = await handleUpload()(req, { folder: `fonts/library/${slug}` });
  if (!result.ok) return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  await auditAdmin({ actor: who.memberId, action: "fonts.library.upload", targetType: "font_library", targetId: slug, after: { src: result.file.src, bytes: result.file.sizeBytes } });
  return NextResponse.json({ ok: true, file: result.file });
}
