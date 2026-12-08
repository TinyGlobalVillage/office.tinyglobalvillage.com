// Site-money activity timeline — admin_audit_log rows for `site-money.*` actions scoped to ONE
// site, newest first, shaped for the shared AuditLogTimeline contract. Feeds
// /api/admin/villagers/site-money/audit-feed. Read-only. Moved out of the route verbatim
// (t359, split-rules R7).
import "server-only";
import { and, desc, eq, like } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import type { TimelineRow } from "@/lib/suite-oversight";

const ADMIN_LABEL: Record<string, string> = {
  "site-money.set-axis": "money axis changed",
};

export async function listSiteMoneyAuditRows(siteId: string, limit: number): Promise<TimelineRow[]> {
  const adminRows = await db
    .select({
      id: schema.adminAuditLog.id,
      createdAt: schema.adminAuditLog.createdAt,
      action: schema.adminAuditLog.action,
      note: schema.adminAuditLog.note,
      actorUserId: schema.adminAuditLog.actorUserId,
    })
    .from(schema.adminAuditLog)
    .where(
      and(
        like(schema.adminAuditLog.action, "site-money.%"),
        eq(schema.adminAuditLog.targetId, siteId),
      ),
    )
    .orderBy(desc(schema.adminAuditLog.createdAt))
    .limit(limit);

  const rows: TimelineRow[] = adminRows.map((r) => ({
    id: r.id,
    ts: r.createdAt.toISOString(),
    kind: r.action,
    label: ADMIN_LABEL[r.action] ?? r.action.replace("site-money.", "").replaceAll("_", " "),
    detail: r.note ?? null,
    ip: null,
    by: r.actorUserId,
    outcome: "ok",
  }));

  return rows;
}
