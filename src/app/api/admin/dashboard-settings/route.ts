// /api/admin/dashboard-settings — staff-tunable runtime values for the member
// dashboards (dashboard_runtime_settings KV, jsonb values).
//
// GET → all rows { setting_key, value, updated_at, updated_by }.
// PUT { settingKey, value } → upsert one allowlisted setting; audited.
//
// Allowlist (each entry validates its value):
//   undo_depth — integer 1..100; how many destructive actions a member can
//                reverse with cmd/ctrl+Z in one dashboard session.
//
// Office only WRITES these. Each tenant dashboard READS them server-side
// (tgv.com: src/lib/dashboard/runtime-settings.ts) — same cross-app pattern
// as platform_feature_flags / dashboard_layout_canon.
//
// Raw SQL via db.execute() — this table isn't in the drizzle schema, and @tgv
// registry tables trip the cross-bundle is(Column) check anyway (memory
// feedback_drizzle_turbopack_select_fields). Audit writes use schema.adminAuditLog.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { listDashboardSettings, setDashboardSetting } from "@/lib/dashboard/settings.service";

export const runtime = "nodejs";

const ALLOWED: Record<string, (v: unknown) => string | null> = {
  undo_depth: (v) =>
    typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 100
      ? null
      : "undo_depth must be an integer between 1 and 100",
  // Video Editor (2026-11-18): where a short-form `compose` render runs — the Mac worker through the
  // tunnel (default) or the box itself. tgv.com reads it before every claim (runtime-settings.ts).
  compose_renders_on: (v) => (v === "mac" || v === "rcs" ? null : "compose_renders_on must be mac or rcs"),
};

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const settings = await listDashboardSettings();
  return NextResponse.json({ ok: true, settings });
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

  let body: { settingKey?: string; value?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const settingKey = (body.settingKey ?? "").trim();
  const validate = ALLOWED[settingKey];
  if (!validate) {
    return NextResponse.json(
      { ok: false, error: `settingKey must be one of: ${Object.keys(ALLOWED).join(", ")}` },
      { status: 400 },
    );
  }
  const invalid = validate(body.value);
  if (invalid) {
    return NextResponse.json({ ok: false, error: invalid }, { status: 400 });
  }
  const result = await setDashboardSetting(settingKey, body.value, actorUserId, gate.username);

  return NextResponse.json(result);
}
