// /api/hardening/fax — Utils → System Hardening → Fax (Gio 2026-12-30). Each page costs TGV money, so the
// switch and the caps are held here.
//   GET  → { ok, migrated, settings, usedToday, ready, why, pagePriceUsd, recent, at }
//   POST → { enabled?, pagesPerDay?, maxPagesPerFax? }
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { logHardeningAction } from "@/lib/audit-log";
import { faxReadiness } from "@/lib/frontdesk/fax/service";
import { faxTablesMissing, getFaxSettings, listFaxes, pagesUsedToday, saveFaxSettings } from "@/lib/frontdesk/fax/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITS = { pagesPerDay: { min: 0, max: 5000 }, maxPagesPerFax: { min: 1, max: 350 } } as const;

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const at = new Date().toISOString();
  try {
    const [settings, usedToday, recent] = await Promise.all([getFaxSettings(), pagesUsedToday(), listFaxes(20, true)]);
    if (!settings) return NextResponse.json({ ok: true, migrated: false, at });
    const state = faxReadiness();
    return NextResponse.json({
      ok: true, migrated: true, at, settings, usedToday, ready: state.ready, why: state.why, pagePriceUsd: state.provider?.pagePriceUsd ?? null,
      recent: recent.map((f) => ({ id: f.id, at: f.createdAt, by: f.sentBy, to: f.toE164, pages: f.pages, status: f.status, reason: f.failureReason })),
    });
  } catch (e) {
    if (faxTablesMissing(e)) return NextResponse.json({ ok: true, migrated: false, at });
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e), at }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const change: { enabled?: boolean; pagesPerDay?: number; maxPagesPerFax?: number } = {};
  if (typeof body.enabled === "boolean") change.enabled = body.enabled;
  for (const [key, lim] of Object.entries(LIMITS) as Array<[keyof typeof LIMITS, { min: number; max: number }]>) {
    if (body[key] === undefined) continue;
    const n = Number(body[key]);
    if (!Number.isInteger(n) || n < lim.min || n > lim.max) return NextResponse.json({ error: `${key} must be a whole number from ${lim.min} to ${lim.max}` }, { status: 400 });
    change[key] = n;
  }
  if (!Object.keys(change).length) return NextResponse.json({ error: "nothing to change" }, { status: 400 });
  try {
    const before = await getFaxSettings();
    if (!before) return NextResponse.json({ error: "the fax tables are not in tgv_db yet" }, { status: 409 });
    const settings = await saveFaxSettings(change, `office:${auth.username}`);
    logHardeningAction({
      action: "fax.settings", target: Object.keys(change).join(","), user: auth.username, success: true,
      details: { to: change, from: Object.fromEntries(Object.keys(change).map((k) => [k, (before as Record<string, unknown>)[k]])) },
    });
    return NextResponse.json({ ok: true, settings });
  } catch (e) {
    logHardeningAction({ action: "fax.settings", target: Object.keys(change).join(","), user: auth.username, success: false, details: String(e) });
    return NextResponse.json({ error: faxTablesMissing(e) ? "the fax tables are not in tgv_db yet" : e instanceof Error ? e.message : String(e) }, { status: faxTablesMissing(e) ? 409 : 500 });
  }
}
