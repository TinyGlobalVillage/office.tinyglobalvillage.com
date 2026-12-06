// GET /api/hardening/privacy/sensitive-reads — the read-audit log (board t296, HIPAA Phase 2) for the
// Privacy & Data HCM: who opened a cloud recording, a client's chart or a form's responses, and when.
// Written by tinyglobalvillage.com (src/lib/audit/sensitiveReads.ts) into sensitive_reads (0331).
import { type NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/api-admin";
import { db } from "@/lib/db-drizzle";

export const dynamic = "force-dynamic";

const LABEL: Record<string, string> = { recording: "Recording opened", client_chart: "Client chart opened", form_responses: "Form responses read" };

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  let list: any[] = [];
  try {
    const r: any = await db.execute(sql`
      SELECT s.id, s.at, s.kind, s.subject_id, s.ip,
             coalesce(a.username, a.email) AS actor,
             coalesce(m.username, m.email) AS subject_member,
             coalesce(nullif(vs.client_name, ''), vs.subdomain) AS site
        FROM sensitive_reads s
        LEFT JOIN members a ON a.id = s.actor_member_id
        LEFT JOIN members m ON m.id = s.subject_member_id
        LEFT JOIN villager_sites vs ON vs.id = s.site_id
       ORDER BY s.at DESC
       LIMIT 300`);
    list = Array.isArray(r) ? r : r?.rows ?? [];
  } catch {
    // table not migrated yet on this database — an empty log, not an error
    list = [];
  }
  const rows = list.map((x) => ({
    id: String(x.id),
    ts: new Date(x.at).toISOString(),
    kind: String(x.kind),
    label: LABEL[x.kind] ?? x.kind,
    detail: [x.subject_member && `whose: ${x.subject_member}`, x.site && `site: ${x.site}`, `record ${String(x.subject_id).slice(0, 12)}…`]
      .filter(Boolean)
      .join(" · "),
    ip: x.ip ?? null,
    by: x.actor ?? null,
    outcome: "neutral",
  }));
  return NextResponse.json({ rows });
}
