// /api/admin/dashboard-config — GLOBAL dashboard feature killswitch (3-state).
//
// GET → all platform_feature_flags rows { feature_key, state, updated_at, updated_by }.
// PUT { featureKey, state } → set one flag's state ('off' | 'admin' | 'on'); audited.
//
//   off   = feature hidden for EVERYONE (members AND admins)
//   admin = visible ONLY to platform admins (preview/test before launch)
//   on    = no global restriction; the per-member dashboard_features toggle decides
//
// Office only WRITES these flags. Each tenant dashboard ENFORCES them in its
// feature resolution (a one-line filter that reads this table — see
// docs/dashboard-feature-flags-enforcement.md, handed to the tgv.com lane).
//
// Raw SQL via db.execute() — this table isn't in the drizzle schema, and @tgv
// registry tables trip the cross-bundle is(Column) check anyway (memory
// feedback_drizzle_turbopack_select_fields). Audit writes use schema.adminAuditLog.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import {
  type FlagState,
  STATES,
  listFeatureFlags,
  setFeatureFlag,
} from "@/lib/dashboard/feature-flags.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const flags = await listFeatureFlags();
  return NextResponse.json({ ok: true, flags });
}

export async function PUT(req: NextRequest) {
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

  let body: { featureKey?: string; state?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const featureKey = (body.featureKey ?? "").trim();
  const state = (body.state ?? "").trim() as FlagState;
  if (!featureKey) {
    return NextResponse.json({ ok: false, error: "featureKey required" }, { status: 400 });
  }
  if (!STATES.includes(state)) {
    return NextResponse.json(
      { ok: false, error: "state must be off | admin | on" },
      { status: 400 },
    );
  }

  const result = await setFeatureFlag(featureKey, state, actorUserId, gate.username);

  return NextResponse.json(result);
}
