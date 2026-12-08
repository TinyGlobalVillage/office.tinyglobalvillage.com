// Office operator services over the shared invite_codes / invite_redemptions tables (the Invitations
// tile under Utils → Hardening). Mutations write admin_audit_log. The branded invite email lives on
// tgv.com; Office triggers it via POST /api/internal/send-invite with INTERNAL_API_SECRET —
// best-effort. Moved out of api/admin/invitations/route.ts and its audit-feed route verbatim
// (t359, split-rules R7).
import "server-only";
import { desc, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import { tgvBase } from "./invitations.helpers";

// Fire the branded email via tgv.com. Best-effort; returns whether it sent.
async function triggerInviteEmail(to: string, code: string): Promise<boolean> {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return false;
  try {
    const res = await fetch(`${tgvBase()}/api/internal/send-invite`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-internal-secret": secret },
      body: JSON.stringify({ to, code }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Every code with its redemption summary, newest first. */
export async function listInviteCodes() {
  const res = await db.execute(sql`
    select c.id, c.code, c.email, c.max_uses, c.used_count, c.expires_at, c.active, c.note,
           c.created_at,
           (select count(*) from invite_redemptions r where r.invite_code_id = c.id)::int
             as redeemed_count,
           (select ru.email from invite_redemptions r
              join members ru on ru.id = r.member_id
             where r.invite_code_id = c.id order by r.redeemed_at desc limit 1)
             as latest_redeemer,
           (select max(r.redeemed_at) from invite_redemptions r where r.invite_code_id = c.id)
             as latest_redeemed_at
      from invite_codes c
     order by c.created_at desc
  `);
  return res.rows;
}

/** Re-send an existing code's email, audited. */
export async function resendInvite(
  id: string,
  actorUserId: string,
  username: string,
): Promise<{ error: "not_found" | "no_email" } | { emailed: boolean }> {
  const row = await db.execute(sql`
    select code, email from invite_codes where id = ${id} limit 1
  `);
  const r = row.rows[0] as { code: string; email: string | null } | undefined;
  if (!r) return { error: "not_found" };
  if (!r.email) return { error: "no_email" };
  const sent = await triggerInviteEmail(r.email, r.code);
  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: "invite_resent",
    targetType: "invite_code",
    targetId: id,
    note: `Resent by ${username} to ${r.email}${sent ? "" : " (send failed)"}`,
  });
  return { emailed: sent };
}

/** Insert a new (already validated) code, email it if addressed, audit it. */
export async function mintInvite(
  input: {
    code: string;
    email: string | null;
    maxUses: number | null;
    expiresAt: Date | null;
    note: string | null;
  },
  actorUserId: string,
  username: string,
): Promise<{ error: "code_exists" } | { id: string; emailed: boolean }> {
  const { code, email, maxUses, expiresAt, note } = input;
  let id: string;
  try {
    const ins = await db.execute(sql`
      insert into invite_codes (code, email, max_uses, expires_at, note, created_by)
      values (${code}, ${email}, ${maxUses}, ${expiresAt ? expiresAt.toISOString() : null},
              ${note}, ${actorUserId})
      returning id
    `);
    id = (ins.rows[0] as { id: string }).id;
  } catch {
    return { error: "code_exists" };
  }

  const emailed = email ? await triggerInviteEmail(email, code) : false;

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action: "invite_created",
    targetType: "invite_code",
    targetId: id,
    after: { code, email, maxUses, expiresAt: expiresAt?.toISOString() ?? null },
    note: `Created by ${username}${email ? ` for ${email}` : " (generic)"}${
      emailed ? "" : email ? " (email not sent)" : ""
    }`,
  });

  return { id, emailed };
}

/**
 * Revoke / reactivate / edit note, expiry, max_uses — each present field in turn, then one audit row.
 * `invalid_expiry` stops at the expiry step (earlier fields are already written, as before).
 */
export async function updateInvite(
  body: {
    id: string;
    active?: boolean;
    note?: string | null;
    expiresAt?: string | null;
    maxUses?: number | null;
  },
  actorUserId: string,
  username: string,
): Promise<{ error: "invalid_expiry" } | { ok: true }> {
  const changes: string[] = [];
  if (typeof body.active === "boolean") {
    await db.execute(
      sql`update invite_codes set active = ${body.active}, updated_at = now() where id = ${body.id}`,
    );
    changes.push(body.active ? "reactivated" : "revoked");
  }
  if (body.note !== undefined) {
    await db.execute(
      sql`update invite_codes set note = ${body.note?.slice(0, 500) ?? null}, updated_at = now() where id = ${body.id}`,
    );
    changes.push("note");
  }
  if (body.expiresAt !== undefined) {
    const exp = body.expiresAt ? new Date(body.expiresAt) : null;
    if (exp && Number.isNaN(exp.getTime())) {
      return { error: "invalid_expiry" };
    }
    await db.execute(
      sql`update invite_codes set expires_at = ${exp ? exp.toISOString() : null}, updated_at = now() where id = ${body.id}`,
    );
    changes.push("expiry");
  }
  if (body.maxUses !== undefined) {
    await db.execute(
      sql`update invite_codes set max_uses = ${body.maxUses}, updated_at = now() where id = ${body.id}`,
    );
    changes.push("max_uses");
  }

  if (changes.length > 0) {
    await db.insert(schema.adminAuditLog).values({
      actorUserId,
      action: "invite_updated",
      targetType: "invite_code",
      targetId: body.id,
      note: `Updated by ${username}: ${changes.join(", ")}`,
    });
  }

  return { ok: true };
}

// ─── audit feed ──────────────────────────────────────────────────────────────────────────────────

const INVITE_ACTIONS = ["invite_created", "invite_updated", "invite_resent"] as const;

/** admin_audit_log invite actions, newest-first, in the AuditLogTimeline row shape. */
export async function listInviteAuditFeed(limit: number) {
  const rows = await db
    .select({
      id: schema.adminAuditLog.id,
      createdAt: schema.adminAuditLog.createdAt,
      action: schema.adminAuditLog.action,
      note: schema.adminAuditLog.note,
      actorUserId: schema.adminAuditLog.actorUserId,
    })
    .from(schema.adminAuditLog)
    .where(inArray(schema.adminAuditLog.action, INVITE_ACTIONS as unknown as string[]))
    .orderBy(desc(schema.adminAuditLog.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    ts: r.createdAt.toISOString(),
    kind: r.action,
    label: r.action.replaceAll("_", " "),
    detail: r.note ?? null,
    ip: null,
    by: r.actorUserId,
    outcome: r.action === "invite_updated" ? "warn" : "ok",
  }));
}
