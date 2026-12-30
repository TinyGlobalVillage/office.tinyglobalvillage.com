// Telnyx Programmable Fax, as a FaxProvider. Uses the platform's Telnyx account (the same key the
// Front Desk phone uses) and its own Fax Application, which it finds by name or creates on first use.
// The phone server (FreeSWITCH) is not involved.
import "server-only";
import { callTelnyx, readTelnyxEnv, verifyWebhookSignature, TelnyxError, TelnyxNotConfigured } from "../telnyx";
import { FaxNotConfigured, FaxRefused, registerFaxProvider, type FaxEvent, type FaxProvider, type FaxStatus } from "./provider";

const APP_NAME = "TGV Fax";

type FaxApp = { id: string; application_name: string; active?: boolean };
type TelnyxFax = {
  id?: string; fax_id?: string; status?: string; direction?: string; failure_reason?: string | null;
  page_count?: number | null; call_duration_secs?: number | null;
};

let appId: { id: string; at: number } | null = null;

/** The Fax Application's id: env override, else the one named "TGV Fax", made if missing. */
async function faxAppId(webhookUrl: string): Promise<string> {
  const fixed = process.env.TELNYX_FAX_CONNECTION_ID?.trim();
  if (fixed) return fixed;
  if (appId && Date.now() - appId.at < 10 * 60_000) return appId.id;
  const list = await callTelnyx<{ data: FaxApp[] }>("GET", `/fax_applications?filter[application_name][contains]=${encodeURIComponent(APP_NAME)}&page[size]=50`);
  let app = (list.data ?? []).find((a) => a.application_name === APP_NAME && a.active !== false);
  if (!app) {
    const profiles = await callTelnyx<{ data: Array<{ id: string; enabled?: boolean }> }>("GET", "/outbound_voice_profiles?page[size]=50");
    const profile = (profiles.data ?? []).find((p) => p.enabled !== false);
    if (!profile) throw new FaxNotConfigured("The Telnyx account has no outbound voice profile for faxes to go out on.");
    const made = await callTelnyx<{ data: FaxApp }>("POST", "/fax_applications", {
      application_name: APP_NAME,
      webhook_event_url: webhookUrl,
      outbound: { outbound_voice_profile_id: profile.id },
    });
    app = made.data;
  }
  appId = { id: app.id, at: Date.now() };
  return app.id;
}

function statusOf(raw: string | undefined): FaxStatus | null {
  switch (raw) {
    case "queued": case "media.processed": case "media.processing": case "initiated": return "queued";
    case "originated": case "sending": case "sending.started": return "sending";
    case "delivered": return "delivered";
    case "failed": return "failed";
    default: return null;
  }
}

function eventOf(f: TelnyxFax | undefined, eventType?: string): FaxEvent | null {
  if (!f) return null;
  if (f.direction && f.direction !== "outbound") return null;
  const id = f.fax_id ?? f.id;
  const status = statusOf(eventType?.startsWith("fax.") ? eventType.slice(4) : f.status) ?? statusOf(f.status);
  if (!id || !status) return null;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);
  return {
    providerFaxId: id,
    status,
    failureReason: status === "failed" ? String(f.failure_reason ?? "unknown").slice(0, 120) : null,
    pagesSent: n(f.page_count),
    durationSecs: n(f.call_duration_secs),
  };
}

export const telnyxFax: FaxProvider = {
  name: "telnyx",
  pagePriceUsd: 0.007,
  configured: () => readTelnyxEnv() !== null && !!readTelnyxEnv()?.publicKey,
  async send(input) {
    try {
      const connection_id = await faxAppId(input.webhookUrl);
      const res = await callTelnyx<{ data: TelnyxFax }>("POST", "/faxes", {
        connection_id,
        from: input.fromE164,
        to: input.toE164,
        media_url: input.mediaUrl,
        webhook_url: input.webhookUrl,
        quality: "high",
      });
      const id = res.data?.id;
      if (!id) throw new FaxRefused("The fax service did not accept the fax.");
      return { providerFaxId: id };
    } catch (e) {
      if (e instanceof TelnyxNotConfigured) throw new FaxNotConfigured();
      // Only a 4xx is a definite "no". A 5xx or a lost answer may still have been accepted: the caller
      // treats anything else as an unknown outcome.
      if (e instanceof TelnyxError && e.status >= 400 && e.status < 500) {
        // The carrier's own words, without the request (which holds the signed link).
        const errs = (e.body as { errors?: Array<{ title?: string; detail?: string }> } | null)?.errors;
        const said = errs?.map((x) => x.detail || x.title).filter(Boolean).join(" · ").replace(/https?:\/\/\S+/g, "[link]");
        throw new FaxRefused(said ? `The fax service refused it: ${said}`.slice(0, 300) : `The fax service refused it (${e.status}).`);
      }
      throw e;
    }
  },
  async fetch(providerFaxId) {
    try {
      const res = await callTelnyx<{ data: TelnyxFax }>("GET", `/faxes/${encodeURIComponent(providerFaxId)}`);
      return eventOf(res.data);
    } catch (e) {
      if (e instanceof TelnyxError && e.status === 404) return null;
      throw e;
    }
  },
  verifyWebhook: ({ rawBody, headers }) =>
    verifyWebhookSignature({
      rawBody,
      signatureHeader: headers.get("telnyx-signature-ed25519"),
      timestampHeader: headers.get("telnyx-timestamp"),
    }),
  parseWebhook(rawBody) {
    let body: { data?: { event_type?: string; payload?: TelnyxFax } };
    try { body = JSON.parse(rawBody); } catch { return null; }
    const type = body.data?.event_type;
    if (!type?.startsWith("fax.")) return null;
    return eventOf(body.data?.payload, type);
  },
};

registerFaxProvider(telnyxFax);
