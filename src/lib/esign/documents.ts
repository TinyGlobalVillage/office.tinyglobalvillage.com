// The Office e-sign document library (legal_documents, origin = 'office') — list, upload and
// retire, behind /api/esign/documents. Upload: kind='waiver' makes a Documenso direct-link template
// (one reusable link); kind='multisig' runs the Documenso DOCUMENT flow with named signers and Office
// sending its own invitation (distributed silently, the gear panel's message mailed by us). Reuses
// the @tgv/module-legal/module-documenso engine wholesale — Office just scopes by origin. Moved out
// of the route verbatim (t359, split-rules R7).
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db-drizzle";
import { listIdentities } from "@/lib/fastmail";
import { tokenForUser } from "@/lib/fastmail-token";
import {
  isDocumensoConfigured,
  createDirectLinkTemplateFromPdf,
  directLinkUrl,
  listOfficeLegalDocuments,
  createOfficeLegalDocument,
  setDocumensoTemplate,
  deactivateOfficeLegalDocument,
  getMemberByEmail,
  insertLegalSend,
  getPdfPageCount,
} from "@tgv/module-documenso";
import {
  createAndDistributeMultisigFromPdf,
  retireMultisigDocument,
} from "@tgv/module-documenso/server/multisig";
import type { MultisigManualPlacement } from "@tgv/module-documenso/types/multisig";
import {
  completionTemplateFrom,
  inviteTemplateFrom,
  renderSigningInvite,
  signingUrl,
} from "@tgv/module-documenso/server/invite";
import {
  markLegalDocumentMultisig,
  insertLegalDocumentSigners,
  listLegalDocumentKinds,
  listSignersForDocuments,
  markSignerSentByEmail,
  setLegalDocumentCertPrefs,
  setLegalDocumentCompletion,
  setLegalDocumentDelivery,
  setLegalDocumentInvite,
  recordLegalDocumentEvent,
  rememberSigningToken,
  rememberSignerFieldPlan,
  type InsertSignerInput,
} from "@tgv/module-documenso/db/multisig-queries";
import { sendMail } from "@/lib/email/sendMail";

// Where a signer lands after signing. Must be PUBLIC — Office is proxy-gated behind a member
// session, so a signer sent here would meet a login wall; the page lives on tgv.com. Unset,
// Documenso shows its own post-sign screen, which invites the signer to claim an account.
const SIGN_COMPLETE_URL = process.env.ESIGN_SIGN_COMPLETE_URL || "https://tinyglobalvillage.com/sign/complete";

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "document";
}

type StaffEntry = { email: string; role: string; terminalAccess?: boolean };

async function readStaff(): Promise<Array<{ username: string; email: string; role: string }>> {
  try {
    const raw = await readFile(path.join(process.cwd(), "data", "office-staff.json"), "utf8");
    const roster = JSON.parse(raw) as Record<string, StaffEntry>;
    return Object.entries(roster)
      .filter(([, v]) => v?.email)
      .map(([username, v]) => ({ username, email: v.email, role: v.role }))
      .sort((a, b) => a.username.localeCompare(b.username));
  } catch {
    return [];
  }
}

/**
 * Every address this operator may put on the delivery list without typing it: their Fastmail
 * sending identities plus their roster address, deduped, roster address first. Fastmail is
 * the source of truth (Gio's 17 identities span four domains), so the picker never drifts
 * from what he can actually receive at. Failures degrade to the roster address alone —
 * an address picker is never worth failing a page load over.
 */
async function addressesForUser(username: string, rosterEmail: string): Promise<string[]> {
  const primary = rosterEmail.toLowerCase();
  const token = tokenForUser(username);
  if (!token) return [primary];
  try {
    const identities = await listIdentities(token);
    const seen = new Set([primary]);
    const rest = identities.map((i) => i.email).filter((e) => !seen.has(e) && (seen.add(e), true));
    rest.sort();
    return [primary, ...rest];
  } catch {
    return [primary];
  }
}

/** Office-origin signable docs (+ kind, share link, multisig roster), the staff roster and the caller's own entry. */
export async function listOfficeEsignDocuments(username: string) {
  const [docs, staff] = await Promise.all([listOfficeLegalDocuments(db), readStaff()]);

  // Layer on kind (0076) + the signer roster for multisig docs — two bulk queries, no N+1.
  const kindRows = await listLegalDocumentKinds(db, docs.map((d) => d.id));
  const kindById = new Map(kindRows.map((k) => [k.id, k.kind]));
  const multisigIds = docs.filter((d) => kindById.get(d.id) === "multisig").map((d) => d.id);
  const signerRows = await listSignersForDocuments(db, multisigIds);
  const signersByDoc = new Map<string, typeof signerRows>();
  for (const s of signerRows) {
    const list = signersByDoc.get(s.legalDocumentId) ?? [];
    list.push(s);
    signersByDoc.set(s.legalDocumentId, list);
  }

  const documents = docs.map((d) => {
    const kind = kindById.get(d.id) ?? "waiver";
    const signers = (signersByDoc.get(d.id) ?? []).map((s) => ({
      email: s.signerEmail,
      name: s.signerName,
      status: s.status,
      signedAt: s.signedAt,
    }));
    return {
      id: d.id,
      title: d.title,
      slug: d.slug,
      version: d.version,
      kind,
      // multisig docs have no shareable link — they're distributed to named signers at upload
      sendable: kind === "waiver" && Boolean(d.documensoTemplateId && d.documensoDirectToken),
      shareUrl: kind === "waiver" && d.documensoDirectToken ? directLinkUrl(d.documensoDirectToken) : null,
      signers: kind === "multisig" ? signers : undefined,
      signedCount: kind === "multisig" ? signers.filter((s) => s.status === "signed").length : undefined,
      signerCount: kind === "multisig" ? signers.length : undefined,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    };
  });
  // `me` seeds the New Document delivery list: the operator sending a document is nearly
  // always one of the people the signed copy has to reach, and the list is only useful if
  // the common case needs no typing. `addresses` is every address they can pick as that
  // seed — their Fastmail sending identities (the same list Fastmail's own compose window
  // offers, so nothing to hand-maintain) unioned with the roster email, roster email first.
  // No Fastmail token means no identities: the picker degrades to the one roster address.
  const rosterMe = staff.find((s) => s.username === username) ?? null;
  const me = rosterMe ? { ...rosterMe, addresses: await addressesForUser(username, rosterMe.email) } : null;
  return { configured: isDocumensoConfigured(), documents, staff, me };
}

/** Everything the upload form carried, parsed and validated by the route. */
export type OfficeEsignUpload = {
  username: string;
  pdf: Buffer;
  title: string;
  kind: "waiver" | "multisig";
  note: string;
  includeCertificate: boolean;
  sequential: boolean;
  emailSubject: string;
  inviteHeading: string;
  inviteButtonLabel: string;
  inviteFooter: string;
  completionEdits: { subject: string; heading: string; message: string; footer: string };
  journey: { eyebrow: string; title: string } | null;
  emailReplyTo: string;
  signers: Array<{ email: string; name: string | null }>;
  deliveryEmails: string[];
  placements: MultisigManualPlacement[];
};

/**
 * Create the document row, then either the multisig flow (Documenso document + Office-sent
 * invitations) or the waiver flow (direct-link template). `fail` names what went wrong:
 * no_row = the row could not be created, documenso = Documenso refused.
 */
export async function createOfficeEsignDocument({
  username,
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
}: OfficeEsignUpload): Promise<
  | { fail: "no_row" | "documenso"; error: string; json?: undefined }
  | { fail?: undefined; json: Record<string, unknown> }
> {
  // 1) Create the legal_documents row (Office origin).
  const slug = `${slugify(title)}-${Date.now().toString(36)}`;
  const doc = await createOfficeLegalDocument(db, { slug, title });
  if (!doc) return { fail: "no_row" as const, error: "Could not create document row" };

  // Certificate preference + original page count (the strip keeps exactly these pages).
  const pageCount = await getPdfPageCount(pdf).catch(() => null);
  await setLegalDocumentCertPrefs(db, doc.id, includeCertificate, pageCount).catch(() => {});

  // ── multisig: document flow — Office emails each named signer their own link NOW ──
  if (kind === "multisig") {
    // The invitation, exactly as it will arrive. Built before the send so the same object
    // is both what we mail and what we store — the later signers in a sequential chain are
    // invited by the completion webhook, days later, and must read these same words.
    const invite = inviteTemplateFrom(title, {
      subject: emailSubject,
      heading: inviteHeading,
      message: note,
      buttonLabel: inviteButtonLabel,
      footer: inviteFooter,
      replyTo: emailReplyTo,
      ...(journey ? { journey } : {}),
    });
    let result;
    try {
      result = await createAndDistributeMultisigFromPdf(pdf, title, signers, {
        // Recorded on the document so Documenso's own remaining surfaces (its reminder,
        // its signing page) say what the signer was actually told — but it emails nobody.
        subject: invite.subject,
        message: invite.message,
        ...(emailReplyTo ? { emailReplyTo } : {}),
        sequential,
        selfDistribute: true,
        redirectUrl: SIGN_COMPLETE_URL,
        ...(placements.length ? { placements } : {}),
      });
    } catch (err) {
      return {
        fail: "documenso" as const,
        error: `Documenso multisig creation failed: ${err instanceof Error ? err.message : String(err)}`,
      };
    }

    await markLegalDocumentMultisig(db, doc.id, result.documensoDocumentId);
    // The completion webhook reads this list and mails the signed PDF to exactly it.
    await setLegalDocumentDelivery(db, doc.id, deliveryEmails).catch(() => {});
    // Store the invitation BEFORE anything is mailed: it is also the flag that says we own
    // this chain, and the webhook must never advance a document it thinks Documenso runs.
    await setLegalDocumentInvite(db, doc.id, invite);
    await setLegalDocumentCompletion(db, doc.id, completionTemplateFrom(title, completionEdits)).catch(() => {});
    await recordLegalDocumentEvent(db, {
      legalDocumentId: doc.id,
      kind: "created",
      actorEmail: (await readStaff()).find((x) => x.username === username)?.email ?? null,
      detail: { by: username, signers: signers.length, sequential, delivery: deliveryEmails },
    }).catch(() => {});

    const recipientByEmail = new Map(result.recipients.map((r) => [r.email, r.recipientId]));
    const signerInputs: InsertSignerInput[] = [];
    for (const [i, s] of signers.entries()) {
      const member = await getMemberByEmail(db, s.email).catch(() => null);
      signerInputs.push({
        signerEmail: s.email,
        signerName: s.name,
        signingOrder: i + 1,
        memberId: member?.id ?? null,
        documensoRecipientId: recipientByEmail.get(s.email) ?? null,
        // Everyone starts 'pending'. The roster has to exist before a single invitation
        // goes out — a signer could open their link and sign in the next second — and
        // 'sent' is then written per address, by the send that actually succeeded.
        status: "pending",
      });
    }
    await insertLegalDocumentSigners(db, doc.id, signerInputs);

    // Who gets invited now: everyone on a parallel document, only the first signer on a
    // sequential one (the completion webhook invites each next signer as their turn comes).
    const tokenByEmail = new Map(
      result.recipients.filter((r) => r.token).map((r) => [r.email, r.token as string]),
    );
    // Every token the document was created with, hashed onto its signer row — including the
    // ones nobody is mailed yet, since a sequential chain's later links already exist and are
    // valid. The hash is all that is kept; it is what lets each signer's own page name their
    // document and greet them instead of rendering an anonymous frame around a stranger's PDF.
    for (const [email, token] of tokenByEmail) {
      await rememberSigningToken(db, result.documensoDocumentId, email, token).catch(() => {});
    }
    // And what each of them was asked for, in the order they will meet it. The send just
    // resolved those boxes — the operator's placement or the auto-stacked default — and this
    // is the only moment they are known here, so the signer's page can say "2 of 5 filled"
    // instead of counting into the dark. Best-effort: a document still sends without it.
    for (const r of result.recipients) {
      if (!r.fieldPlan?.length) continue;
      await rememberSignerFieldPlan(db, result.documensoDocumentId, r.email, r.fieldPlan).catch(
        () => {},
      );
    }
    const byOrder = [...signers.entries()].sort(([a], [b]) => a - b);
    const inviteNow = sequential ? byOrder.slice(0, 1) : byOrder;
    const invited: string[] = [];
    const failed: string[] = [];
    for (const [, s] of inviteNow) {
      const token = tokenByEmail.get(s.email);
      if (!token) {
        failed.push(s.email);
        continue;
      }
      const rendered = renderSigningInvite({
        template: invite,
        url: signingUrl(token),
        signerName: s.name,
      });
      try {
        await sendMail({
          to: s.email,
          ...(s.name ? { toName: s.name } : {}),
          subject: rendered.subject,
          text: rendered.text,
          html: rendered.html,
          ...(invite.replyTo ? { replyTo: invite.replyTo } : {}),
        });
      } catch {
        // The row stays 'pending' — but a mailer can fail AFTER the message left, so this
        // is reported, not retried. Re-inviting is the operator's call, never ours.
        failed.push(s.email);
        continue;
      }
      await markSignerSentByEmail(db, result.documensoDocumentId, s.email).catch(() => {});
      invited.push(s.email);
      await recordLegalDocumentEvent(db, {
        legalDocumentId: doc.id,
        kind: "invited",
        actorEmail: s.email,
        detail: { order: signers.findIndex((x) => x.email === s.email) + 1 },
      }).catch(() => {});
    }

    // Outbox rows so the Activity view shows each dispatch that actually happened.
    for (const s of signerInputs) {
      if (!invited.includes(s.signerEmail)) continue;
      await insertLegalSend(db, {
        legalDocumentId: doc.id,
        recipientEmail: s.signerEmail,
        recipientName: s.signerName ?? null,
        recipientMemberId: s.memberId ?? null,
        sentBy: username,
        channel: "email",
        note: note || null,
        directToken: null,
      });
    }

    return {
      json: {
        ok: true,
        document: {
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          version: doc.version,
          kind: "multisig",
          sendable: false,
          shareUrl: null,
          signerCount: signers.length,
          sequential,
          deliveryCount: deliveryEmails.length,
          invitedCount: invited.length,
          ...(failed.length ? { inviteFailed: failed } : {}),
        },
      },
    };
  }

  // 2) Upload to Documenso → direct-link template (signature + auto-date field placed for us).
  let templateId: number;
  let token: string;
  try {
    ({ templateId, token } = await createDirectLinkTemplateFromPdf(pdf, title));
  } catch (err) {
    return {
      fail: "documenso" as const,
      error: `Documenso template creation failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  // 3) Link the template + direct token back onto the row.
  const linked = await setDocumensoTemplate(db, doc.id, templateId, token);

  return {
    json: {
      ok: true,
      document: {
        id: doc.id,
        title: doc.title,
        slug: doc.slug,
        version: doc.version,
        kind: "waiver",
        sendable: true,
        shareUrl: directLinkUrl(token),
      },
      _ok: Boolean(linked),
    },
  };
}

/** Soft-delete an Office document and retire its Documenso envelope; null = not found. */
export async function retireOfficeEsignDocument(id: string) {
  const removed = await deactivateOfficeLegalDocument(db, id);
  if (!removed) return null;

  let envelopeRetired = false;
  if (removed.documensoDocumentId) {
    try {
      const outcome = await retireMultisigDocument(removed.documensoDocumentId);
      envelopeRetired = outcome.retired;
      if (!outcome.retired) {
        console.warn(
          `[esign] document ${id}: left Documenso envelope ${removed.documensoDocumentId} standing — ${outcome.reason}`,
        );
      }
    } catch (e) {
      console.error(
        `[esign] document ${id}: could not retire Documenso envelope ${removed.documensoDocumentId}`,
        e,
      );
    }
  }
  return { id: removed.id, envelopeRetired };
}
