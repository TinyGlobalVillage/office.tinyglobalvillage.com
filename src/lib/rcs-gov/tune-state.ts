// Workshop tuning — the Office side. Every read and change goes through mono
// utils/scripts/build-pipeline/workshop-tune.mjs, so the bounds and the "one owner per number" rule
// live in one place (the script writes rcs-gov's config for the workshop and applies the live floor).
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import type { TuneAction, TuneState } from "./tune";

export * from "./tune";

const pexec = promisify(execFile);
const REFUSION_ROOT = process.env.REFUSION_ROOT || "/srv/refusion-core";

function script(): string | null {
  const rel = ["utils", "scripts", "build-pipeline", "workshop-tune.mjs"];
  const candidates = [
    process.env.TGV_WORKSHOP_TUNE_SCRIPT,
    path.join("/srv/workshop", ...rel),
    path.resolve(process.cwd(), "..", "..", ...rel), // a lane or any checkout
    path.join(REFUSION_ROOT, ...rel),
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p)) ?? null;
}

async function run(args: string[], timeout = 20_000): Promise<string> {
  const js = script();
  if (!js) throw new Error("Workshop tuning is not installed on this box (utils/scripts/build-pipeline/workshop-tune.mjs).");
  try {
    const { stdout } = await pexec(process.execPath, [js, ...args], { timeout, maxBuffer: 4 * 1024 * 1024 });
    return stdout;
  } catch (e) {
    const err = e as { stderr?: string; message?: string };
    throw new Error((err.stderr || err.message || "workshop tuning failed").trim().split("\n").pop()!.replace(/^workshop-tune: /, ""));
  }
}

export async function readTune(): Promise<TuneState> {
  return JSON.parse(await run(["get", "--json"])) as TuneState;
}

export async function applyTune(a: TuneAction): Promise<TuneState> {
  if (a.action === "approve") await run(["approve"], 60_000);
  else if (a.action === "manual") await run(["manual"]);
  else if (a.action === "scan") await run(["scan", "--no-note"]);
  else if (a.action === "set") await run(["set", a.knob, String(a.value)], 60_000);
  else if (a.action === "notify") await run(["set", "notify", a.value]);
  else if (a.action === "enabled") await run(["set", "enabled", a.value ? "on" : "off"]);
  return readTune();
}
