// /api/admin/members/founding — Yellow Pages founding-members master toggle.
//
// Founding members (SCOPE.md §2 of @tgv/module-yellow-pages) hold UNLIMITED
// listings at billing='founding' — the billing run only ever charges 'token'.
// This is the PLATFORM-side (tgv_app) Office surface; tenant roles can only
// READ their own status via RLS.
//
// GET  → union of every known member that could be toggled:
//        (a) yellow_pages_founding_members rows  (source 'founding')
//        (b) yellow_pages_role_bindings rows     (source 'site' — known tenant Sites)
//        (c) public.villager_sites rows           (source 'tenant' — platform deployments)
//        each as { site_id, label, source, active, revoked_at }.
// POST { siteId, on, label?, note? } → mirrors applyFoundingToggle() in
//        @tgv/module-yellow-pages/server/founding.ts (any change there MUST be
//        applied here too — the engine carries the same warning):
//        ON  = upsert + un-revoke + promote the member's 'token' listings to 'founding'
//        OFF = stamp revoked_at + demote 'founding' listings back to 'token',
//              then restore the one-free entitlement if the member ended up
//              with no 'free' listing (members founding since before their
//              first create never got a 'free' row). Writes admin_audit_log.
//
// Office cannot import @tgv/module-yellow-pages server code (and tables from
// @tgv packages trip the cross-bundle is(Column) check — see memory
// feedback_drizzle_turbopack_select_fields), so the yellow_pages_* statements
// are raw SQL via db.execute().
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { listFoundingCandidates, setFoundingMember } from "@/lib/members/founding.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  // Member-aware admin gate (the legacy NextAuth auth() was retired 2026-06-05
  // and returns null in prod). requireAdmin also enforces role==="admin".
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const rows = await listFoundingCandidates();
  return NextResponse.json({ ok: true, rows });
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  // Audit integrity over convenience: no resolvable actor uuid → refuse.
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json(
      { ok: false, error: "Admin actor not registered in users table" },
      { status: 403 },
    );
  }

  let body: { siteId?: string; on?: boolean; label?: string; note?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const siteId = (body.siteId ?? "").trim();
  const on = body.on;
  if (!siteId || typeof on !== "boolean") {
    return NextResponse.json(
      { ok: false, error: "siteId and on (boolean) are required" },
      { status: 400 },
    );
  }
  if (!UUID_RE.test(siteId)) {
    return NextResponse.json(
      { ok: false, error: "siteId must be a uuid" },
      { status: 400 },
    );
  }
  const label =
    typeof body.label === "string" && body.label.trim() ? body.label.trim() : null;
  const note =
    typeof body.note === "string" && body.note.trim() ? body.note.trim() : null;

  const result = await setFoundingMember(siteId, on, label, note, actorUserId, gate.username);

  if (!result.ok) {
    return NextResponse.json(result, { status: 409 });
  }
  return NextResponse.json(result);
}
