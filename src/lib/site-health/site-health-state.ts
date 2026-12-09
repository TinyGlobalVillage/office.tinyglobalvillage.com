// Site health — the Office side. Every read and change goes through mono
// utils/scripts/site-health/site-health.mjs, so the counting rules and the bounds live in one place.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { SiteHealthKey, SiteHealthState } from "./site-health";

export * from "./site-health";

const pexec = promisify(execFile);
const REFUSION_ROOT = process.env.REFUSION_ROOT || "/srv/refusion-core";

function script(): string | null {
  const rel = ["utils", "scripts", "site-health", "site-health.mjs"];
  const candidates = [
    process.env.TGV_SITE_HEALTH_SCRIPT,
    path.join(REFUSION_ROOT, ...rel),
    path.resolve(process.cwd(), "..", "..", ...rel), // a lane or any checkout
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p)) ?? null;
}

async function run(args: string[]): Promise<string> {
  const js = script();
  if (!js) throw new Error("Site health is not installed on this box (utils/scripts/site-health/site-health.mjs).");
  try {
    const { stdout } = await pexec(process.execPath, [js, ...args], { timeout: 20_000, maxBuffer: 8 * 1024 * 1024 });
    return stdout;
  } catch (e) {
    const err = e as { stderr?: string; message?: string };
    throw new Error((err.stderr || err.message || "site health failed").trim().split("\n").pop()!.replace(/^site-health: /, ""));
  }
}

export async function readSiteHealth(): Promise<SiteHealthState> {
  return JSON.parse(await run(["get", "--json"])) as SiteHealthState;
}

export async function patchSiteHealth(pairs: [SiteHealthKey, string][]): Promise<SiteHealthState> {
  for (const [k, v] of pairs) await run(["set", k, v]);
  return readSiteHealth();
}
