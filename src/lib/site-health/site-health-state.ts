// Site health — the Office side. Every read and change goes through mono
// utils/scripts/site-health/site-health.mjs, so the counting rules and the bounds live in one place.
import { runMonoScript } from "./mono-script";
import type { SiteHealthKey, SiteHealthState } from "./site-health";

export * from "./site-health";

const run = (args: string[]) => runMonoScript(["site-health", "site-health.mjs"], args, { name: "Site health", env: process.env.TGV_SITE_HEALTH_SCRIPT });

export async function readSiteHealth(): Promise<SiteHealthState> {
  return JSON.parse(await run(["get", "--json"])) as SiteHealthState;
}

export async function patchSiteHealth(pairs: [SiteHealthKey, string][]): Promise<SiteHealthState> {
  for (const [k, v] of pairs) await run(["set", k, v]);
  return readSiteHealth();
}
