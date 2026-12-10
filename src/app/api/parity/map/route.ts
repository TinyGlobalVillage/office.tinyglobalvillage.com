// GET /api/parity/map — staff. The screen map (Gio 2026-12-09): every screen a row, eight kinds of device the
// columns, four checks per cell, plus coverage and the unmapped list. Written by utils/scripts/parity/checks.mjs.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { readMap } from "@/lib/parity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ ok: true, map: await readMap() });
}
