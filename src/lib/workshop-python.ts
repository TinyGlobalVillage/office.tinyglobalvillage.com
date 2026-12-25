// workshop-python.ts — Office's door to the workshop's own Python tools (code map, governance). Each tool is one script
// that also answers a terminal, so Office shells out to it with --json and the two can never disagree.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const REFUSION_ROOT = process.env.REFUSION_ROOT || "/srv/refusion-core";

export type WorkshopTool = {
  /** Under utils/scripts/. */
  script: string;
  /** Env var that names another copy (a lane's dev server points it at its own). */
  env: string;
  /** What the person reads when it isn't there. */
  label: string;
};

function find(tool: WorkshopTool): string | null {
  const rel = path.join("utils", "scripts", tool.script);
  const candidates = [
    process.env[tool.env],
    path.join("/srv/workshop", rel),
    // a lane or any checkout: clients/<app> sits two levels under the repo that carries utils/
    path.resolve(process.cwd(), "..", "..", rel),
    path.join(REFUSION_ROOT, rel),
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/** Run a tool with `--json` (right after the subcommand: anything after a `--` is read as a plain word).
 *  Throws a readable Error, the script's own last line. */
export function workshopPython<T>(tool: WorkshopTool, args: string[], opts: { input?: string; timeout?: number } = {}): Promise<T> {
  const py = find(tool);
  if (!py) return Promise.reject(new Error(`${tool.label} is not installed on this box (utils/scripts/${tool.script}).`));
  return new Promise<T>((resolve, reject) => {
    const child = execFile("python3", [py, args[0], "--json", ...args.slice(1)], { timeout: opts.timeout ?? 15_000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      const said = () => (stderr || err?.message || `${tool.label} failed`).trim().split("\n").pop();
      if (err) return reject(new Error(said()));
      try {
        resolve(JSON.parse(stdout) as T);
      } catch {
        reject(new Error(said()));
      }
    });
    child.stdin?.on("error", () => { /* it exited without reading: its own error is reported above */ });
    child.stdin?.end(opts.input ?? "");
  });
}
