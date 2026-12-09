// Site health — shared shapes (no node imports, so client components can use it). The counts come
// from mono utils/scripts/site-health/site-health.mjs (README beside it): error pages and slow pages
// per site, read from the web server's own log. Counts only: no addresses, browsers or query strings.
// The server side is ./site-health-state.ts.

export const SITE_HEALTH_NAMES = /^[A-Za-z0-9_.@, -]{0,200}$/;

export type SiteCounts = {
  requests: number; bots: number;
  errors: number; errorsOwn: number; errorsBots: number;
  refused: number; noise: number;
  slowPages: number; slowApi: number; timedPages: number; timedApi: number;
};
export type SitePath = { status: number; path: string; count: number };
export type SiteHealthSite = {
  site: string; label: string;
  today: SiteCounts; week: SiteCounts;
  hours: { t: number; requests: number; errors: number; slow: number }[];
  days: { t: number; requests: number; errors: number; errorsOwn: number; slow: number }[];
  failing: SitePath[]; missing: SitePath[];
  success: { today: number | null; week: number | null; worstDay: { t: number; per1000: number } | null; target: number };
};
export type SiteHealthConfig = {
  enabled: boolean; slowSec: number;
  alert: boolean; alertMin5xx: number; alertPct: number; alertTo: string;
  successTargetPer1000: number;
};
export type SiteHealthState = {
  config: SiteHealthConfig;
  choices: { slowSec: number[] };
  bounds: { alertMin5xx: [number, number]; alertPct: [number, number]; successTargetPer1000: [number, number] };
  log: { file: string; hasHost: boolean; hasTime: boolean; lastRunAt: number | null; lastLineAt: number | null; timer: string | null };
  sites: SiteHealthSite[];
  alerts: { t: number; site: string; e5: number; r: number }[];
};

export type SiteHealthKey = keyof SiteHealthConfig;
const KEYS: SiteHealthKey[] = ["enabled", "slowSec", "alert", "alertMin5xx", "alertPct", "alertTo", "successTargetPer1000"];

/** Validate a PATCH body into [key, value-as-the-script-wants-it] pairs, or say why not. Bounds are checked again by the script. */
export function parseSiteHealthPatch(body: unknown): [SiteHealthKey, string][] | string {
  const o = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const out: [SiteHealthKey, string][] = [];
  for (const k of Object.keys(o)) {
    if (!KEYS.includes(k as SiteHealthKey)) return `Unknown setting: ${k}`;
    const v = o[k];
    if (k === "enabled" || k === "alert") {
      if (typeof v !== "boolean") return "Expected on or off.";
      out.push([k, v ? "on" : "off"]);
    } else if (k === "alertTo") {
      if (typeof v !== "string" || !SITE_HEALTH_NAMES.test(v)) return "Names may hold letters, digits, dots, commas, @ and dashes.";
      out.push([k, v.trim()]);
    } else {
      if (typeof v !== "number" || !Number.isFinite(v)) return "Enter a number.";
      out.push([k as SiteHealthKey, String(v)]);
    }
  }
  return out.length ? out : "Nothing to change.";
}
