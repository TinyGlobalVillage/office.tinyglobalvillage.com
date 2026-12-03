// POST /api/experience-lab/ai/<task>  — the AI helper. Every task returns a
// DRAFT for a person to edit; nothing is saved here.
//   recommend  { brief }                         → recipe picks with reasons
//   lenses     { referenceId }                   → eight-lens draft + rules
//   rubric     { pageUrl?, shots[], recipeId? }  → rubric ratings + notes
// Refused (403) while the owner's AI toggle is off. Every call is logged to
// experience_ai_usage with its token counts.
import { type NextRequest, NextResponse } from "next/server";
import {
  emptyBrief, validateRecipe, BRIEF_FIELDS, type CreativeBrief, type ExperienceRecipe,
} from "@tgv/module-page-editor/editor/experience/index";
import { AiError, getAiProvider, type AiImage } from "@/lib/experience-lab/ai";
import { lensesRequest, recommendRequest, rubricRequest } from "@/lib/experience-lab/ai/tasks";
import type { AiJsonRequest } from "@/lib/experience-lab/ai/provider";
import { CAPTURE_SCREENS, capturePage, cleanCaptureUrl, findChromium } from "@/lib/experience-lab/capture";
import { bad, requireLab, type LabCaller } from "@/lib/experience-lab/gate";
import { getAsset, getItem, getSettings, isUuid, logAiUsage } from "@/lib/experience-lab/store";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 180;

const MIMES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_SHOT_BASE64 = 4_000_000;

const text = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");

function cleanBrief(raw: unknown): CreativeBrief {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const brief = emptyBrief();
  for (const f of BRIEF_FIELDS) (brief as Record<string, unknown>)[f.key] = text(src[f.key]);
  const t = src.tension;
  if (Array.isArray(t) && t.length === 2 && t.every((x) => typeof x === "string" && x.trim())) brief.tension = [text(t[0], 60), text(t[1], 60)];
  return brief;
}

function dataUrlImage(raw: unknown, label: string): AiImage | null {
  const m = typeof raw === "string" ? /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(raw) : null;
  if (!m || m[2].length > MAX_SHOT_BASE64) return null;
  return { mime: m[1] as AiImage["mime"], base64: m[2], label };
}

async function build(task: string, body: Record<string, unknown>, who: LabCaller): Promise<AiJsonRequest | NextResponse> {
  if (task === "recommend") {
    const brief = cleanBrief(body.brief);
    if (!brief.subject.trim()) return bad("Fill in the subject of the brief first.");
    return recommendRequest(brief);
  }

  if (task === "lenses") {
    if (!isUuid(body.referenceId)) return bad("Save the reference first.");
    const ref = await getItem(who.owner, "references", body.referenceId);
    if (!ref) return bad("Reference not found.", 404);
    const kind = text(ref.data.kind, 20) || "text";
    const source = text(ref.data.source, 2000);
    let image: AiImage | undefined;
    if (kind === "upload" && isUuid(ref.data.assetId)) {
      const asset = await getAsset(who.owner, ref.data.assetId);
      if (asset && (MIMES as readonly string[]).includes(asset.mime)) {
        image = { mime: asset.mime as AiImage["mime"], base64: asset.bytes.toString("base64") };
      }
    } else if (kind === "link" && source && findChromium()) {
      // A linked reference is looked at, not guessed at: shoot it at desktop width.
      try {
        const [shot] = await capturePage(await cleanCaptureUrl(source), [CAPTURE_SCREENS[0]]);
        image = { mime: "image/jpeg", base64: shot.base64 };
      } catch {
        // No picture: the prompt tells the model to work from the description alone.
      }
    }
    return lensesRequest({ title: ref.title, kind, source: kind === "upload" ? "" : source, notes: text(ref.data.notes, 4000) }, image);
  }

  if (task === "rubric") {
    const raw = Array.isArray(body.shots) ? body.shots.slice(0, 3) : [];
    const shots = raw
      .map((s) => {
        const o = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
        const screen = text(o.screen, 12) || "screen";
        return dataUrlImage(o.dataUrl, `Screen: ${screen}`);
      })
      .filter((s): s is AiImage => s !== null);
    if (!shots.length) return bad("Add at least one picture of the page.");
    let recipe: ExperienceRecipe | undefined;
    if (isUuid(body.recipeId)) {
      const item = await getItem(who.owner, "recipes", body.recipeId);
      const candidate = item?.data as unknown as ExperienceRecipe | undefined;
      try {
        if (candidate && validateRecipe(candidate).length === 0) recipe = candidate;
      } catch {
        // a malformed saved recipe is simply left out
      }
    }
    return rubricRequest(text(body.pageUrl, 500), shots, recipe);
  }

  return bad("Unknown task.", 404);
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ task: string }> }) {
  const who = await requireLab(req);
  if (who instanceof NextResponse) return who;
  const { task } = await ctx.params;

  const settings = await getSettings(who.owner);
  if (!settings.aiEnabled) return bad("The AI helper is switched off.", 403);
  const provider = getAiProvider();
  if (!provider.available()) return bad("The AI helper has no key on this server.", 503);
  if (!rateLimit(`xlab-ai:${who.username}`, 20, 10 * 60_000).ok) return bad("Too many AI drafts. Wait a few minutes.", 429);

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const request = await build(task, body, who);
  if (request instanceof NextResponse) return request;

  const log = (ok: boolean, model: string, inputTokens = 0, outputTokens = 0) =>
    logAiUsage(who.owner, { actor: who.username, action: task, provider: provider.id, model, inputTokens, outputTokens, ok });
  try {
    const result = await provider.json(request);
    await log(true, result.model, result.inputTokens, result.outputTokens);
    return NextResponse.json({ ok: true, draft: result.json, model: result.model });
  } catch (e) {
    await log(false, provider.model);
    if (e instanceof AiError) return bad(e.message, e.status);
    return bad("The AI call failed.", 502);
  }
}
