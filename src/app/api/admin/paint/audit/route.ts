// GET /api/admin/paint/audit?limit=100 (t338 P6) → { ok, rows } the Paint / Looks governance trail from
// admin_audit_log: platform Look CRUD, paint migrations, component-version syncs. TGV staff only.
import { NextResponse, type NextRequest } from "next/server";
import { requireTgvStaff } from "@/lib/tgv-staff";
import { readPaintAudit } from "@/lib/paint/paintLooksStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? 100) || 100;
  return NextResponse.json({ ok: true, rows: await readPaintAudit(limit) });
}
