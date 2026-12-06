// /api/admin/paint/sync (t338 P6) — the paint schema migration sync.
//   GET  → { ok, status }  how many stored paint blobs (instance / default / Looks) predate PAINT_SCHEMA_VERSION
//   POST → { ok, migrated, status }  forward-migrate them all (idempotent; up-to-date rows are not written).
// Super-admin to run (it rewrites every tenant's rows), audited. The component-version snapshot sync that sits
// beside it in the tile is /api/sandbox/component-versions (computed in the browser, where the catalog is real).
import { NextResponse, type NextRequest } from "next/server";
import { requireTgvStaff, auditAdmin } from "@/lib/tgv-staff";
import { readSyncStatus, runPaintMigration } from "@/lib/paint/paintLooksStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const who = await requireTgvStaff(req);
  if (who instanceof NextResponse) return who;
  return NextResponse.json({ ok: true, status: await readSyncStatus() });
}

export async function POST(req: NextRequest) {
  const who = await requireTgvStaff(req, { superadmin: true });
  if (who instanceof NextResponse) return who;
  const before = await readSyncStatus();
  const migrated = await runPaintMigration();
  const status = await readSyncStatus();
  await auditAdmin({
    actor: who.memberId, action: "paint.migrate", targetType: "paint-schema", targetId: `v${status.currentVersion}`,
    before, after: { migrated, status },
  });
  return NextResponse.json({ ok: true, migrated, status });
}
