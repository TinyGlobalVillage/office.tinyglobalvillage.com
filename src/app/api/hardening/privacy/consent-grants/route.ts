// GET /api/hardening/privacy/consent-grants — t223: the consent-grant audit timeline for the
// Privacy & Data HCM. Every step of every cross-user request (Request Tenant Access, dashboard
// links, identity merges): asked, approved, redeemed, denied, revoked, expired — who asked, whose
// account, which scopes. Read straight from consent_requests (the engine stamps each step).
import { type NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/api-admin";
import { db } from "@/lib/db-drizzle";

export const dynamic = "force-dynamic";

const KIND: Record<string, string> = { access_grant: "Tenant access", dashboard_link: "Dashboard link", dashboard_invite: "Dashboard invite", identity_merge: "Identity merge" };

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const r: any = await db.execute(sql`
    WITH steps AS (
      SELECT c.*, s.step, s.at FROM consent_requests c
      CROSS JOIN LATERAL (VALUES
        ('requested', c.created_at), ('approved', c.approved_at), ('redeemed', c.linked_at),
        ('denied', c.denied_at), ('revoked', c.revoked_at),
        ('expired', CASE WHEN c.expires_at < now() AND c.revoked_at IS NULL THEN c.expires_at END)
      ) AS s(step, at)
      WHERE s.at IS NOT NULL
    )
    SELECT st.id || ':' || st.step AS id, st.at, st.step, st.kind, st.scopes, st.note,
           coalesce(rq.username, rq.email) AS requester,
           coalesce(tg.username, tg.email) AS target,
           coalesce(nullif(vs.client_name, ''), vs.subdomain) AS site
      FROM steps st
      LEFT JOIN members rq ON rq.id = st.requester_member_id
      LEFT JOIN members tg ON tg.id = st.target_member_id
      LEFT JOIN villager_sites vs ON vs.id = st.target_site_id
     ORDER BY st.at DESC
     LIMIT 300`);
  const list: any[] = Array.isArray(r) ? r : r?.rows ?? [];
  const OUTCOME: Record<string, string> = { requested: "neutral", approved: "ok", redeemed: "ok", denied: "warn", revoked: "warn", expired: "neutral" };
  const rows = list.map((x) => {
    const scopes = Array.isArray(x.scopes) ? x.scopes.join(", ") : x.scopes ? String(x.scopes) : "";
    const whom = x.site ? `${x.target ?? "?"} · ${x.site}` : (x.target ?? "?");
    return {
      id: String(x.id),
      ts: new Date(x.at).toISOString(),
      kind: String(x.step),
      label: `${KIND[x.kind] ?? x.kind} ${x.step}`,
      detail: [`for ${whom}`, scopes && `scopes: ${scopes}`, x.note && `“${x.note}”`].filter(Boolean).join(" · "),
      ip: null,
      by: x.requester ?? null,
      outcome: OUTCOME[x.step] ?? "neutral",
    };
  });
  return NextResponse.json({ rows });
}
