// Run one of the mono utils scripts the Site health panels are built on. The counting rules, bounds
// and file formats live in those scripts (utils/scripts/site-health/, utils/scripts/weekly-note/), so
// Office only asks them and shows the answer.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const REFUSION_ROOT = process.env.REFUSION_ROOT || "/srv/refusion-core";

function find(rel: string[], envOverride?: string): string | null {
  const candidates = [
    envOverride,
    path.join(REFUSION_ROOT, ...rel),
    path.resolve(process.cwd(), "..", "..", ...rel), // a lane or any checkout
  ].filter(Boolean) as string[];
  return candidates.find((p) => existsSync(p)) ?? null;
}

/** Run `utils/scripts/<rel…>` with args (and optional stdin); resolves stdout, rejects with the script's last error line. */
export function runMonoScript(rel: string[], args: string[], opts: { input?: string; env?: string; name: string }): Promise<string> {
  const js = find(["utils", "scripts", ...rel], opts.env);
  if (!js) return Promise.reject(new Error(`${opts.name} is not installed on this box (utils/scripts/${rel.join("/")}).`));
  return new Promise((resolve, reject) => {
    const child = execFile(process.execPath, [js, ...args], { timeout: 20_000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (!err) return resolve(stdout);
      const last = (stderr || err.message || `${opts.name} failed`).trim().split("\n").pop()!;
      reject(new Error(last.replace(/^[a-z-]+: /, "")));
    });
    if (opts.input !== undefined) child.stdin?.end(opts.input);
  });
}
