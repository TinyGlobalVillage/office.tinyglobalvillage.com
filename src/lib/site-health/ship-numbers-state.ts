// How changes went — the Office side: asks mono utils/scripts/weekly-note/ship-numbers.mjs (read-only).
import { runMonoScript } from "./mono-script";
import type { ShipNumbers } from "./ship-numbers";

export * from "./ship-numbers";

export async function readShipNumbers(): Promise<ShipNumbers> {
  return JSON.parse(await runMonoScript(["weekly-note", "ship-numbers.mjs"], ["get", "--json"], { name: "Shipping numbers", env: process.env.TGV_SHIP_NUMBERS_SCRIPT })) as ShipNumbers;
}
