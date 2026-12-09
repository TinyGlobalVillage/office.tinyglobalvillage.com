// Tenant Apps HCM services: the tenant_apps registry, its audit timeline, pm2 drift detection and
// the operator actions (adopt, restart, deprovision). Moved out of
// api/admin/tenant-apps/{adopt,audit-log,deprovision,drift-status,list,restart}/route.ts verbatim
// (t359, split-rules R7).
import "server-only";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import { desc, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db-drizzle";

const exec = promisify(execFile);

const STATE_PATH = "/srv/refusion-core/logs/tgv-office/pm2-drift-state.json";
const ECOSYSTEM = "/srv/refusion-core/ecosystem.config.cjs";

/** Why an action did not happen; the route maps it to a status. */
export type TenantAppFailure = {
  reason: "not_found" | "unprocessable" | "failed";
  error: string;
};

/**
 * Promote a drifting pm2 app into the tenant_apps registry from its live cwd + PORT (`pm2 jlist`),
 * scrub it from the drift state file and record a synthetic drift_resolved event.
 */
export async function adoptTenantApp(
  pm2Name: string,
  hostname: string,
  slug: string,
  username: string,
): Promise<TenantAppFailure | { ok: true; port: number }> {
  type Pm2Proc = { name: string; pm2_env?: { pm_cwd?: string; PORT?: string } };
  let proc: Pm2Proc | null = null;
  try {
    const { stdout } = await exec("pm2", ["jlist"], { timeout: 10_000 });
    const list = JSON.parse(stdout) as Pm2Proc[];
    proc = list.find((p) => p?.name === pm2Name) ?? null;
  } catch (e) {
    return { reason: "failed", error: `pm2 jlist: ${String(e)}` };
  }
  if (!proc) return { reason: "not_found", error: "pm2 process not found" };

  const cwd = proc.pm2_env?.pm_cwd;
  const portStr = proc.pm2_env?.PORT;
  if (!cwd || !portStr) {
    return {
      reason: "unprocessable",
      error: "pm2 process missing cwd or PORT — cannot adopt without explicit reassignment",
    };
  }
  const port = Number(portStr);
  if (!Number.isInteger(port) || port < 3101 || port > 3999) {
    return {
      reason: "unprocessable",
      error: `port ${port} outside tenant range (3101-3999) — stop the app, free the port, then re-run via provisionTenant`,
    };
  }

  try {
    await db.insert(schema.tenantApps).values({
      slug,
      hostname,
      port,
      cwd,
      pm2Name,
      status: "active",
    });
    await db.insert(schema.tenantAppsAudit).values({
      slug,
      kind: "adopted",
      actor: username,
      details: { pm2Name, port, cwd, hostname },
    });
  } catch (e) {
    return { reason: "failed", error: `DB insert: ${String(e)}` };
  }

  // Scrub from drift state so the cron emits a 'drift_resolved' on the next tick
  // rather than re-firing.
  try {
    if (fs.existsSync(STATE_PATH)) {
      const s = JSON.parse(fs.readFileSync(STATE_PATH, "utf8")) as {
        drifting: Record<string, string>;
        lastRunAt: string;
      };
      if (s.drifting?.[pm2Name]) {
        delete s.drifting[pm2Name];
        fs.writeFileSync(STATE_PATH, JSON.stringify(s, null, 2));
      }
    }
  } catch { /* state file is advisory — silent fail ok */ }

  // Record a synthetic resolved event immediately so the timeline shows it now.
  await db.execute(
    sql`INSERT INTO tenant_apps_audit (slug, kind, actor, details)
        VALUES (${slug}, 'drift_resolved', ${username}, ${JSON.stringify({ pm2Name, via: "adopt" })}::jsonb)`,
  );

  return { ok: true, port };
}

/** tenant_apps_audit newest-first, in the AuditLogTimeline row shape. */
export async function listTenantAppsAuditFeed(limit: number) {
  const rows = await db
    .select()
    .from(schema.tenantAppsAudit)
    .orderBy(desc(schema.tenantAppsAudit.createdAt))
    .limit(limit);

  // Shape rows to match the AuditLogTimeline contract used by other HCMs.
  const shaped = rows.map((r) => ({
    id: r.id,
    ts: r.createdAt.toISOString(),
    kind: r.kind,
    label: r.kind.replaceAll("_", " "),
    detail: r.slug ?? (r.details as { pm2Name?: string } | null)?.pm2Name ?? null,
    by: r.actor,
    outcome: r.kind,
    details: r.details,
  }));

  return shaped;
}

/**
 * Soft-delete (pm2 stop + status='deprovisioning'), or with `finalize` the full teardown — run by
 * the deprovisionTenant script. Audited either way.
 */
export async function deprovisionTenantApp(
  slug: string,
  finalize: boolean | undefined,
  username: string,
): Promise<TenantAppFailure | { ok: true }> {
  const rows = await db
    .select()
    .from(schema.tenantApps)
    .where(eq(schema.tenantApps.slug, slug));
  if (rows.length === 0) {
    return { reason: "not_found", error: "unknown slug" };
  }
  const row = rows[0];

  const args = finalize
    ? [
        "--silent", "dlx", "tsx",
        "/srv/refusion-core/utils/scripts/project/provision-tenant/deprovisionTenant.ts",
        slug, "--finalize",
      ]
    : [
        "--silent", "dlx", "tsx",
        "/srv/refusion-core/utils/scripts/project/provision-tenant/deprovisionTenant.ts",
        slug,
      ];

  try {
    await exec("pnpm", args, { timeout: 120_000 });
    await db.insert(schema.tenantAppsAudit).values({
      slug,
      kind: finalize ? "finalized" : "deprovisioned",
      actor: username,
      details: { pm2Name: row.pm2Name, port: row.port, finalize: !!finalize },
    });
    return { ok: true };
  } catch (e) {
    await db.insert(schema.tenantAppsAudit).values({
      slug,
      kind: "action_failed",
      actor: username,
      details: { action: finalize ? "finalize" : "deprovision", error: String(e) },
    });
    return { reason: "failed", error: String(e) };
  }
}

/** Live drift snapshot: pm2 apps that are neither infra (ecosystem.config.cjs) nor registered tenants. */
export async function getTenantAppDriftStatus() {
  // Live pm2 list
  let pm2List: Array<{ name: string; pm2_env?: { pm_cwd?: string; PORT?: string } }> = [];
  try {
    const { stdout } = await exec("pm2", ["jlist"], { timeout: 10_000 });
    pm2List = JSON.parse(stdout);
  } catch (e) {
    return { error: `pm2 jlist: ${String(e)}` };
  }

  // Authorized infra set — shell out to node to evaluate ecosystem.config.cjs,
  // since webpack tries to bundle any in-process require(<variable>) call.
  // The child process gets a fresh module cache for free.
  let infra: Set<string>;
  try {
    const { stdout } = await exec(
      "node",
      [
        "-e",
        `const c = require(${JSON.stringify(ECOSYSTEM)}); ` +
          `process.stdout.write(JSON.stringify((c.apps || []).map(a => a.name)));`,
      ],
      { timeout: 5_000 },
    );
    infra = new Set(JSON.parse(stdout) as string[]);
  } catch (e) {
    return { error: `ecosystem read: ${String(e)}` };
  }

  const tenants = await db
    .select({ pm2Name: schema.tenantApps.pm2Name })
    .from(schema.tenantApps);
  const tenantSet = new Set(tenants.map((t) => t.pm2Name));

  const drifting = pm2List
    .filter((p) => !infra.has(p.name) && !tenantSet.has(p.name))
    .map((p) => ({
      pm2Name: p.name,
      cwd: p.pm2_env?.pm_cwd ?? null,
      port: p.pm2_env?.PORT ?? null,
    }));

  let persistedState: unknown = null;
  try {
    if (fs.existsSync(STATE_PATH)) {
      persistedState = JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
    }
  } catch { /* ignore */ }

  return {
    drifting,
    persistedState,
    counts: {
      pm2: pm2List.length,
      infra: infra.size,
      tenants: tenantSet.size,
      drifting: drifting.length,
    },
  };
}

/** The tenant_apps registry, each row with the village it serves (or null). */
export async function listTenantApps() {
  const rows = await db
    .select({
      slug: schema.tenantApps.slug,
      hostname: schema.tenantApps.hostname,
      port: schema.tenantApps.port,
      cwd: schema.tenantApps.cwd,
      pm2Name: schema.tenantApps.pm2Name,
      status: schema.tenantApps.status,
      createdAt: schema.tenantApps.createdAt,
      updatedAt: schema.tenantApps.updatedAt,
      lastDriftCheckAt: schema.tenantApps.lastDriftCheckAt,
      villageId: schema.villagerSites.id,
      villageName: schema.villagerSites.clientName,
      villageDomain: schema.villagerSites.domain,
    })
    .from(schema.tenantApps)
    .leftJoin(
      schema.villagerSites,
      eq(schema.villagerSites.tenantAppSlug, schema.tenantApps.slug),
    )
    .orderBy(desc(schema.tenantApps.createdAt));

  return rows.map(({ villageId, villageName, villageDomain, ...app }) => ({
    ...app,
    village: villageId
      ? { id: villageId, label: villageName || villageDomain || villageId }
      : null,
  }));
}

/** pm2 restart + save for a tenant app, audited. */
export async function restartTenantApp(
  slug: string,
  username: string,
): Promise<TenantAppFailure | { ok: true }> {
  const rows = await db
    .select({ pm2Name: schema.tenantApps.pm2Name })
    .from(schema.tenantApps)
    .where(eq(schema.tenantApps.slug, slug));
  if (rows.length === 0) {
    return { reason: "not_found", error: "unknown slug" };
  }

  try {
    await exec("pm2", ["restart", rows[0].pm2Name], { timeout: 30_000 });
    await exec("pm2", ["save"], { timeout: 15_000 });
    await db.insert(schema.tenantAppsAudit).values({
      slug,
      kind: "restarted",
      actor: username,
      details: { pm2Name: rows[0].pm2Name },
    });
    return { ok: true };
  } catch (e) {
    await db.insert(schema.tenantAppsAudit).values({
      slug,
      kind: "action_failed",
      actor: username,
      details: { action: "restart", error: String(e) },
    });
    return { reason: "failed", error: String(e) };
  }
}
