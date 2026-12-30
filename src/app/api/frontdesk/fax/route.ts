// /api/frontdesk/fax — Front Desk → Fax (Gio 2026-12-30). Staff only (any signed-in Office user).
//   GET  → { ready, why, settings, usedToday, numbers, pagePriceUsd, faxes }
//   POST → multipart: to, toName?, from?, file (a PDF) | storageFileId (a PDF in the sender's own TGV storage),
//          cover? ("1"), coverSubject?, coverNote?, coverFrom?   → { fax }
// The file never appears in a log line; the copy kept for the carrier is deleted when the fax is done.
import { type NextRequest, NextResponse } from "next/server";
import { getFile } from "@tgv/module-storage/server";
import { requireAuth } from "@/lib/api-auth";
import { pgPool } from "@/lib/pg-pool";
import { storageAdapter } from "@/lib/storage/deps";
import { FaxNotConfigured, FaxRefused } from "@/lib/frontdesk/fax/provider";
import { FAX_MAX_BYTES, FaxInputError, faxFromNumbers, faxSenderScope, faxReadiness, reconcileQuietFaxes, sendFax } from "@/lib/frontdesk/fax/service";
import { faxTablesMissing, getFaxSettings, listFaxes, pagesUsedToday } from "@/lib/frontdesk/fax/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await reconcileQuietFaxes();
    const [settings, usedToday, faxes] = await Promise.all([getFaxSettings(), pagesUsedToday(), listFaxes(50)]);
    const state = faxReadiness();
    return NextResponse.json({
      ready: state.ready && !!settings, why: settings ? state.why : "The fax tables are not in the database yet.",
      settings, usedToday, numbers: faxFromNumbers(), pagePriceUsd: state.provider?.pagePriceUsd ?? null,
      // the private copy's key stays on the server
      faxes: faxes.map(({ storageKey: _k, providerFaxId: _p, ...f }) => f),
    });
  } catch (e) {
    if (faxTablesMissing(e)) return NextResponse.json({ ready: false, why: "The fax tables are not in the database yet.", settings: null, usedToday: 0, numbers: [], pagePriceUsd: null, faxes: [] });
    return NextResponse.json({ error: "Could not load faxes." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const username = token.username ?? token.sub ?? "";
  if (!username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Send the fax as a form with a PDF." }, { status: 400 }); }
  const text = (k: string) => { const v = form.get(k); return typeof v === "string" ? v.trim() : ""; };

  try {
    let pdf: Buffer; let filename: string;
    const file = form.get("file");
    const storageFileId = text("storageFileId");
    if (file instanceof File) {
      if (file.size > FAX_MAX_BYTES) throw new FaxInputError("That file is over 20 MB.", 413);
      pdf = Buffer.from(await file.arrayBuffer());
      filename = file.name;
    } else if (UUID.test(storageFileId)) {
      const scope = await faxSenderScope(username);
      const row = scope ? await getFile(pgPool, scope, storageFileId) : null;
      if (!row || row.content_type !== "application/pdf") throw new FaxInputError("That file is not a PDF in your TGV storage.", 404);
      if (row.size_bytes > FAX_MAX_BYTES) throw new FaxInputError("That file is over 20 MB.", 413);
      pdf = await storageAdapter().read(row.storage_key);
      filename = row.filename;
    } else {
      throw new FaxInputError("Choose a PDF to fax.");
    }
    const cover = text("cover") === "1" ? { subject: text("coverSubject"), note: text("coverNote"), fromName: text("coverFrom") } : null;
    const fax = await sendFax({ sentBy: username, to: text("to"), toName: text("toName"), from: text("from") || null, filename, pdf, cover });
    const { storageKey: _k, providerFaxId: _p, ...out } = fax;
    return NextResponse.json({ fax: out });
  } catch (e) {
    if (e instanceof FaxInputError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof FaxNotConfigured) return NextResponse.json({ error: e.message }, { status: 503 });
    if (e instanceof FaxRefused) return NextResponse.json({ error: e.message }, { status: 502 });
    if (faxTablesMissing(e)) return NextResponse.json({ error: "The fax tables are not in the database yet." }, { status: 503 });
    console.error(`[frontdesk/fax] ${e instanceof Error ? e.name : "error"}`);
    return NextResponse.json({ error: "The fax could not be sent." }, { status: 500 });
  }
}
