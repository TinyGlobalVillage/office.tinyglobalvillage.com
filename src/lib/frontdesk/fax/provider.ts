// Fax provider interface. Telnyx is the first implementation (./telnyx-fax.ts); a second carrier is a
// sibling file registered here. Nothing outside this folder names a carrier.
import "server-only";

export type FaxStatus = "queued" | "sending" | "delivered" | "failed";

export type FaxSendInput = {
  fromE164: string;
  toE164: string;
  /** A short-lived signed link to the PDF. Never a public address, never logged. */
  mediaUrl: string;
  /** Where the carrier reports this fax's progress. */
  webhookUrl: string;
};

export type FaxEvent = {
  providerFaxId: string;
  status: FaxStatus;
  failureReason: string | null;
  pagesSent: number | null;
  durationSecs: number | null;
};

export interface FaxProvider {
  readonly name: string;
  /** Listed price of one sent page, in US dollars, for display. Line time is billed on top. */
  readonly pagePriceUsd: number;
  configured(): boolean;
  send(input: FaxSendInput): Promise<{ providerFaxId: string }>;
  /** Ask the carrier where a fax stands (used when a webhook went missing). Null = unknown to it. */
  fetch(providerFaxId: string): Promise<FaxEvent | null>;
  /** True only for a webhook the carrier really signed. */
  verifyWebhook(input: { rawBody: string; headers: Headers }): Promise<boolean>;
  /** The fax event in a verified webhook body, or null when it is not about an outbound fax. */
  parseWebhook(rawBody: string): FaxEvent | null;
}

export class FaxNotConfigured extends Error {
  constructor(what = "Fax is not set up on this server.") { super(what); this.name = "FaxNotConfigured"; }
}
/** The carrier said no. `message` is safe to show to staff. */
export class FaxRefused extends Error {
  constructor(message: string) { super(message); this.name = "FaxRefused"; }
}

const providers = new Map<string, FaxProvider>();
export function registerFaxProvider(p: FaxProvider): void { providers.set(p.name, p); }
export function faxProvider(name: string): FaxProvider | null { return providers.get(name) ?? null; }
