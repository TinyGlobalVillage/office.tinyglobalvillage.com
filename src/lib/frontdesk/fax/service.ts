// Sending a fax, start to finish: check the file, count its pages, hold the day's pages, keep a private
// copy the carrier fetches through a short-lived signed link, hand it over, and tidy up when it is done.
// The file and its link are never logged; the copy is deleted the moment the fax is delivered or failed.
import "server-only";
import { getPdfPageCount, prependCoverPage } from "@tgv/module-documenso/server";
import type { StorageScope } from "@tgv/module-storage/server";
import { houseScope, storageAdapter } from "@/lib/storage/deps";
import { memberIdForUsername } from "@/lib/member-auth/bridge";
import { toE164 } from "../store";
import { listDids } from "../dids";
import { readTelnyxEnv } from "../telnyx";
import { FaxNotConfigured, FaxRefused, faxProvider, type FaxProvider } from "./provider";
import "./telnyx-fax";
import { applyFaxEvent, archiveFaxes, failFax, finishedWithCopy, getFax, reserveFax, setFaxAccepted, setFaxStored, takeQuietFaxes, type FaxRow } from "./store";

export const FAX_PROVIDER = "telnyx";
export const FAX_MAX_BYTES = 20 * 1024 * 1024;
/** How long the carrier has to fetch the file. */
const LINK_TTL_SECS = 15 * 60;
/** How long the private copy of a FAILED fax is kept, so it can be sent again without choosing the file again. */
export const RESEND_KEEP_SECS = 24 * 60 * 60;
const E164 = /^\+[1-9][0-9]{6,14}$/;

export class FaxInputError extends Error {
  status: number;
  constructor(message: string, status = 400) { super(message); this.name = "FaxInputError"; this.status = status; }
}

type Signing = { signedUrl(key: string, ttlSeconds?: number): Promise<string>; isPublic(key: string): boolean };
const canSign = (a: unknown): a is Signing => typeof (a as Signing).signedUrl === "function" && typeof (a as Signing).isPublic === "function";

/** The public address carriers reach this Office on. Null in development: nothing outside can reach it. */
export function faxPublicBase(): string | null {
  // A lane's env file is a copy of the live one, so the address alone does not tell a preview from the real Office.
  if (process.env.NODE_ENV !== "production") return null;
  const base = (process.env.FAX_PUBLIC_BASE_URL || process.env.NEXTAUTH_URL || "").trim().replace(/\/$/, "");
  if (!/^https:\/\//.test(base) || /localhost|127\.0\.0\.1/.test(base)) return null;
  return base;
}

/** Numbers a fax may go out from: the Front Desk's own. */
export function faxFromNumbers(): Array<{ e164: string; label: string }> {
  const dids = listDids().filter((d) => E164.test(d.e164)).map((d) => ({ e164: d.e164, label: d.label }));
  const env = readTelnyxEnv()?.frontdeskDid;
  if (env && E164.test(env) && !dids.some((d) => d.e164 === env)) dids.unshift({ e164: env, label: "Front Desk" });
  return dids;
}

export function faxReadiness(): { ready: boolean; why: string | null; provider: FaxProvider | null } {
  const provider = faxProvider(FAX_PROVIDER);
  if (!provider?.configured()) return { ready: false, why: "The fax service is not connected on this server.", provider };
  if (!faxPublicBase()) return { ready: false, why: "Faxes can only be sent from the live Office.", provider };
  if (!canSign(storageAdapter())) return { ready: false, why: "Private file storage is not available on this server.", provider };
  if (!faxFromNumbers().length) return { ready: false, why: "There is no Front Desk number to send from.", provider };
  return { ready: true, why: null, provider };
}

/** Whose files "From TGV storage" lists: the sender's OWN library (a file is always its maker's). */
export async function faxSenderScope(username: string): Promise<StorageScope | null> {
  const [house, memberId] = await Promise.all([houseScope(), memberIdForUsername(username)]);
  if (!house || !memberId) return null;
  return { tenantSlug: house.tenantSlug, siteId: house.siteId, memberId, role: "member" };
}

export type SendFaxInput = {
  sentBy: string;
  to: string;
  toName?: string | null;
  from?: string | null;
  filename: string;
  pdf: Buffer;
  cover?: { subject?: string | null; note?: string | null; fromName?: string | null } | null;
};

export async function sendFax(input: SendFaxInput): Promise<FaxRow> {
  const { ready, why, provider } = faxReadiness();
  if (!ready || !provider) throw new FaxNotConfigured(why ?? undefined);
  const base = faxPublicBase()!;
  const store = storageAdapter();
  if (!canSign(store)) throw new FaxNotConfigured();

  const to = toE164(input.to);
  if (!to || !E164.test(to)) throw new FaxInputError("That is not a fax number we can dial. Use the full number, with country code if it is outside the US or Canada.");
  const numbers = faxFromNumbers();
  const from = (input.from && numbers.find((n) => n.e164 === toE164(input.from!))?.e164) || numbers[0].e164;
  if (to === from) throw new FaxInputError("That is our own number.");

  if (input.pdf.length > FAX_MAX_BYTES) throw new FaxInputError("That file is over 20 MB.", 413);
  if (input.pdf.subarray(0, 1024).indexOf("%PDF-") < 0) throw new FaxInputError("Only PDF files can be faxed.", 415);
  const filename = (input.filename || "document.pdf").replace(/[\u0000-\u001f\\/]/g, " ").trim().slice(0, 255) || "document.pdf";
  const toName = input.toName?.trim().slice(0, 120) || null;

  let pdf = input.pdf;
  let pages: number;
  try {
    pages = await getPdfPageCount(pdf);
    if (input.cover) {
      pdf = await prependCoverPage(pdf, {
        heading: "FAX",
        rows: [
          ["To", toName ? `${toName}  ${to}` : to],
          ["From", input.cover.fromName?.trim() ? `${input.cover.fromName.trim()}  ${from}` : from],
          ["Date", new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: process.env.FAX_DAY_TZ?.trim() || "America/Los_Angeles" })],
          ["Pages", `${pages + 1} (with this cover)`],
          ["Subject", input.cover.subject?.slice(0, 70)],
        ],
        note: input.cover.note?.slice(0, 1500),
      });
      pages += 1;
    }
  } catch {
    throw new FaxInputError("This PDF could not be read. If it is password-protected, save an unprotected copy and try again.", 422);
  }
  if (pages < 1) throw new FaxInputError("This PDF has no pages.", 422);
  if (pages > 350) throw new FaxInputError("A fax can have at most 350 pages.", 422);
  return dispatchFax({ sentBy: input.sentBy, from, to, toName, filename, pdf, pages, hasCover: !!input.cover });
}

/**
 * Send a failed fax again: same number, same name, same pages (cover included), from the private copy
 * kept for that. It is a new fax with its own row, counted against today like any other; the old row
 * gives up its copy once the new one is on its way.
 */
export async function resendFax(id: string, sentBy: string): Promise<FaxRow> {
  const old = await getFax(id);
  if (!old) throw new FaxInputError("That fax was not found.", 404);
  if (old.status !== "failed") throw new FaxInputError("Only a fax that failed can be sent again.", 409);
  const gone = new FaxInputError("The file of that fax is no longer kept. Please send it again from the start.", 410);
  if (!old.storageKey) throw gone;
  let pdf: Buffer;
  try { pdf = await storageAdapter().read(old.storageKey); } catch { throw gone; }
  const numbers = faxFromNumbers();
  const from = numbers.find((n) => n.e164 === old.fromE164)?.e164 ?? numbers[0]?.e164;
  if (!from) throw new FaxNotConfigured();
  const fax = await dispatchFax({ sentBy, from, to: old.toE164, toName: old.toName, filename: old.filename, pdf, pages: old.pages, hasCover: old.hasCover });
  await dropCopy(old);
  return fax;
}

/** Hold the day's pages, keep the private copy, and hand a checked PDF to the carrier. */
async function dispatchFax(job: { sentBy: string; from: string; to: string; toName: string | null; filename: string; pdf: Buffer; pages: number; hasCover: boolean }): Promise<FaxRow> {
  const { ready, why, provider } = faxReadiness();
  if (!ready || !provider) throw new FaxNotConfigured(why ?? undefined);
  const base = faxPublicBase()!;
  const store = storageAdapter();
  if (!canSign(store)) throw new FaxNotConfigured();
  const { from, to, pdf, pages } = job;

  const held = await reserveFax({ sentBy: job.sentBy, provider: provider.name, fromE164: from, toE164: to, toName: job.toName, filename: job.filename, pages, hasCover: job.hasCover });
  if (!held.ok) {
    const left = Math.max(0, held.settings.pagesPerDay - held.used);
    throw new FaxInputError(
      held.why === "off" ? "Fax sending is switched off."
        : held.why === "too_long" ? `This fax is ${pages} pages; the limit for one fax is ${held.settings.maxPagesPerFax}.`
        : `This fax is ${pages} pages and today has ${left} of ${held.settings.pagesPerDay} left. The limit resets at midnight.`,
      held.why === "off" ? 403 : 429,
    );
  }
  const fax = held.fax;
  startFaxSweep();
  const key = `fax/${fax.createdAt.slice(0, 7)}/${fax.id}.pdf`;
  if (store.isPublic(key)) throw new FaxNotConfigured();
  let providerFaxId: string;
  try {
    // The key is recorded before the bytes are written, so a copy can never exist that no row points at.
    await setFaxStored(fax.id, key);
    await store.write(key, pdf, "application/pdf");
    const mediaUrl = await store.signedUrl(key, LINK_TTL_SECS);
    ({ providerFaxId } = await provider.send({ fromE164: from, toE164: to, mediaUrl, webhookUrl: `${base}/api/frontdesk/fax/webhook` }));
  } catch (e) {
    if (e instanceof FaxRefused || e instanceof FaxNotConfigured) {
      // A definite no: nothing went out and the pages are free again. The copy is kept, as for any
      // failed fax, until its time for Resend is over.
      await failFax(fax.id, "refused_by_service").catch(() => {});
      throw e;
    }
    // No clear answer. The carrier may have taken it, so the pages stay counted; the copy stays as
    // for any failed fax (the sweep removes it).
    await failFax(fax.id, "outcome_unknown").catch(() => {});
    console.error(`[fax] no clear answer for ${fax.id}: ${e instanceof Error ? e.name : "error"}`);
    throw new FaxRefused("The fax service did not answer, so we cannot tell whether this fax went out. Check with the recipient before sending it again.");
  }
  // Accepted. From here the fax is on its way whatever happens to our own bookkeeping.
  await setFaxAccepted(fax.id, providerFaxId).catch(async () => { await setFaxAccepted(fax.id, providerFaxId).catch(() => {}); });
  return { ...fax, storageKey: key, providerFaxId };
}

/** Delete the private copy of a fax. */
async function dropCopy(fax: Pick<FaxRow, "id" | "storageKey">): Promise<void> {
  if (!fax.storageKey) return;
  try {
    await storageAdapter().remove(fax.storageKey);
    await setFaxStored(fax.id, null);
  } catch (e) {
    console.warn(`[fax] could not delete the copy of ${fax.id}: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** Clear one finished fax (or, with null, all of them) from the Sent list. An archived fax cannot be
 *  sent again, so any copy kept for Resend goes with it. Returns how many were cleared. */
export async function archiveFax(id: string | null): Promise<number> {
  const cleared = await archiveFaxes(id);
  for (const fax of cleared) await dropCopy(fax);
  return cleared.length;
}

/** A verified carrier report. */
export async function recordFaxEvent(provider: FaxProvider, ev: Parameters<typeof applyFaxEvent>[1]): Promise<void> {
  const changed = await applyFaxEvent(provider.name, ev);
  // Delivered: the copy goes at once. Failed: it is kept a day for Resend, then the sweep removes it.
  if (changed?.status === "delivered") await dropCopy(changed);
}

/** A report should come within minutes; these are the waits before we stop trusting silence. */
const QUIET_SECS = 180;
const NO_ID_GIVE_UP_MS = 20 * 60_000;
const GIVE_UP_MS = 3 * 60 * 60_000;

/** Ask the carrier about faxes it has gone quiet on, close the ones nobody can account for, and delete
 *  any private copy a finished fax still has. Runs on a timer (startFaxSweep) and whenever a list is read. */
export async function reconcileQuietFaxes(): Promise<void> {
  const provider = faxProvider(FAX_PROVIDER);
  if (provider?.configured()) {
    for (const fax of await takeQuietFaxes(QUIET_SECS)) {
      const age = Date.now() - new Date(fax.createdAt).getTime();
      try {
        if (!fax.providerFaxId) {
          // The request that made it ended without recording an answer.
          if (age > NO_ID_GIVE_UP_MS) await failFax(fax.id, "outcome_unknown");
          continue;
        }
        const ev = await provider.fetch(fax.providerFaxId);
        if (ev && ev.status !== fax.status) await recordFaxEvent(provider, ev);
        else if (!ev || age > GIVE_UP_MS) await failFax(fax.id, "outcome_unknown");
      } catch { /* the next sweep tries again */ }
    }
  }
  // Delivered: link lifetime plus a margin, by then nobody can still be fetching the copy. Failed: the day it is kept for Resend.
  for (const fax of await finishedWithCopy(LINK_TTL_SECS + 300, RESEND_KEEP_SECS)) await dropCopy(fax);
}

let sweep: ReturnType<typeof setInterval> | null = null;
/** Keep the sweep running for as long as this server does (started by instrumentation and by any send). */
export function startFaxSweep(): void {
  if (sweep) return;
  sweep = setInterval(() => { void reconcileQuietFaxes().catch(() => {}); }, 2 * 60_000);
  sweep.unref?.();
}
