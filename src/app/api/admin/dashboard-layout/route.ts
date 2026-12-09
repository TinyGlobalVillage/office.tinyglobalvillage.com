// /api/admin/dashboard-layout — the fleet's dashboard LAYOUT policy.
//
// Sibling of /api/admin/dashboard-config, and the distinction between them matters:
//   • dashboard-config  → WHICH FEATURES exist at all (platform_feature_flags, off/admin/on).
//   • this              → WHOSE ARRANGEMENT of them everyone sees (dashboard_layout_canon).
//
//   GET → { mode, hasLayout, updatedBy, updatedAt, personalLayouts }
//   PUT { mode: 'overwritten' | 'custom' }  → flip the switch; audited.
//   DELETE → clear the published tree, so the fleet falls back to the layout built from the
//            feature registry. Audited. Does NOT touch the mode.
//
// Gio 2026-08-05: "a toggle between overwritten (which resets all users to the default settings of
// their dashboard) and custom, and right now we'll keep it on overwritten so I can tweak how I need
// it to tweak and it reach everyone."
//
// NOTHING HERE DELETES A MEMBER'S ARRANGEMENT. `overwritten` makes the canon win at RENDER time and
// leaves member_dashboard_layout alone, so flipping to `custom` hands everyone their own layout
// back. A switch that destroyed data on the way through would be a one-way door wearing a toggle's
// clothes. `personalLayouts` in the GET is how many rows are sitting there waiting, so the operator
// can see what `custom` would restore before choosing it.
//
// The canon TREE is published from HQ's own dashboard (arrange it, save, done) rather than edited
// here — Office has no dashboard to arrange. This route owns the switch and the reset.
//
// Raw SQL via db.execute(): this table isn't in Office's drizzle schema, and @tgv registry tables
// trip the cross-bundle is(Column) check anyway (memory feedback_drizzle_turbopack_select_fields).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import {
  type Mode,
  MODES,
  readLayoutState,
  setLayoutMode,
  clearLayoutCanon,
} from "@/lib/dashboard/layout.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  try {
    return NextResponse.json({ ok: true, ...(await readLayoutState()) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message ?? e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  // Audit integrity over convenience: no resolvable actor uuid → refuse. Same rule as the feature
  // killswitch beside it, and for a bigger blast radius — this one changes every dashboard at once.
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json({ ok: false, error: "Admin actor not registered in users table" }, { status: 403 });
  }

  let body: { mode?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const mode = (body.mode ?? "").trim() as Mode;
  if (!MODES.includes(mode)) {
    return NextResponse.json({ ok: false, error: "mode must be overwritten | custom" }, { status: 400 });
  }

  try {
    const result = await setLayoutMode(mode, actorUserId, gate.username);
    return NextResponse.json({ ok: true, ...result, ...(await readLayoutState()) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message ?? e) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json({ ok: false, error: "Admin actor not registered in users table" }, { status: 403 });
  }
  try {
    await clearLayoutCanon(actorUserId, gate.username);
    return NextResponse.json({ ok: true, ...(await readLayoutState()) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message ?? e) }, { status: 500 });
  }
}
