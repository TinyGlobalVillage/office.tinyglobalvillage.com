// The AI behind the Experience Lab sits behind this interface so another
// provider can stand beside Claude without the tasks or routes changing.
import "server-only";

export type AiImage = { mime: "image/jpeg" | "image/png" | "image/webp"; base64: string; label?: string };

export type AiJsonRequest = {
  system: string;
  prompt: string;
  images?: AiImage[];
  /** JSON Schema the answer must match. */
  schema: Record<string, unknown>;
  maxTokens?: number;
};

export type AiJsonResult = { json: unknown; model: string; inputTokens: number; outputTokens: number };

/** A failure the person can act on; `status` is what the route answers with. */
export class AiError extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
  }
}

export interface ExperienceAiProvider {
  readonly id: string;
  readonly model: string;
  /** False when the provider has no credentials on this server. */
  available(): boolean;
  json(req: AiJsonRequest): Promise<AiJsonResult>;
}
