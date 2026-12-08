// /api/migrate/jobs — list (GET) + create-and-run (POST) migration jobs.
//
// Admin-gated via the shared requireAdmin (member-auth aware) — NOT the legacy
// inline isAdmin/users.json check the older sandbox routes use.
//
// GET reads migration_jobs via RAW SQL (db.execute) rather than the drizzle
// select-fields builder: tables from @tgv/module-registry can trip the cross-bundle
// is(Column) check (memory feedback_drizzle_turbopack_select_fields). Raw SQL is
// robust regardless of bundler.
//
// POST is the run-from-UI entry (the "locked process model"): create the job row,
// then SPAWN the engine worker out-of-process (tsx run-job.ts) detached, so the
// migration runs past the request lifecycle. The worker streams progress into
// migration_jobs (status + deploy_log); the modal polls GET /api/migrate/jobs/[id].
// Office connects as tgv_app — the same role the worker writes page_models with — so
// the pre-created row and the worker's updates never collide.

import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/api-admin";
import {
  createMigrationJobRow,
  listMigrationJobs,
  markMigrationJobFailed,
  spawnMigrationWorker,
} from "@/lib/migrate/jobs";

export const runtime = "nodejs";

// "pixel" (t318): the pixel-perfect engine — porting → validating → live | halted, fidelity_report.engine = "pixel".
const CODE_TIERS = ["reinvent", "approximate", "bespoke", "pixel"] as const;

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const active = req.nextUrl.searchParams.get("active") === "1";
  const rows = await listMigrationJobs(active);
  return NextResponse.json({ jobs: rows });
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const sourceUrl = String(body.sourceUrl ?? "").trim();

  let u: URL;
  try { u = new URL(sourceUrl); } catch { return NextResponse.json({ error: "invalid sourceUrl" }, { status: 400 }); }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return NextResponse.json({ error: "sourceUrl must be http(s)" }, { status: 400 });
  }

  const clientName = String(body.clientName ?? u.hostname).slice(0, 120) || u.hostname;
  const maxPages = Math.min(Math.max(Number(body.maxPages ?? 15) || 15, 1), 60);
  const codeTier = (CODE_TIERS as readonly string[]).includes(String(body.codeTier)) ? String(body.codeTier) : "reinvent";
  const record = body.record === true;
  const site = `migrate-${randomUUID().slice(0, 8)}`;

  // 1. create the job row (status intake) so the UI gets a jobId to poll immediately.
  // A partial unique index permits only one in-flight job per domain → a 23505 here
  // means a migration for this domain is already running; surface it as 409, not 500.
  let jobId: string | undefined;
  try {
    jobId = await createMigrationJobRow(clientName, u.hostname, gate.username);
  } catch (err) {
    const msg = String(err);
    if (/duplicate key|unique|23505/i.test(msg)) {
      return NextResponse.json({ error: "a migration for this domain is already in flight or awaiting review" }, { status: 409 });
    }
    return NextResponse.json({ error: "could not create job", detail: msg }, { status: 500 });
  }
  if (!jobId) return NextResponse.json({ error: "could not create job" }, { status: 500 });

  // 2. spawn the worker out-of-process, detached, logging to a per-job file.
  try {
    spawnMigrationWorker({
      jobId,
      sourceUrl,
      site,
      clientName,
      createdBy: gate.username,
      codeTier,
      maxPages,
      record,
    });
  } catch (err) {
    await markMigrationJobFailed(jobId, err);
    return NextResponse.json({ error: "failed to spawn worker", detail: String(err) }, { status: 500 });
  }

  return NextResponse.json({ jobId, site, status: "intake", codeTier, maxPages });
}
