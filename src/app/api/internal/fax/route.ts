// /api/internal/fax — the same fax desk, asked for by TGV's phone drawer (Gio 2026-12-30: "i should be able to
// send this from the phone drawer on TGV"). tinyglobalvillage.com calls it server to server; no browser does.
//
// Who is asking: INTERNAL_API_SECRET in x-internal-secret, and the staff member the fax is for in
// x-operator-member-id. tgv.com has already checked that member may use the platform's own phone; this route
// checks again that they are platform staff, so a mistake on the other side cannot widen who spends TGV's money.
// Fails closed: no secret set, no answer.
//
//   GET            → the fax state (as /api/frontdesk/fax)
//   GET ?files=1   → that member's own stored PDFs (&q= to search)
//   POST multipart → send (as /api/frontdesk/fax); the fax is kept under the member's name
//
// The platform's carrier key stays in Office: tgv.com never holds it.
import { createHmac, timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import type { StorageScope } from "@tgv/module-storage/server";
import { pgPool } from "@/lib/pg-pool";
import { houseScope } from "@/lib/storage/deps";
import { faxFilesResponse, faxSendResponse, faxStateResponse } from "@/lib/frontdesk/fax/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Compared as fixed-length digests, so neither the secret's length nor its content shows in the timing. */
function secretOk(req: NextRequest): boolean {
  const expected = process.env.INTERNAL_API_SECRET;
  const provided = req.headers.get("x-internal-secret");
  if (!expected || !provided) return false;
  const a = createHmac("sha256", "cmp").update(provided).digest();
  const b = createHmac("sha256", "cmp").update(expected).digest();
  return timingSafeEqual(a, b);
}

type Staff = { memberId: string; name: string };

async function staffOf(req: NextRequest): Promise<Staff | NextResponse> {
  if (!secretOk(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.headers.get("x-operator-member-id")?.trim() ?? "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const r = await pgPool.query<{ name: string | null }>(
    `SELECT coalesce(nullif(trim(name), ''), nullif(username, '')) AS name
       FROM public.members WHERE id = $1::uuid AND is_staff AND deleted_at IS NULL LIMIT 1`,
    [id],
  );
  if (!r.rows[0]) return NextResponse.json({ error: "Only TGV staff can send faxes." }, { status: 403 });
  return { memberId: id, name: (r.rows[0].name ?? "").slice(0, 80) || "TGV staff" };
}

async function scopeOf(staff: Staff): Promise<StorageScope | null> {
  const house = await houseScope();
  return house ? { tenantSlug: house.tenantSlug, siteId: house.siteId, memberId: staff.memberId, role: "member" } : null;
}

export async function GET(req: NextRequest) {
  const staff = await staffOf(req);
  if (staff instanceof NextResponse) return staff;
  if (req.nextUrl.searchParams.get("files")) {
    return faxFilesResponse(await scopeOf(staff).catch(() => null), req.nextUrl.searchParams.get("q") ?? "");
  }
  return faxStateResponse();
}

export async function POST(req: NextRequest) {
  const staff = await staffOf(req);
  if (staff instanceof NextResponse) return staff;
  return faxSendResponse(req, staff.name, () => scopeOf(staff));
}
