// GET /api/frontdesk/fax/files?q= — the PDFs in the signed-in staff member's own TGV storage, newest first, for the
// Fax tab's "From TGV storage" list. Names and sizes only; the bytes are read on the server at send time.
import { type NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { faxFilesResponse } from "@/lib/frontdesk/fax/http";
import { faxSenderScope } from "@/lib/frontdesk/fax/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return faxFilesResponse(await faxSenderScope(token.username ?? token.sub ?? "").catch(() => null), req.nextUrl.searchParams.get("q") ?? "");
}
