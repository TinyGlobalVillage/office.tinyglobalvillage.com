// /api/admin/villagers/onboard-config — the Onboard Villager gear config.
// First lever: the AI Template Designer beta flag (platform_feature_flags
// 'ai_template_designer', PLATFORM-WIDE — gates the public wizard's AI section
// AND the Office modal's; Gio 2026-07-10: default off, 'admin' = beta preview,
// 'on' = everyone; curated gallery + migration intake are never gated).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import {
  getAiTemplateDesignerState,
  setAiTemplateDesignerState,
} from "@/lib/villagers/onboard.service";

export const runtime = "nodejs";

const STATES = new Set(["off", "admin", "on"]);

export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const state = await getAiTemplateDesignerState();
  return NextResponse.json({ aiTemplateDesigner: state });
}

export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json({ ok: false, error: "no_actor_for_audit" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as { aiTemplateDesigner?: string } | null;
  const state = body?.aiTemplateDesigner;
  if (!state || !STATES.has(state)) {
    return NextResponse.json({ ok: false, error: "state must be off|admin|on" }, { status: 400 });
  }

  await setAiTemplateDesignerState(state, gate, actorUserId);

  return NextResponse.json({ ok: true, aiTemplateDesigner: state });
}
