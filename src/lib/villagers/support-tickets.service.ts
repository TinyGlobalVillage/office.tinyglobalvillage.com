// Villager support archive — sealed support_tickets / support_messages read straight off tgv_db
// (raw db.execute — support_* aren't in the drizzle schema) for /api/admin/villagers/support-tickets
// and /api/admin/villagers/support-ticket/[id]. Read-only. Moved out of the routes verbatim
// (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

const rows = (r: unknown) => ((r as { rows?: Record<string, unknown>[] }).rows ?? []) as Record<string, unknown>[];

/** One ticket + its full conversation WITH the real staff author per message; null when not found. */
export async function getSupportTicket(id: string) {
  const tr = await db.execute(sql`
    SELECT t.id::text AS id, t.status, t.subject, t.requester_name, t.requester_email,
           t.opened_at, t.closed_at, asg.name AS assigned_name
      FROM public.support_tickets t
      LEFT JOIN public.members asg ON asg.id = t.assigned_staff_member_id
     WHERE t.id = ${id} LIMIT 1`);
  const t = rows(tr)[0];
  if (!t) return null;

  const mr = await db.execute(sql`
    SELECT m.id::text AS id, m.author_kind, m.body, m.created_at, au.name AS author_name
      FROM public.support_messages m
      LEFT JOIN public.members au ON au.id = m.author_member_id
     WHERE m.ticket_id = ${id} ORDER BY m.created_at ASC`);

  const ticket = {
    id: t.id as string,
    status: t.status as string,
    subject: (t.subject as string | null) ?? null,
    requesterName: (t.requester_name as string | null) ?? null,
    requesterEmail: t.requester_email as string,
    openedAt: t.opened_at ? new Date(t.opened_at as string).toISOString() : null,
    closedAt: t.closed_at ? new Date(t.closed_at as string).toISOString() : null,
    assignedName: (t.assigned_name as string | null) ?? null,
  };
  const messages = rows(mr).map((m) => ({
    id: m.id as string,
    authorKind: m.author_kind as string,
    authorName: (m.author_name as string | null) ?? null,
    body: m.body as string,
    createdAt: new Date(m.created_at as string).toISOString(),
  }));

  return { ticket, messages };
}

/** Every ticket a member opened, newest first. */
export async function listMemberSupportTickets(memberId: string) {
  const res = await db.execute(sql`
    SELECT t.id::text AS id, t.status, t.subject, t.opened_at, t.closed_at, t.last_message_at,
           su.name AS closed_by_name,
           (SELECT count(*) FROM public.support_messages m WHERE m.ticket_id = t.id)::int AS message_count
      FROM public.support_tickets t
      LEFT JOIN public.members su ON su.id = t.closed_by_member_id
     WHERE t.member_id = ${memberId}
     ORDER BY t.opened_at DESC
  `);
  const ticketRows = (res as unknown as { rows?: Record<string, unknown>[] }).rows ?? [];
  const tickets = ticketRows.map((r) => ({
    id: r.id as string,
    status: r.status as string,
    subject: (r.subject as string | null) ?? null,
    openedAt: r.opened_at ? new Date(r.opened_at as string).toISOString() : null,
    closedAt: r.closed_at ? new Date(r.closed_at as string).toISOString() : null,
    lastMessageAt: r.last_message_at ? new Date(r.last_message_at as string).toISOString() : null,
    messageCount: Number(r.message_count ?? 0),
    closedByName: (r.closed_by_name as string | null) ?? null,
  }));

  return tickets;
}
