// GET /api/admin/villagers/support-tickets?memberId=<uuid>
//   → { ok, tickets: [{ id, status, subject, openedAt, closedAt, lastMessageAt, messageCount, closedByName }] }
// The per-villager support archive (Office → Villagers → member → Support Tickets). Reads tgv_db
// directly (raw db.execute — support_* aren't in the drizzle schema). requireAdmin. Read-only.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { listMemberSupportTickets } from "@/lib/villagers/support-tickets.service";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const memberId = (new URL(req.url).searchParams.get("memberId") ?? "").trim();
  if (!UUID_RE.test(memberId)) {
    return NextResponse.json({ ok: false, error: "memberId must be a uuid" }, { status: 400 });
  }

  const tickets = await listMemberSupportTickets(memberId);

  return NextResponse.json({ ok: true, tickets, hasTickets: tickets.length > 0 });
}
