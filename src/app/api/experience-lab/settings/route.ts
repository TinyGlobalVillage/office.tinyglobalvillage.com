// GET /api/experience-lab/settings  the owner's switches + what this server can do
// PUT /api/experience-lab/settings  { aiEnabled } — the AI helper's on/off toggle.
// Off = no AI calls are made and the page hides its AI buttons.
import { type NextRequest, NextResponse } from "next/server";
import { logHardeningAction } from "@/lib/audit-log";
import { getAiProvider } from "@/lib/experience-lab/ai";
import { findChromium } from "@/lib/experience-lab/capture";
import { bad, requireLab, type LabCaller } from "@/lib/experience-lab/gate";
import { aiUsageSummary, getSettings, setAiEnabled } from "@/lib/experience-lab/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function payload(who: LabCaller) {
  const provider = getAiProvider();
  const [settings, usage] = await Promise.all([getSettings(who.owner), aiUsageSummary(who.owner)]);
  return {
    ok: true,
    settings,
    ai: { provider: provider.id, model: provider.model, available: provider.available(), usage30d: usage },
    capture: { available: findChromium() !== null },
  };
}

export async function GET(req: NextRequest) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  return NextResponse.json(await payload(who));
}

export async function PUT(req: NextRequest) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const body = (await req.json().catch(() => ({}))) as { aiEnabled?: unknown };
  if (typeof body.aiEnabled !== "boolean") return bad("aiEnabled must be true or false.");
  await setAiEnabled(who.owner, who.username, body.aiEnabled);
  logHardeningAction({
    action: "experience-lab.ai-toggle", target: `${who.owner.kind}:${who.owner.id}`, user: who.username, success: true,
    details: { aiEnabled: body.aiEnabled },
  });
  return NextResponse.json(await payload(who));
}
