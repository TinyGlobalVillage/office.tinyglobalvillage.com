// /api/frontdesk/fax — Front Desk → Fax (Gio 2026-12-30). Staff only (any signed-in Office user).
//   GET  → { ready, why, settings, usedToday, numbers, pagePriceUsd, faxes }
//   POST → multipart: to, toName?, from?, file (a PDF) | storageFileId (a PDF in the sender's own TGV storage),
//          cover? ("1"), coverSubject?, coverNote?, coverFrom?   → { fax }
// The answers are lib/frontdesk/fax/http.ts, shared with the internal seam TGV's phone drawer uses.
// The file never appears in a log line; the copy kept for the carrier is deleted when the fax is done.
import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { faxSendResponse, faxStateResponse } from "@/lib/frontdesk/fax/http";
import { faxSenderScope } from "@/lib/frontdesk/fax/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return faxStateResponse();
}

export async function POST(req: NextRequest) {
  const token = await requireAuth(req);
  const username = token?.username ?? token?.sub ?? "";
  if (!token || !username) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return faxSendResponse(req, username, () => faxSenderScope(username));
}
