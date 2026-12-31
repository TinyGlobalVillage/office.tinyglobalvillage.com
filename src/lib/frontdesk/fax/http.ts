// What the fax routes answer, in one place: Office's own (/api/frontdesk/fax, a signed-in Office user) and the
// internal seam (/api/internal/fax, TGV's phone drawer asking for a staff member). Only who is asking differs.
import "server-only";
import { NextResponse } from "next/server";
import { getFile, reachSql, type StorageScope } from "@tgv/module-storage/server";
import { pgPool } from "@/lib/pg-pool";
import { storageAdapter } from "@/lib/storage/deps";
import { FaxNotConfigured, FaxRefused } from "./provider";
import { FAX_MAX_BYTES, FaxInputError, faxFromNumbers, archiveFax, faxReadiness, reconcileQuietFaxes, resendFax, sendFax } from "./service";
import { faxTablesMissing, getFaxSettings, listFaxes, pagesUsedToday, type FaxRow } from "./store";
import { faxProgress, faxReasonWords } from "./words";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NO_TABLES = "The fax tables are not in the database yet.";

/** A fax as a screen may see it: the private copy's key and the carrier's id stay on the server. */
function shown(fax: FaxRow) {
  const { storageKey: _k, providerFaxId: _p, ...f } = fax;
  return { ...f, reasonWords: f.status === "failed" ? faxReasonWords(f.failureReason) : null, canResend: f.status === "failed" && !!_k,
    progress: f.status === "sending" ? faxProgress(f.pages, f.createdAt) : null };
}

/** GET: whether a fax can go out, today's pages, and the latest faxes. */
export async function faxStateResponse(): Promise<NextResponse> {
  try {
    await reconcileQuietFaxes();
    const [settings, usedToday, faxes] = await Promise.all([getFaxSettings(), pagesUsedToday(), listFaxes(50)]);
    const state = faxReadiness();
    return NextResponse.json({
      ready: state.ready && !!settings, why: settings ? state.why : NO_TABLES,
      settings, usedToday, numbers: faxFromNumbers(), pagePriceUsd: state.provider?.pagePriceUsd ?? null,
      faxes: faxes.map(shown),
    });
  } catch (e) {
    if (faxTablesMissing(e)) return NextResponse.json({ ready: false, why: NO_TABLES, settings: null, usedToday: 0, numbers: [], pagePriceUsd: null, faxes: [] });
    return NextResponse.json({ error: "Could not load faxes." }, { status: 500 });
  }
}

/** GET files: the PDFs in the sender's own TGV storage, newest first. Names and sizes only. */
export async function faxFilesResponse(scope: StorageScope | null, q: string): Promise<NextResponse> {
  try {
    if (!scope) return NextResponse.json({ files: [] });
    const reach = await reachSql(pgPool, scope, "f", 1, 2);
    const r = await pgPool.query(
      `SELECT f.id, f.filename, coalesce(nullif(f.title, ''), f.filename) AS name, f.size_bytes, f.created_at
         FROM public.member_storage_files f
        WHERE ${reach} AND f.content_type = 'application/pdf' AND f.derived_from IS NULL
          AND ($3 = '' OR f.filename ILIKE '%' || $3 || '%' OR coalesce(f.title, '') ILIKE '%' || $3 || '%')
        ORDER BY f.created_at DESC LIMIT 100`,
      [scope.siteId, scope.memberId, q.trim().slice(0, 80).replace(/[%_\\]/g, "\\$&")],
    );
    return NextResponse.json({
      files: r.rows.map((x) => ({ id: String(x.id), name: String(x.name), bytes: Number(x.size_bytes), at: x.created_at instanceof Date ? x.created_at.toISOString() : String(x.created_at) })),
    });
  } catch {
    return NextResponse.json({ error: "Could not list your PDFs." }, { status: 500 });
  }
}

/**
 * POST: send the fax in this form. `sentBy` is the name kept on the fax; `scope` is whose stored PDFs
 * `storageFileId` may name (resolved only when one is named).
 */
export async function faxSendResponse(req: Request, sentBy: string, scope: () => Promise<StorageScope | null>): Promise<NextResponse> {
  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Send the fax as a form with a PDF." }, { status: 400 }); }
  const text = (k: string) => { const v = form.get(k); return typeof v === "string" ? v.trim() : ""; };

  try {
    // Archive: clear one finished fax, or all of them, from the Sent list.
    const archive = text("archive");
    if (archive) {
      if (archive !== "all" && !UUID.test(archive)) throw new FaxInputError("That fax was not found.", 404);
      return NextResponse.json({ ok: true, cleared: await archiveFax(archive === "all" ? null : archive) });
    }
    // Resend: a failed fax again as it was, from the copy kept for that. Nothing else in the form is read.
    const resendId = text("resendId");
    if (resendId) {
      if (!UUID.test(resendId)) throw new FaxInputError("That fax was not found.", 404);
      return NextResponse.json({ fax: shown(await resendFax(resendId, sentBy)) });
    }
    let pdf: Buffer; let filename: string;
    const file = form.get("file");
    const storageFileId = text("storageFileId");
    if (file instanceof File) {
      if (file.size > FAX_MAX_BYTES) throw new FaxInputError("That file is over 20 MB.", 413);
      pdf = Buffer.from(await file.arrayBuffer());
      filename = file.name;
    } else if (UUID.test(storageFileId)) {
      const mine = await scope();
      const row = mine ? await getFile(pgPool, mine, storageFileId) : null;
      if (!row || row.content_type !== "application/pdf") throw new FaxInputError("That file is not a PDF in your TGV storage.", 404);
      if (row.size_bytes > FAX_MAX_BYTES) throw new FaxInputError("That file is over 20 MB.", 413);
      pdf = await storageAdapter().read(row.storage_key);
      filename = row.filename;
    } else {
      throw new FaxInputError("Choose a PDF to fax.");
    }
    const cover = text("cover") === "1" ? { subject: text("coverSubject"), note: text("coverNote"), fromName: text("coverFrom") } : null;
    const fax = await sendFax({ sentBy, to: text("to"), toName: text("toName"), from: text("from") || null, filename, pdf, cover });
    return NextResponse.json({ fax: shown(fax) });
  } catch (e) {
    if (e instanceof FaxInputError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof FaxNotConfigured) return NextResponse.json({ error: e.message }, { status: 503 });
    if (e instanceof FaxRefused) return NextResponse.json({ error: e.message }, { status: 502 });
    if (faxTablesMissing(e)) return NextResponse.json({ error: NO_TABLES }, { status: 503 });
    console.error(`[fax] ${e instanceof Error ? e.name : "error"}`);
    return NextResponse.json({ error: "The fax could not be sent." }, { status: 500 });
  }
}
