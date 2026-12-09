// /api/admin/performers/config — Office operator control for the @tgv/module-performers killswitch.
//
//   GET → the current enablement config (global killswitch + per-tenant map).
//   PUT → mutate the global killswitch OR a single tenant's enablement; write the shared file;
//         audit the change to admin_audit_log.
//
// Unlike the wallet config (tenant-owned money → proxied to tgv.com), performers enablement is
// cross-tenant OPERATOR config, so Office owns the file directly (see lib/performers-config.ts). Each
// host's performers dispatcher reads the same file via @tgv/module-performers's isPerformersEnabled().
//
// Gated by requireAdmin; the change is attributed to the operator's legacy users.id.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { readPerformersConfig } from "@/lib/performers-config";
import { type PerformersConfigPutBody, updatePerformersConfig } from "@/lib/performers/performers.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ config: readPerformersConfig() });
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as PerformersConfigPutBody | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await updatePerformersConfig(body, actorUserId, gate.username);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json(result);
}
