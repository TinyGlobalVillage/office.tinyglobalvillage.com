// GET /api/admin/villagers/support-ticket/[id]
//   → { ok, ticket, messages } — the full sealed conversation, WITH the real staff author per message
//     (Office is the quality/training surface). Read-only. requireAdmin. Reads tgv_db directly.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { getSupportTicket } from "@/lib/villagers/support-tickets.service";

export const runtime = "nodejs";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ ok: false, error: "id must be a uuid" }, { status: 400 });
  }

  const found = await getSupportTicket(id);
  if (!found) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const { ticket, messages } = found;

  return NextResponse.json({ ok: true, ticket, messages });
}
