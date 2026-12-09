// /api/admin/meet-captions/config — Office operator control for meet live captions.
//
//   GET → the current config (global killswitch + whisper engine params).
//   PUT → flip the killswitch OR update the engine params (endpoint / model / language /
//         maxRooms); write the shared file; audit the change to admin_audit_log.
//
// The file is read at runtime by the meet settings handler and services/meet-captions
// (see lib/meet-captions-config.ts) — a flip here takes effect with no restart.
// Gated by requireAdmin; the change is attributed to the operator's legacy users.id.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { readMeetCaptionsConfig } from "@/lib/meet-captions-config";
import {
  type MeetCaptionsPutBody,
  updateMeetCaptionsConfig,
} from "@/lib/meet-captions/meet-captions.service";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  return NextResponse.json({ config: readMeetCaptionsConfig() });
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) return NextResponse.json({ error: "no_actor_for_audit" }, { status: 500 });

  const body = (await req.json().catch(() => null)) as MeetCaptionsPutBody | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await updateMeetCaptionsConfig(body, actorUserId, gate.username);
  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error === "config_corrupt" ? 409 : 400 },
    );
  }
  return NextResponse.json(result);
}
