// Page capture for the rubric draft: one URL, shot at desktop, tablet and
// phone widths. Drives a Chromium that is ALREADY on the box (the UAT
// Playwright install) through playwright-core, which downloads no browser.
// One capture at a time; the browser is closed after each. When no Chromium
// is found the route says so and the page falls back to dropped screenshots.
import "server-only";
import { existsSync, readdirSync } from "fs";
import { lookup } from "dns/promises";
import net from "net";
import os from "os";
import path from "path";

export const CAPTURE_SCREENS = [
  { screen: "desktop", width: 1440, height: 900 },
  { screen: "tablet", width: 820, height: 1180 },
  { screen: "mobile", width: 390, height: 844 },
] as const;

export type CaptureShot = { screen: (typeof CAPTURE_SCREENS)[number]["screen"]; width: number; height: number; base64: string };

const MAX_SHOT_HEIGHT = 5000;
const NAV_TIMEOUT_MS = 25_000;

export class CaptureError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

/** The newest headless Chromium on this machine, or null. */
export function findChromium(): string | null {
  const fromEnv = process.env.EXPERIENCE_LAB_CHROMIUM;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), ".cache", "ms-playwright");
  try {
    const builds = readdirSync(cache)
      .filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d))
      .sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()) || (a.includes("headless") ? -1 : 1));
    for (const b of builds) {
      for (const rel of [
        "chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/headless_shell",
        "chrome-linux64/chrome", "chrome-linux/chrome",
      ]) {
        const p = path.join(cache, b, rel);
        if (existsSync(p)) return p;
      }
    }
  } catch {
    // no cache dir
  }
  for (const p of ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]) if (existsSync(p)) return p;
  return null;
}

function isPrivateAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return isPrivateAddress(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") ||
    v.startsWith("fea") || v.startsWith("feb");
}

const hostVerdicts = new Map<string, boolean>();

/** True when a host resolves only to public addresses. The capture browser
 *  runs on the same box as everything else, so it must never be pointed at
 *  the box's own services or the private network. */
async function hostIsPublic(hostname: string): Promise<boolean> {
  if (process.env.NODE_ENV !== "production" && process.env.EXPERIENCE_LAB_CAPTURE_ALLOW_PRIVATE === "1") return true;
  const host = hostname.replace(/^\[|\]$/g, "");
  const known = hostVerdicts.get(host);
  if (known !== undefined) return known;
  let ok = false;
  try {
    const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    ok = addrs.length > 0 && addrs.every((a) => !isPrivateAddress(a.address));
  } catch {
    ok = false;
  }
  if (hostVerdicts.size > 500) hostVerdicts.clear();
  hostVerdicts.set(host, ok);
  return ok;
}

export async function cleanCaptureUrl(raw: unknown): Promise<URL> {
  let url: URL;
  try {
    url = new URL(String(raw ?? "").trim());
  } catch {
    throw new CaptureError("That is not a web address.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new CaptureError("Only http and https pages can be captured.");
  if (url.username || url.password) throw new CaptureError("Addresses with a login in them are not captured.");
  if (!(await hostIsPublic(url.hostname))) throw new CaptureError("That address is not a public web page.");
  return url;
}

let queue: Promise<unknown> = Promise.resolve();

/** Shoot a public page at the given screens (default: all three). */
export function capturePage(url: URL, screens: readonly (typeof CAPTURE_SCREENS)[number][] = CAPTURE_SCREENS): Promise<CaptureShot[]> {
  const run = queue.then(() => doCapture(url, screens));
  queue = run.catch(() => undefined);
  return run;
}

async function doCapture(url: URL, screens: readonly (typeof CAPTURE_SCREENS)[number][]): Promise<CaptureShot[]> {
  const executablePath = findChromium();
  if (!executablePath) throw new CaptureError("No browser is installed on this server.", 503);
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath, headless: true, args: ["--disable-dev-shm-usage"] });
  try {
    const shots: CaptureShot[] = [];
    for (const s of screens) {
      const context = await browser.newContext({
        viewport: { width: s.width, height: s.height },
        deviceScaleFactor: 1,
        // Entrance animations start hidden; reduced motion shows the page settled.
        reducedMotion: "reduce",
        isMobile: s.screen === "mobile",
        hasTouch: s.screen !== "desktop",
        serviceWorkers: "block",
      });
      try {
        // Every request the page makes is held to the same rule as the address itself.
        await context.route("**/*", async (route) => {
          try {
            const u = new URL(route.request().url());
            if (u.protocol === "data:" || u.protocol === "blob:") return route.continue();
            if ((u.protocol === "http:" || u.protocol === "https:") && (await hostIsPublic(u.hostname))) return route.continue();
          } catch {
            // fall through to abort
          }
          return route.abort();
        });
        const page = await context.newPage();
        try {
          await page.goto(url.toString(), { waitUntil: "load", timeout: NAV_TIMEOUT_MS });
        } catch {
          throw new CaptureError("The page did not load in time.", 504);
        }
        await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => undefined);
        // Walk the page once so lazy pictures and in-view reveals have fired.
        const fullHeight = await page.evaluate(async () => {
          const h = () => document.documentElement.scrollHeight;
          for (let y = 0; y < Math.min(h(), 12000); y += window.innerHeight) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo(0, 0);
          await new Promise((r) => setTimeout(r, 250));
          return h();
        });
        const height = Math.max(s.height, Math.min(fullHeight, MAX_SHOT_HEIGHT));
        const buf = await page.screenshot({
          type: "jpeg", quality: 72, fullPage: true, clip: { x: 0, y: 0, width: s.width, height },
        });
        shots.push({ screen: s.screen, width: s.width, height, base64: buf.toString("base64") });
      } finally {
        await context.close().catch(() => undefined);
      }
    }
    return shots;
  } finally {
    await browser.close().catch(() => undefined);
  }
}
