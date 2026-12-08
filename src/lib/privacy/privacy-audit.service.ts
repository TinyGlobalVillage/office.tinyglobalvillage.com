// Privacy & Data HCM timelines, shaped for the shared AuditLogTimeline contract:
//   · consent grants (t223) — every step of every cross-user request from consent_requests:
//     asked, approved, redeemed, denied, revoked, expired — /api/hardening/privacy/consent-grants
//   · sensitive reads (board t296, HIPAA Phase 2) — who opened a recording, a client's chart or a
//     form's responses, from sensitive_reads (written by tinyglobalvillage.com) —
//     /api/hardening/privacy/sensitive-reads
// Read-only. Moved out of the routes verbatim (t359, split-rules R7).
import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db-drizzle";

const KIND: Record<string, string> = { access_grant: "Tenant access", dashboard_link: "Dashboard link", dashboard_invite: "Dashboard invite", identity_merge: "Identity merge" };

export async function listConsentGrantSteps() {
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
  return rows;
}

const LABEL: Record<string, string> = { recording: "Recording opened", client_chart: "Client chart opened", form_responses: "Form responses read" };

export async function listSensitiveReads() {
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
  return rows;
}
