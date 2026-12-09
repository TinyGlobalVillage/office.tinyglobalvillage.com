// /api/admin/dashboard-copy — the words on every tenant's dashboard modals, authored here.
//
// Gio 2026-09-05: "i want an interface to be able to edit the text on any modal of the dashboard",
// "platform wide", "yes one office editable canon". Office WRITES; tgv.com reads the same tables
// server-side (src/lib/dashboard/copyCanon.ts) and hands them to DashboardCopyProvider — the same
// cross-app shape as dashboard_runtime_settings and dashboard_layout_canon.
//
//   GET  ?lang=xx   → { languages[], fields: { modalKey: { fieldKey: { value, source } } } }
//   PUT  { lang, modalKey, fieldKey, value }
//                   → upsert one field as source 'human'; an EMPTY value DELETES the row, which
//                     is how "revert to the shipped English" is spelled. Audited.
//   POST { lang, label }
//                   → add a language and auto-seed it (see below). Audited.
//
// WHAT IS VALIDATED, AND WHY IT IS THE REGISTRY. `modalKey`/`fieldKey` are checked against
// DASHBOARD_COPY_REGISTRY rather than a hand-kept allowlist, because the registry is already the
// list of what a dashboard will actually read — an accepted key that no modal reads would be a
// row an operator can type into and never see, which is worse than a 400.
//
// Raw SQL via db.execute(): these tables aren't in the drizzle schema (same reasoning as
// dashboard-settings). Audit rows go through schema.adminAuditLog.
import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-admin";
import { resolveAdminActorId } from "@/lib/admin-actor";
import { normLang, knownField } from "@/lib/dashboard/dashboard.helpers";
import {
  getDashboardCopy,
  setDashboardCopyField,
  seedDashboardCopyLanguage,
} from "@/lib/dashboard/copy.service";

export const runtime = "nodejs";
// The seed translates the whole registry in one call. Well inside the default, but stated so a
// growing registry fails loudly at the edge rather than silently truncating.
export const maxDuration = 120;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// GET
// ─────────────────────────────────────────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const lang = normLang(req.nextUrl.searchParams.get("lang")) || "en";

  const { languages, fields } = await getDashboardCopy(lang);

  return NextResponse.json({ ok: true, lang, languages, fields });
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// PUT — one field
// ─────────────────────────────────────────────────────────────────────────────────────────────
export async function PUT(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json(
      { ok: false, error: "Admin actor not registered in users table" },
      { status: 403 },
    );
  }

  let body: { lang?: string; modalKey?: string; fieldKey?: string; value?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const lang = normLang(body.lang);
  const modalKey = String(body.modalKey ?? "").trim();
  const fieldKey = String(body.fieldKey ?? "").trim();
  const value = typeof body.value === "string" ? body.value : "";

  if (!lang) return NextResponse.json({ ok: false, error: "Bad lang" }, { status: 400 });
  if (!knownField(modalKey, fieldKey)) {
    return NextResponse.json(
      { ok: false, error: `Unknown copy field ${modalKey}.${fieldKey}` },
      { status: 400 },
    );
  }
  if (value.length > 4000) {
    return NextResponse.json({ ok: false, error: "Value too long (4000 max)" }, { status: 400 });
  }

  const result = await setDashboardCopyField(lang, modalKey, fieldKey, value, actorUserId, gate.username);

  return NextResponse.json(result);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// POST — add a language, and auto-seed it with Claude
// ─────────────────────────────────────────────────────────────────────────────────────────────
//
// Gio 2026-09-05: "when a language is first selected in the dropdown menu, it auto-fires an engine
// we're going to create that translates it using claude ai to auto-seed every field that was in
// english in the now selected language, and then that way, if anything doesn't sound correct in
// that language, we can have a native speaker tweak it."
//
// So a machine seed is a STARTING POINT, never an authority. Two consequences are built in:
//   • every seeded row is written `source = 'machine'`, and
//   • a re-seed skips rows already marked 'human' — a native speaker's correction survives the
//     next time somebody presses the button, which is the whole reason the column exists.
export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actorUserId = await resolveAdminActorId(gate.username);
  if (!actorUserId) {
    return NextResponse.json(
      { ok: false, error: "Admin actor not registered in users table" },
      { status: 403 },
    );
  }

  let body: { lang?: string; label?: string; reseed?: boolean };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const lang = normLang(body.lang);
  const label = String(body.label ?? "").trim().slice(0, 60);
  if (!lang) return NextResponse.json({ ok: false, error: "Bad lang" }, { status: 400 });
  if (lang === "en") {
    return NextResponse.json(
      { ok: false, error: "English is the source canon — it is not translated." },
      { status: 400 },
    );
  }
  if (!label) return NextResponse.json({ ok: false, error: "Missing label" }, { status: 400 });

  const result = await seedDashboardCopyLanguage(lang, label, actorUserId, gate.username);
  switch (result.kind) {
    case "no_key":
      return NextResponse.json(
        { ok: false, error: "ANTHROPIC_API_KEY not configured — language added, seed skipped" },
        { status: 500 },
      );
    case "nothing_left":
      return NextResponse.json({ ok: true, lang, seeded: 0, note: "Nothing left to translate" });
    case "failed":
      return NextResponse.json(
        { ok: false, error: `Translation failed: ${result.message}` },
        { status: 502 },
      );
    case "seeded":
      return NextResponse.json({ ok: true, lang, label, seeded: result.seeded });
  }
}
