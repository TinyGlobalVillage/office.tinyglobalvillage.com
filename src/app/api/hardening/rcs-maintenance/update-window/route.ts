// /api/hardening/rcs-maintenance/update-window — Utils → System Hardening → RCS Maintenance → Update window.
//   GET  → { ok, status }             the window, next runs, what each night's update did
//   POST → { window: "HH:MM" }        move the window (03:00–07:00 Pacific), audit-logged
// The work is done by the root-owned helper (utils/scripts/system/update-window).
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { logHardeningAction } from "@/lib/audit-log";
import { cleanWindow, readUpdateWindow, setUpdateWindow } from "@/lib/rcs-maintenance/update-window";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json({ ok: true, status: await readUpdateWindow() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: msg(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const body = (await req.json().catch(() => ({}))) as { window?: unknown };
  let before: string | null = null;
  try {
    const cur = await readUpdateWindow();
    before = cur.window;
    const next = cleanWindow(body.window, cur.bounds);
    if (!next) return NextResponse.json({ ok: false, error: `the window must be a time between ${cur.bounds[0]} and ${cur.bounds[1]}` }, { status: 400 });
    if (next !== before) await setUpdateWindow(next);
    logHardeningAction({ action: "rcs-maintenance.update-window.set", target: "update-window", user: auth.username, success: true, details: { from: before, to: next } });
    return NextResponse.json({ ok: true, status: await readUpdateWindow() });
  } catch (e) {
    logHardeningAction({ action: "rcs-maintenance.update-window.set", target: "update-window", user: auth.username, success: false, details: { from: before, error: msg(e) } });
    return NextResponse.json({ ok: false, error: msg(e) }, { status: 500 });
  }
}
