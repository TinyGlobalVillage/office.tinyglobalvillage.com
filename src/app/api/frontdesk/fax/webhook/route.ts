// POST /api/frontdesk/fax/webhook — the fax carrier's progress reports (queued → sending → delivered | failed).
// Public by necessity (listed in proxy.ts); every request must carry the carrier's signature over the raw
// body, or it is refused. Reports arrive more than once and out of order; the store handles both.
import { type NextRequest, NextResponse } from "next/server";
import { faxProvider } from "@/lib/frontdesk/fax/provider";
import { FAX_PROVIDER, recordFaxEvent } from "@/lib/frontdesk/fax/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const provider = faxProvider(FAX_PROVIDER);
  if (!provider?.configured()) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const rawBody = await req.text();
  if (!(await provider.verifyWebhook({ rawBody, headers: req.headers }))) {
    console.warn(`[frontdesk/fax/webhook] signature refused, bodyLen=${rawBody.length}`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }
  const ev = provider.parseWebhook(rawBody);
  if (!ev) return NextResponse.json({ ok: true });
  try {
    await recordFaxEvent(provider, ev);
  } catch (e) {
    console.error(`[frontdesk/fax/webhook] could not record ${ev.status}: ${e instanceof Error ? e.name : "error"}`);
    return NextResponse.json({ error: "Try again" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
