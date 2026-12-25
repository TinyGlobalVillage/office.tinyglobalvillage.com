// governance.ts — Office's door to the governance engine (utils/scripts/governance/README.md): the one doc every agent
// follows, the Log people decide in, and the controls that reach the lanes.
import { readdir } from "node:fs/promises";
import path from "node:path";
import { workshopPython } from "@/lib/workshop-python";

export const governance = <T>(args: string[], input?: string): Promise<T> =>
  workshopPython<T>({ script: "governance/governance.py", env: "TGV_GOVERNANCE_SCRIPT", label: "Governance" }, args, { input, timeout: 30_000 });

/** The sites a deploy can be held for: the app folders on this box. */
export async function deployableSites(): Promise<string[]> {
  const dir = path.join(process.env.REFUSION_ROOT || "/srv/refusion-core", "clients");
  const all = await readdir(dir, { withFileTypes: true }).catch(() => []);
  return all.filter((d) => d.isDirectory() && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d.name)).map((d) => d.name).sort();
}
