// /api/admin/fundraiser — the staff view of every fundraiser on tgv.com (Fundraiser tile).
//
//   GET   the beta switch's state, totals, and one row per fundraiser.
//   POST  { id, close: true }   staff-close a fundraiser (it stops taking gifts; its coordinator
//                               cannot reopen it), or { id, close: false } to lift that hold.
//
// Reads tgv_db DIRECTLY (Office and tgv.com share it; the fundraiser_* tables live in public and are
// granted to tgv_app — tgv.com's manual/0264_fundraiser_grants.sql). Raw db.execute(sql).
// STAFF ONLY: requireStaff (roster admin or employee). Send-to addresses are sealed with a key only
// tgv.com holds and are never read here. Every close / lift writes an admin_audit_log row.
import { type NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/api-staff";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { listFundraisers, setFundraiserStaffClose } from "@/lib/fundraiser/fundraiser.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  try {
    const { flag, totals, fundraisers } = await listFundraisers();
    return NextResponse.json({ flag, totals, fundraisers, viewerRole: gate.role });
  } catch (e) {
    return NextResponse.json({ error: "read_failed", detail: String((e as Error)?.message ?? e).slice(0, 300) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireStaff(req);
  if (gate instanceof NextResponse) return gate;
  const body = (await req.json().catch(() => null)) as { id?: unknown; close?: unknown } | null;
  const id = typeof body?.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id) ? body.id : null;
  if (!id || typeof body?.close !== "boolean") return NextResponse.json({ error: "invalid_body" }, { status: 400 });

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const after = await setFundraiserStaffClose(id, body.close, actorUserId, gate.username);
  if (!after) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true, status: after.status, closedByStaff: after.closed_by_staff });
}
