// Wallet withdrawal activity timeline — admin_audit_log rows for the wallet withdrawal actions,
// newest first, shaped for the shared AuditLogTimeline contract. Feeds /api/admin/wallet/audit-feed
// (the WalletControlModal HCM tile). Read-only. Money surface: moved out of the route strictly
// verbatim (t359, split-rules R7).
import "server-only";
import { desc, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

const WALLET_ACTIONS = [
  "wallet.withdrawal_config_update",
  "wallet.withdrawal_approve",
  "wallet.withdrawal_paid",
  "wallet.withdrawal_released",
  "wallet.withdrawal_failed",
  "wallet.withdrawal_cancel",
] as const;

const LABEL: Record<string, string> = {
  "wallet.withdrawal_config_update": "config updated",
  "wallet.withdrawal_approve": "withdrawal approved",
  "wallet.withdrawal_paid": "withdrawal paid",
  "wallet.withdrawal_released": "withdrawal released early (hold bypassed)",
  "wallet.withdrawal_failed": "withdrawal failed",
  "wallet.withdrawal_cancel": "withdrawal cancelled",
};
const OUTCOME: Record<string, string> = {
  "wallet.withdrawal_config_update": "ok",
  "wallet.withdrawal_approve": "ok",
  "wallet.withdrawal_paid": "ok",
  // A bypassed fraud hold is notable — surface it as a warn tint, not a silent ok.
  "wallet.withdrawal_released": "warn",
  "wallet.withdrawal_failed": "err",
  "wallet.withdrawal_cancel": "warn",
};

export async function listWalletAuditRows(limit: number) {
  const rows = await db
    .select({
      id: schema.adminAuditLog.id,
      createdAt: schema.adminAuditLog.createdAt,
      action: schema.adminAuditLog.action,
      note: schema.adminAuditLog.note,
      actorUserId: schema.adminAuditLog.actorUserId,
    })
    .from(schema.adminAuditLog)
    .where(inArray(schema.adminAuditLog.action, WALLET_ACTIONS as unknown as string[]))
    .orderBy(desc(schema.adminAuditLog.createdAt))
    .limit(limit);

  const shaped = rows.map((r) => ({
    id: r.id,
    ts: r.createdAt.toISOString(),
    kind: r.action,
    label: LABEL[r.action] ?? r.action.replaceAll("_", " "),
    detail: r.note ?? null,
    ip: null,
    by: r.actorUserId,
    outcome: OUTCOME[r.action] ?? "ok",
  }));

  return shaped;
}
