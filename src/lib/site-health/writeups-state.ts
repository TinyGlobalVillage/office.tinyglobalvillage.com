// Outage write-ups — the Office side: every read and change goes through mono
// utils/scripts/site-health/outage-writeups.mjs, so the alert that opens one and this panel share one store.
import { runMonoScript } from "./mono-script";
import type { Writeup, WriteupInput, WriteupRow } from "./writeups";

export * from "./writeups";

const run = (args: string[], input?: string) => runMonoScript(["site-health", "outage-writeups.mjs"], args, { name: "Outage write-ups", env: process.env.TGV_OUTAGE_WRITEUPS_SCRIPT, input });

export async function listWriteups(): Promise<WriteupRow[]> {
  return (JSON.parse(await run(["list", "--json"])) as { writeups: WriteupRow[] }).writeups;
}
export async function readWriteup(id: string): Promise<Writeup> {
  return JSON.parse(await run(["get", id])) as Writeup;
}
export async function saveWriteup(input: WriteupInput, by: string): Promise<Writeup> {
  return JSON.parse(await run(["save"], JSON.stringify({ ...input, by }))) as Writeup;
}
export async function removeWriteup(id: string): Promise<void> {
  await run(["remove", id]);
}
