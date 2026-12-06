// TGV staff gate for platform-wide curation surfaces (the Fonts tile, Paint & Looks).
//
// Two checks, both must pass: the Office admin gate (requireAdmin, office-staff.json role) AND the caller's
// members row being admin / superadmin — the same rule tgv.com's staff routes apply, so an Office admin who is
// not TGV staff on the platform can't curate what every tenant sees. `superadmin: true` narrows to superadmin
// (platform presets). Returns the member id so writes can stamp updated_by / actor_user_id.
import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { memberIdForUsername } from "@/lib/member-auth/bridge";
import { pgPool } from "@/lib/pg-pool";

export type StaffRole = "admin" | "superadmin";
export type StaffOk = { ok: true; username: string; memberId: string; role: StaffRole };

export async function requireTgvStaff(
  req: NextRequest,
  opts: { superadmin?: boolean } = {},
): Promise<StaffOk | NextResponse> {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const memberId = await memberIdForUsername(gate.username);
  if (!memberId) return NextResponse.json({ ok: false, error: "No TGV member record for this staff login" }, { status: 403 });
  const { rows } = await pgPool.query<{ role: string | null }>("SELECT role FROM members WHERE id = $1", [memberId]);
  const role = rows[0]?.role;
  if (role !== "admin" && role !== "superadmin") return NextResponse.json({ ok: false, error: "TGV staff only" }, { status: 403 });
  if (opts.superadmin && role !== "superadmin") return NextResponse.json({ ok: false, error: "Super-admin only" }, { status: 403 });
  return { ok: true, username: gate.username, memberId, role };
}

/** Append one row to tgv_db's admin_audit_log. Never throws — an audit failure must not undo the action. */
export async function auditAdmin(entry: {
  actor: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  before?: unknown;
  after?: unknown;
  note?: string | null;
}): Promise<void> {
  try {
    await pgPool.query(
      `INSERT INTO admin_audit_log (actor_user_id, action, target_type, target_id, before, after, note)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)`,
      [
        entry.actor,
        entry.action,
        entry.targetType,
        entry.targetId,
        entry.before === undefined ? null : JSON.stringify(entry.before),
        entry.after === undefined ? null : JSON.stringify(entry.after),
        entry.note ?? null,
      ],
    );
  } catch (e) {
    console.warn("[audit] admin_audit_log write failed:", e instanceof Error ? e.message : e);
  }
}
