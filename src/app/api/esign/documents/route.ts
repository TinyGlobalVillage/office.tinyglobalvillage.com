// /api/esign/documents — Office E-Sign document library (origin = 'office').
//
//   GET  → list Office-origin signable docs (+ shareable direct-link URL, kind, and — for
//          multisig — the per-signer roster) + the staff roster (recipient picker source).
//   POST → upload a PDF (multipart: file + title [+ kind + signers]). kind='waiver' (default):
//          create a Documenso direct-link template (one reusable link). kind='multisig':
//          Documenso DOCUMENT flow — named recipients each get their own signing link at
//          upload time (create → recipients → fields → distribute NONE), roster tracked in
//          public.legal_document_signers. OFFICE sends the invitation, not Documenso: its
//          own invite email is a compiled template the operator cannot curate, so we
//          distribute silently and mail the message written in the gear panel. Admin-only.
//
// Reuses the @tgv/module-legal/module-documenso engine wholesale — Office just scopes by origin.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { isDocumensoConfigured } from "@tgv/module-documenso";
import { sanitizeManualPlacements } from "@tgv/module-documenso/server/multisig";
import type { MultisigManualPlacement } from "@tgv/module-documenso/types/multisig";
import {
  createOfficeEsignDocument,
  listOfficeEsignDocuments,
  retireOfficeEsignDocument,
} from "@/lib/esign/documents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB — matches Documenso practical template limit
const MAX_SIGNERS = 10; // field stacking compresses rows; past ~10 the last page gets crowded
const MAX_DELIVERY = 10; // addresses the signed document is delivered to on completion
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Where a recipient's reply lands when the operator doesn't name one. A monitored mailbox,
// never no-reply@ — see the reply-to note at the POST parse below.
const DEFAULT_REPLY_TO = process.env.ESIGN_REPLY_TO || "support@tinyglobalvillage.com";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { configured, documents, staff, me } = await listOfficeEsignDocuments(auth.username);
  return NextResponse.json({ ok: true, configured, documents, staff, me });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  if (!isDocumensoConfigured()) {
    return NextResponse.json({ error: "Documenso not configured (DOCUMENSO_URL + DOCUMENSO_API_KEY)" }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data (file + title)" }, { status: 400 });
  }

  const title = String(form.get("title") ?? "").trim();
  const file = form.get("file");
  if (!title) return NextResponse.json({ error: "Missing title" }, { status: 400 });
  if (!(file instanceof File)) return NextResponse.json({ error: "Missing PDF file" }, { status: 400 });
  if (file.size === 0 || file.size > MAX_PDF_BYTES) {
    return NextResponse.json({ error: `PDF must be 1 byte–${MAX_PDF_BYTES / (1024 * 1024)} MB` }, { status: 400 });
  }

  const pdf = Buffer.from(await file.arrayBuffer());

  // kind branch (0076): default waiver; multisig carries a JSON signer roster.
  const kind = String(form.get("kind") ?? "waiver") === "multisig" ? "multisig" : "waiver";
  const note = String(form.get("note") ?? "").trim();
  // "Include certificate page?" (0079) — default false (Gio 2026-10-17); false = the completion webhook
  // strips Documenso's appended certificate from the stored copy (sealed original kept).
  const includeCertificate = String(form.get("includeCertificate") ?? "false") === "true";
  // Sequential is the default: Documenso emails only the first signer, then advances the
  // chain natively as each one signs. Completion mail is OURS now — Documenso sends none
  // (DOCUMENT_EMAIL_SETTINGS); deliveryEmails below is who actually receives the signed
  // document, and copyToSigners folds the whole roster into that list.
  const sequential = String(form.get("sequential") ?? "true") !== "false";
  const copyToSigners = String(form.get("finalCopyAll") ?? "false") === "true";
  // Email settings (gear panel): the whole signing invitation, subject to footer.
  //
  // Multisig invitations are OURS now. Documenso's invite is a compiled template — its
  // wordmark, "{sender} has invited you to sign …", "Continue by signing the document."
  // and the button label are not settings — so the document is distributed with
  // distributionMethod NONE and Office renders and sends the message the operator wrote.
  // These five fields ARE the email; blanks fall back to the module's defaults.
  const emailSubject = String(form.get("emailSubject") ?? "").trim().slice(0, 200);
  const inviteHeading = String(form.get("inviteHeading") ?? "").trim().slice(0, 120);
  const inviteButtonLabel = String(form.get("inviteButtonLabel") ?? "").trim().slice(0, 40);
  const inviteFooter = String(form.get("inviteFooter") ?? "").trim().slice(0, 200);
  // The follow-up email — the one that carries the signed PDF once everyone has signed
  // (Gio 2026-10-18: a pillbar for the invitation AND for the finished-document mail).
  // Stored on the row; the completion webhook renders from it days later.
  const completionEdits = {
    subject: String(form.get("completionSubject") ?? "").trim().slice(0, 200),
    heading: String(form.get("completionHeading") ?? "").trim().slice(0, 120),
    message: String(form.get("completionMessage") ?? "").trim().slice(0, 4000),
    footer: String(form.get("completionFooter") ?? "").trim().slice(0, 200),
  };
  // The signing page's two identity lines (gear → Signing page). A cleared field means
  // "leave that line off the page", so presence is read from the FIELD, never from its
  // value — an absent pair falls back to the house wording, an empty string does not.
  const journey =
    form.has("signEyebrow") || form.has("signTitle")
      ? {
          eyebrow: String(form.get("signEyebrow") ?? "").trim().slice(0, 60),
          title: String(form.get("signTitle") ?? "").trim().slice(0, 120),
        }
      : null;
  const replyToInput = String(form.get("emailReplyTo") ?? "").trim().toLowerCase();
  if (replyToInput && !EMAIL_RE.test(replyToInput)) {
    return NextResponse.json({ error: `Invalid reply-to email: "${replyToInput}"` }, { status: 400 });
  }
  // Left blank, reply-to still gets a real, monitored mailbox. An invite whose From is a
  // no-reply address and which offers nowhere to reply is a dead end to a human and a
  // spam signal to a filter; DEFAULT_REPLY_TO makes "just send it" the deliverable path.
  const emailReplyTo = replyToInput || DEFAULT_REPLY_TO;
  const signers: Array<{ email: string; name: string | null }> = [];
  const deliveryEmails: string[] = [];
  if (kind === "multisig") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(String(form.get("signers") ?? "[]"));
    } catch {
      return NextResponse.json({ error: "signers must be a JSON array" }, { status: 400 });
    }
    const seen = new Set<string>();
    for (const raw of Array.isArray(parsed) ? parsed : []) {
      const email = String((raw as { email?: string })?.email ?? "").trim().toLowerCase();
      const name = String((raw as { name?: string })?.name ?? "").trim() || null;
      if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: `Invalid signer email: "${email}"` }, { status: 400 });
      }
      if (seen.has(email)) continue;
      seen.add(email);
      signers.push({ email, name });
    }
    if (!signers.length) {
      return NextResponse.json({ error: "Multi-signature documents need at least one signer" }, { status: 400 });
    }
    if (signers.length > MAX_SIGNERS) {
      return NextResponse.json({ error: `At most ${MAX_SIGNERS} signers per document` }, { status: 400 });
    }

    // Who receives the signed document when everyone has signed. Deliberately NOT deduped
    // against the signer roster: the operator is very often a signer AND the person the
    // finished document has to reach, which is the exact case the old CC list dropped.
    let deliveryParsed: unknown = [];
    try {
      deliveryParsed = JSON.parse(String(form.get("deliveryEmails") ?? form.get("ccRecipients") ?? "[]"));
    } catch {
      return NextResponse.json({ error: "deliveryEmails must be a JSON array" }, { status: 400 });
    }
    const seenDelivery = new Set<string>();
    for (const raw of Array.isArray(deliveryParsed) ? deliveryParsed : []) {
      const email = String(
        typeof raw === "string" ? raw : (raw as { email?: string })?.email ?? "",
      ).trim().toLowerCase();
      if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: `Invalid delivery email: "${email}"` }, { status: 400 });
      }
      if (seenDelivery.has(email)) continue;
      seenDelivery.add(email);
      deliveryEmails.push(email);
    }
    // "Also send it to everyone who signed" folds the roster into the same one list, so
    // there is a single answer to "who gets this document" rather than two half-answers.
    if (copyToSigners) {
      for (const s of signers) {
        if (seenDelivery.has(s.email)) continue;
        seenDelivery.add(s.email);
        deliveryEmails.push(s.email);
      }
    }
    if (deliveryEmails.length > MAX_DELIVERY) {
      return NextResponse.json({ error: `At most ${MAX_DELIVERY} delivery addresses per document` }, { status: 400 });
    }
  }

  // Operator-placed boxes (percent coords from the modal's preview): each signer's own
  // list of signature / initials / full-name / date fields, on whichever pages they drew
  // them. Optional — a signer without an entry keeps the auto-stacked signature+date pair;
  // the module clamps rects and page numbers again server-side.
  // The operator's boxes, as the placer sent them. The rules (which kinds, which pages, what
  // "optional" may mean, an empty list falling back to the auto-stack) live in the module,
  // shared with the member cabinet's send — non-JSON is the only thing refused here.
  let placements: MultisigManualPlacement[] = [];
  if (kind === "multisig") {
    let pRaw: unknown = [];
    try {
      pRaw = JSON.parse(String(form.get("placements") ?? "[]"));
    } catch {
      return NextResponse.json({ error: "placements must be a JSON array" }, { status: 400 });
    }
    placements = sanitizeManualPlacements(pRaw, signers.length);
  }

  const result = await createOfficeEsignDocument({
    username: auth.username,
    pdf,
    title,
    kind,
    note,
    includeCertificate,
    sequential,
    emailSubject,
    inviteHeading,
    inviteButtonLabel,
    inviteFooter,
    completionEdits,
    journey,
    emailReplyTo,
    signers,
    deliveryEmails,
    placements,
  });
  if (result.fail) {
    return NextResponse.json({ error: result.error }, { status: result.fail === "no_row" ? 500 : 502 });
  }
  return NextResponse.json(result.json);
}

// DELETE /api/esign/documents?id=<uuid> — soft-delete (deactivate) an Office document so it
// leaves the library, Send picker, and Documents gallery. Signed consent rows (legal_signatures)
// are preserved as an audit record — this hides the doc, it does not erase signatures.
//
// A multisig document also has to be retired at Documenso. Flipping `active` alone leaves the
// envelope PENDING there, and Documenso's own reminder sweep goes on mailing whoever has not
// signed, every two days, for as long as ninety days — a document the operator can no longer
// see, still chasing people (bug `esign-abandoned-envelope-keeps-reminding`).
// `retireMultisigDocument` silences the envelope before deleting it, refuses anything that is
// not DRAFT/PENDING (a COMPLETED envelope only soft-deletes there, which would hide the signed
// original), and never mails anyone. A Documenso failure must not fail the delete: our row is
// already retired, and the operator's next click cannot undo that — log it and carry on.
export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const id = req.nextUrl.searchParams.get("id");
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "Missing or invalid document id" }, { status: 400 });
  }
  const removed = await retireOfficeEsignDocument(id);
  if (!removed) return NextResponse.json({ error: "Document not found" }, { status: 404 });
  return NextResponse.json({ ok: true, id: removed.id, envelopeRetired: removed.envelopeRetired });
}
