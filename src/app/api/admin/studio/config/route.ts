// /api/admin/studio/config — Office operator control for the @tgv/module-studio killswitch.
//
//   GET → the current enablement config (global killswitch + per-tenant map).
//   PUT → mutate the global killswitch OR a single tenant's enablement; write the shared file;
//         audit the change to admin_audit_log.
//
// Unlike the wallet config (tenant-owned money → proxied to tgv.com), studio enablement is
// cross-tenant OPERATOR config, so Office owns the file directly (see lib/studio-config.ts). Each
// host's studio dispatcher reads the same file via @tgv/module-studio's isStudioEnabled().
//
// Gated by requireAdmin; the change is attributed to the operator's legacy users.id.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { readStudioConfig } from "@/lib/studio-config";
import { type StudioConfigPutBody, updateStudioConfig } from "@/lib/studio/studio.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ config: readStudioConfig() });
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as StudioConfigPutBody | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await updateStudioConfig(body, actorUserId, gate.username);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.error === "unknown_tenant" ? 404 : 400 });
  return NextResponse.json(result);
}
