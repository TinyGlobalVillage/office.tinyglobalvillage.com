// Course oversight services for the CourseControlModal (Villagers → Course): the activity timeline,
// the killswitch/config write and the cross-tenant usage read. Moved out of
// api/admin/course/{audit-feed,config,usage}/route.ts verbatim (t359, split-rules R7).
import "server-only";
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";
import {
  type CourseEnablementConfig,
  COURSE_CONFIG_PATH,
  readCourseConfig,
  writeCourseConfig,
  isSafeSchema,
} from "@/lib/course-config";
import { type TimelineRow, fetchAdminAuditRows } from "@/lib/suite-oversight";

// ─── audit feed ──────────────────────────────────────────────────────────────────────────────────

// Operator config actions (admin_audit_log).
const ADMIN_ACTIONS = [
  "course.killswitch_on",
  "course.killswitch_off",
  "course.tenant_enabled",
  "course.tenant_disabled",
  "course.config_update",
] as const;

const ADMIN_LABEL: Record<string, string> = {
  "course.killswitch_on": "GLOBAL killswitch engaged",
  "course.killswitch_off": "global killswitch released",
  "course.tenant_enabled": "tenant enabled",
  "course.tenant_disabled": "tenant disabled",
  "course.config_update": "config updated",
};
const ADMIN_OUTCOME: Record<string, string> = {
  "course.killswitch_on": "warn",
  "course.killswitch_off": "ok",
  "course.tenant_enabled": "ok",
  "course.tenant_disabled": "warn",
  "course.config_update": "ok",
};

// Per-tenant course_audit kinds → friendly labels.
const TENANT_LABEL: Record<string, string> = {
  course_created: "course created",
  course_published: "course published",
  tree_changed: "structure changed",
  page_saved: "page saved",
  media_changed: "media changed",
  assessment_changed: "assessment changed",
  enrollment_changed: "enrollment changed",
  config_changed: "course config changed",
};

/** Operator config changes + every tenant's course_audit, merged newest-first, capped at `limit`. */
export async function listCourseAuditFeed(limit: number): Promise<TimelineRow[]> {
  // 1) operator config changes (shared helper — identical across every suite tile)
  const rows: TimelineRow[] = await fetchAdminAuditRows({
    actions: ADMIN_ACTIONS,
    labels: ADMIN_LABEL,
    outcomes: ADMIN_OUTCOME,
    prefix: "course.",
    limit,
  });

  // 2) per-tenant course_audit
  const cfg = readCourseConfig();
  await Promise.all(
    Object.values(cfg.perTenant).map(async (t) => {
      if (!isSafeSchema(t.schema)) return;
      const sch = sql.raw(`"${t.schema}"`);
      try {
        const tenantRows = (
          await db.execute(sql`
            select id::text as id, kind::text as kind, actor_user_id::text as actor_user_id,
                   details, created_at
              from ${sch}.course_audit
             order by created_at desc
             limit ${limit}
          `)
        ).rows as unknown as Array<{
          id: string;
          kind: string;
          actor_user_id: string | null;
          details: Record<string, unknown> | null;
          created_at: string | Date;
        }>;
        for (const r of tenantRows) {
          const title =
            (r.details && (r.details.title ?? r.details.name ?? r.details.slug)) ?? null;
          rows.push({
            id: r.id,
            ts: new Date(r.created_at).toISOString(),
            kind: `course.${r.kind}`,
            label: `${t.label ?? t.schema}: ${TENANT_LABEL[r.kind] ?? r.kind.replaceAll("_", " ")}`,
            detail: title ? String(title) : null,
            ip: null,
            by: r.actor_user_id,
            outcome: r.kind === "course_published" ? "ok" : "ok",
          });
        }
      } catch {
        // a tenant schema without course_audit (or unreachable) is skipped, not fatal
      }
    }),
  );

  rows.sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0));
  return rows.slice(0, limit);
}

// ─── config ──────────────────────────────────────────────────────────────────────────────────────

export type CourseConfigPutBody = {
  globalKillswitch?: boolean;
  tenant?: { siteId: string; enabled?: boolean; maxCourses?: number | null };
};

/**
 * Apply the single logical change in `body` (global killswitch OR one tenant's enablement/cap), write
 * the shared file and audit it. `unknown_tenant` when the tenant isn't in the registry.
 */
export async function updateCourseConfig(
  body: CourseConfigPutBody,
  actorUserId: string,
  username: string,
): Promise<
  | { error: "unknown_tenant" }
  | { config: CourseEnablementConfig; changed: boolean }
> {
  // The SEED fallback (missing file) gives us a registry to mutate so the tenant list persists — but
  // the AUDIT `before` must reflect ACTUAL disk state, so it's null when no file has ever been written
  // (don't log the seed as if it were the prior live config).
  const fileExists = existsSync(COURSE_CONFIG_PATH);
  const current = readCourseConfig();
  const next: CourseEnablementConfig = {
    globalKillswitch: current.globalKillswitch,
    perTenant: { ...current.perTenant },
  };

  // Decide the single logical change (the modal saves one control at a time) for an honest audit row.
  let action: string | null = null;
  let targetId = "global";
  let note = "";

  if (typeof body.globalKillswitch === "boolean" && body.globalKillswitch !== current.globalKillswitch) {
    next.globalKillswitch = body.globalKillswitch;
    action = body.globalKillswitch ? "course.killswitch_on" : "course.killswitch_off";
    note = `Global course killswitch ${body.globalKillswitch ? "ENGAGED — all tenants blocked" : "released"}`;
  } else if (body.tenant && typeof body.tenant.siteId === "string") {
    const id = body.tenant.siteId;
    const cur = next.perTenant[id];
    if (!cur) return { error: "unknown_tenant" };
    targetId = id;

    if (typeof body.tenant.enabled === "boolean" && body.tenant.enabled !== cur.enabled) {
      next.perTenant[id] = { ...cur, enabled: body.tenant.enabled };
      action = body.tenant.enabled ? "course.tenant_enabled" : "course.tenant_disabled";
      note = `Course ${body.tenant.enabled ? "enabled" : "disabled"} for ${cur.label ?? id}`;
    } else if (body.tenant.maxCourses !== undefined) {
      const cap =
        body.tenant.maxCourses === null
          ? null
          : Math.max(0, Math.floor(Number(body.tenant.maxCourses) || 0));
      if (cap !== (cur.maxCourses ?? null)) {
        next.perTenant[id] = { ...cur, maxCourses: cap };
        action = "course.config_update";
        note = `Course cap for ${cur.label ?? id} → ${cap === null || cap === 0 ? "unlimited" : cap}`;
      }
    }
  }

  if (!action) {
    // No recognised/effective change — return current state without writing or auditing.
    return { config: current, changed: false };
  }

  writeCourseConfig(next);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action,
    targetType: "course_config",
    targetId,
    before: fileExists ? (current as unknown as Record<string, unknown>) : null,
    after: next as unknown as Record<string, unknown>,
    note: `${note}${fileExists ? "" : " (initial config write)"} — by ${username}`,
  });

  return { config: next, changed: true };
}

// ─── usage ───────────────────────────────────────────────────────────────────────────────────────

type PerCourse = {
  id: string;
  title: string;
  status: "draft" | "published" | "archived";
  enrollments: number;
  completions: number;
  certificates: number;
  attempts: number;
  passed: number;
};

/**
 * Cross-tenant course analytics, one entry per registered tenant. Every count filters
 * `course_enrollments.source = 'member'` (Phase-7 §0) so operator preview runs never inflate numbers.
 */
export async function getCourseUsage() {
  const cfg = readCourseConfig();
  const tenants = Object.entries(cfg.perTenant);

  return Promise.all(
    tenants.map(async ([siteId, t]) => {
      const base = { siteId, label: t.label ?? siteId, schema: t.schema, enabled: t.enabled };
      if (!isSafeSchema(t.schema)) {
        return { ...base, error: "bad_schema" as const };
      }
      const sch = sql.raw(`"${t.schema}"`);
      try {
        const perCourse = (
          await db.execute(sql`
            select
              c.id::text                          as id,
              c.title                             as title,
              c.status::text                      as status,
              coalesce(e.enrollments, 0)::int     as enrollments,
              coalesce(e.completions, 0)::int     as completions,
              coalesce(ct.certificates, 0)::int   as certificates,
              coalesce(at.attempts, 0)::int       as attempts,
              coalesce(at.passed, 0)::int         as passed
            from ${sch}.course_courses c
            left join (
              select course_id,
                     count(*)::int as enrollments,
                     count(*) filter (where status = 'completed' or completed_at is not null)::int as completions
                from ${sch}.course_enrollments
               where source = 'member'
               group by course_id
            ) e on e.course_id = c.id
            left join (
              select en.course_id, count(*)::int as certificates
                from ${sch}.course_certificates cc
                join ${sch}.course_enrollments en on en.id = cc.enrollment_id and en.source = 'member'
               group by en.course_id
            ) ct on ct.course_id = c.id
            left join (
              select en.course_id,
                     count(*)::int as attempts,
                     count(*) filter (where a.passed)::int as passed
                from ${sch}.course_attempts a
                join ${sch}.course_enrollments en on en.id = a.enrollment_id and en.source = 'member'
               where a.status = 'graded'
               group by en.course_id
            ) at on at.course_id = c.id
            order by c.status, c.title
          `)
        ).rows as unknown as PerCourse[];

        const learners =
          Number(
            (
              await db.execute(sql`
                select count(distinct user_id)::int as learners
                  from ${sch}.course_enrollments
                 where source = 'member'
              `)
            ).rows[0]?.learners ?? 0,
          );

        const courses = { draft: 0, published: 0, archived: 0, total: perCourse.length };
        let enrollments = 0,
          completions = 0,
          certificates = 0,
          attempts = 0,
          passed = 0,
          zeroEnrollPublished = 0;
        for (const r of perCourse) {
          if (r.status in courses) courses[r.status] += 1;
          enrollments += r.enrollments;
          completions += r.completions;
          certificates += r.certificates;
          attempts += r.attempts;
          passed += r.passed;
          if (r.status === "published" && r.enrollments === 0) zeroEnrollPublished += 1;
        }

        return {
          ...base,
          error: null,
          courses,
          enrollments,
          completions,
          certificates,
          learners,
          attempts: { graded: attempts, passed },
          health: { zeroEnrollPublished },
          perCourse,
        };
      } catch (e: unknown) {
        return { ...base, error: String((e as Error)?.message ?? e) };
      }
    }),
  );
}
