import fs from "fs";
import path from "path";

/**
 * Per-user drawer-knob preference (t470 #2): the Interface Controls "auto-hide" switch follows the
 * staff member across devices. Same file-store shape as nav-menu-prefs-store.
 */
const STORE_PATH = process.env.DRAWER_PREFS_STORE_PATH || "/srv/refusion-core/logs/tgv-office/drawer-prefs.json";

type Store = Record<string, { autoHide: boolean; updatedAt: string }>;

function read(): Store {
  try { return JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) as Store; } catch { return {}; }
}

/** null = this user never chose (the device's own value stands). */
export function getDrawerAutoHide(username: string): boolean | null {
  const v = read()[username];
  return v ? !!v.autoHide : null;
}

export function setDrawerAutoHide(username: string, autoHide: boolean): boolean {
  const store = read();
  store[username] = { autoHide: !!autoHide, updatedAt: new Date().toISOString() };
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  const tmp = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  fs.renameSync(tmp, STORE_PATH);
  return !!autoHide;
}
