import "server-only";
import { ClaudeProvider } from "./claude";
import type { ExperienceAiProvider } from "./provider";

const PROVIDERS: Record<string, () => ExperienceAiProvider> = {
  claude: () => new ClaudeProvider(),
};

/** The configured provider (EXPERIENCE_LAB_AI_PROVIDER, default Claude). */
export function getAiProvider(): ExperienceAiProvider {
  return (PROVIDERS[process.env.EXPERIENCE_LAB_AI_PROVIDER ?? ""] ?? PROVIDERS.claude)();
}

export { AiError } from "./provider";
export type { AiImage, ExperienceAiProvider } from "./provider";
