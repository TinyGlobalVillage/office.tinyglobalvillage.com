// Claude as the Experience Lab's AI provider. Key: ANTHROPIC_API_KEY (see
// ~/.claude/API-REGISTRY.md). Model: EXPERIENCE_LAB_AI_MODEL, else Sonnet 5.5.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AiError, type AiJsonRequest, type AiJsonResult, type ExperienceAiProvider } from "./provider";

const DEFAULT_MODEL = "claude-sonnet-5-5";

export class ClaudeProvider implements ExperienceAiProvider {
  readonly id = "claude";
  readonly model = process.env.EXPERIENCE_LAB_AI_MODEL || DEFAULT_MODEL;

  available(): boolean {
    return !!process.env.ANTHROPIC_API_KEY;
  }

  async json(req: AiJsonRequest): Promise<AiJsonResult> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new AiError("The AI helper has no key on this server.", 503);
    const client = new Anthropic({ apiKey });

    const content: Anthropic.ContentBlockParam[] = [];
    for (const img of req.images ?? []) {
      if (img.label) content.push({ type: "text", text: img.label });
      content.push({ type: "image", source: { type: "base64", media_type: img.mime, data: img.base64 } });
    }
    content.push({ type: "text", text: req.prompt });

    let response: Anthropic.Message;
    try {
      response = await client.messages.create({
        model: this.model,
        max_tokens: req.maxTokens ?? 8000,
        system: req.system,
        output_config: { effort: "medium", format: { type: "json_schema", schema: req.schema } },
        messages: [{ role: "user", content }],
      });
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) throw new AiError("The AI key was rejected.", 503);
      if (e instanceof Anthropic.RateLimitError) throw new AiError("The AI is busy. Try again in a minute.", 429);
      if (e instanceof Anthropic.BadRequestError) throw new AiError(`The AI could not take that request: ${e.message}`, 400);
      if (e instanceof Anthropic.APIError) throw new AiError(`The AI call failed (${e.status ?? "network"}).`, 502);
      throw new AiError("The AI call failed.", 502);
    }

    const usage = { model: response.model, inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens };
    if (response.stop_reason === "refusal") throw new AiError("The AI declined this request.", 422);
    if (response.stop_reason === "max_tokens") throw new AiError("The answer was cut short. Try with less input.", 502);
    const text = response.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
    try {
      return { json: JSON.parse(text), ...usage };
    } catch {
      throw new AiError("The AI answered in a form that could not be read.", 502);
    }
  }
}
