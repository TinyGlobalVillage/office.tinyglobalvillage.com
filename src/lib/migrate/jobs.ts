// Migration jobs — the list, the live state of one job, and create-and-run (job row + the engine
// worker spawned detached out-of-process), behind /api/migrate/jobs and /api/migrate/jobs/[id].
// Raw SQL (db.execute): tables from @tgv/module-registry can trip the cross-bundle is(Column) check
// (memory feedback_drizzle_turbopack_select_fields). Moved out of the routes verbatim
// (t359, split-rules R7). spawnRunJob in ./engine.ts is a near-twin of spawnMigrationWorker (it puts
// --job-id first and closes the fd in a finally); kept apart so this move changes nothing.
import "server-only";
import { sql } from "drizzle-orm";
import { spawn } from "node:child_process";
import { existsSync, openSync, closeSync, mkdirSync } from "node:fs";
import { db } from "@/lib/db-drizzle";

const RCS_ROOT = "/srv/refusion-core";
const TSX = `${RCS_ROOT}/node_modules/.bin/tsx`;
const WORKER = `${RCS_ROOT}/packages/@tgv/module-marketplace/migration-engine/scripts/run-job.ts`;
const LOG_DIR = `${RCS_ROOT}/data/migrate/logs`;

/** The 50 newest jobs; `active` = only those not live/failed/cancelled. */
export async function listMigrationJobs(active: boolean) {
  const res = await db.execute(sql`
    SELECT id,
           client_name     AS "clientName",
           source_domain   AS "sourceDomain",
           status,
           fidelity_score  AS "fidelityScore",
           created_at      AS "createdAt"
    FROM migration_jobs
    ${active ? sql`WHERE status NOT IN ('live','failed','cancelled')` : sql``}
    ORDER BY created_at DESC
    LIMIT 50
  `);
  const rows = (res as { rows?: unknown[] }).rows ?? [];
  return rows;
}

/** One job's live state for the modal's poll; null when the job does not exist. */
export async function getMigrationJobState(id: string) {
  const jobRes = await db.execute(sql`
    SELECT id,
           client_name    AS "clientName",
           source_domain  AS "sourceDomain",
           status,
           fidelity_score AS "fidelityScore",
           deploy_log     AS "deployLog",
           error,
           created_at     AS "createdAt",
           updated_at     AS "updatedAt"
    FROM migration_jobs WHERE id = ${id}
  `);
  const job = ((jobRes as { rows?: unknown[] }).rows ?? [])[0];
  if (!job) return null;

  const surfRes = await db.execute(sql`
    SELECT id,
           target_slug             AS "slug",
           code_mode               AS "codeMode",
           data_mode               AS "dataMode",
           status,
           chosen_catalog_entry_id AS "chosenCatalogEntryId",
           target_site             AS "site",
           notes
    FROM migration_surfaces WHERE job_id = ${id} ORDER BY created_at
  `);
  const surfaces = ((surfRes as { rows?: Array<Record<string, unknown>> }).rows ?? []);

  const reviewRes = await db.execute(sql`
    SELECT r.id, r.surface_id AS "surfaceId", r.status, r.top_score AS "topScore", r.reason
    FROM migration_review_items r WHERE r.job_id = ${id} AND r.status = 'open'
  `);
  const reviews = ((reviewRes as { rows?: unknown[] }).rows ?? []);

  const total = surfaces.length;
  const ported = surfaces.filter((s) => s.status === "ported" || s.status === "validated").length;
  const halted = surfaces.filter((s) => s.status === "halted").length;
  const failed = surfaces.filter((s) => s.status === "failed").length;
  const site = (surfaces[0]?.site as string | undefined) ?? null;
  const hasRecording = existsSync(`${RCS_ROOT}/data/migrate/recordings/${id}.webm`);

  return {
    job,
    surfaces,
    reviews,
    progress: { total, ported, halted, failed },
    site,
    hasRecording,
  };
}

/** Create the job row (status intake). Throws on a DB error (23505 = one already in flight). */
export async function createMigrationJobRow(
  clientName: string,
  hostname: string,
  createdBy: string,
): Promise<string | undefined> {
  const ins = await db.execute(sql`
    INSERT INTO migration_jobs (client_name, source_domain, driver, status, created_by)
    VALUES (${clientName}, ${hostname}, 'admin', 'intake', ${createdBy})
    RETURNING id
  `);
  return ((ins as unknown as { rows?: Array<{ id: string }> }).rows ?? [])[0]?.id;
}

/** Spawn the engine worker detached, logging to data/migrate/logs/<jobId>.log. Throws if the spawn fails. */
export function spawnMigrationWorker(opts: {
  jobId: string;
  sourceUrl: string;
  site: string;
  clientName: string;
  createdBy: string;
  codeTier: string;
  maxPages: number;
  record: boolean;
}): void {
  const { jobId, sourceUrl, site, clientName, createdBy, codeTier, maxPages, record } = opts;
  mkdirSync(LOG_DIR, { recursive: true });
  const logFd = openSync(`${LOG_DIR}/${jobId}.log`, "a");
  const args = [
    WORKER,
    "--url", sourceUrl,
    "--job-id", jobId,
    "--site", site,
    "--client", clientName,
    "--created-by", createdBy,
    "--code", codeTier,
    "--max-pages", String(maxPages),
  ];
  if (record) args.push("--record");
  const child = spawn(TSX, args, { cwd: RCS_ROOT, detached: true, stdio: ["ignore", logFd, logFd], env: process.env });
  child.unref();
  closeSync(logFd); // the child inherited its own copy of the fd; don't leak the parent's
}

/** Mark a job failed with the error text. */
export async function markMigrationJobFailed(jobId: string, err: unknown): Promise<void> {
  await db.execute(sql`UPDATE migration_jobs SET status='failed', error=${String(err)} WHERE id=${jobId}`);
}
