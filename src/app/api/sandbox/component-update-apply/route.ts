// /api/sandbox/component-update-apply — Phase 4.4 (preview) + 4.5 (apply) of office-sandbox-catalog-mirror.
//
// Rebase a site's overlay onto a NEW component version ("update available → apply"). Runs the
// 3-way merge ENTIRELY SERVER-SIDE from DB data (no catalog needed — 4.2 stores default VALUES per
// version in component_versions): base = vFrom snapshot, incoming = vTo snapshot, theirs = the
// site's overlay. See @tgv/module-page-editor editor/defaults/reconcile.ts for the outcomes.
//
// The overlay's scope key is the SUBDOMAIN since D2 (2026-08-20) retired content_overrides
// .tenant_id; requireKnownSite() stands in for the FK that column carried.
//
//   POST { mode:'preview', catalogId, site, lang?, fromVersion, toVersion }
//        → { outcome, classification, reconciled, preservedFields, flaggedFields, blastRadius }
//   POST { mode:'apply',   ... }
//        → writes the reconciled overlay (published+draft @ toVersion) + audits to data/reconcile/*.jsonl
//
// NOTE — the overlay-based cascade makes a page_models REWRITE unnecessary: sections that render
// from the default automatically pick up the reconciled overlay; sections with explicit props are
// independent of it. So `blastRadius` is INFORMATIONAL (which pages render this block) — apply only
// writes the overlay. (Component-global, not tenant-scoped: page_models.user_id↔members isn't linked.)

import { type NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { requireAdmin } from "@/lib/api-admin";
import { pgPool } from "@/lib/pg-pool";
import { loadSnapshot, type QueryFn } from "@tgv/module-page-editor/editor/component-library/versionStore";
import { readTenantOverlay, writeTenantOverlayModes } from "@tgv/module-page-editor/editor/defaults/overlayStore";
import { reconcile } from "@tgv/module-page-editor/editor/defaults/reconcile";

export const runtime = "nodejs";

const poolQuery: QueryFn = (text, params) => pgPool.query(text, params as unknown[]);
const SITE_RE = /^[a-z0-9][a-z0-9-]{0,62}$/i;
const ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/i;
const LANG_RE = /^[a-z]{2}(-[a-z]{2})?$/i;

async function withClient<T>(fn: (q: QueryFn) => Promise<T>): Promise<T> {
  const client = await pgPool.connect();
  try {
    return await fn((text, params) => client.query(text, params as unknown[]));
  } finally {
    client.release();
  }
}

/** The FK that `tenant_id` carried, restated in code: refuse a subdomain no villager site has. */
async function requireKnownSite(site: string): Promise<NextResponse | null> {
  const r = await poolQuery(`SELECT 1 FROM villager_sites WHERE subdomain = $1 LIMIT 1`, [site]);
  return (r.rowCount ?? 0)
    ? null
    : NextResponse.json({ error: "invalid site (no such villager site)" }, { status: 400 });
}

/** Pages that render this block (informational blast radius). Component-global. */
async function blastRadius(catalogId: string) {
  try {
    const r = await poolQuery(
      `SELECT id, slug, lang, site, mode, COALESCE(title,'') AS title,
              (SELECT count(*) FROM jsonb_array_elements(model_json->'sections') s
                 WHERE s->>'type' = $1)::int AS section_hits
         FROM page_models
        WHERE deleted_at IS NULL
          AND jsonb_typeof(model_json->'sections') = 'array'
          AND model_json->'sections' @> $2::jsonb
        ORDER BY site, slug
        LIMIT 200`,
      [catalogId, JSON.stringify([{ type: catalogId }])],
    );
    return r.rows.map((row) => ({
      slug: String(row.slug),
      lang: String(row.lang),
      site: String(row.site),
      mode: String(row.mode),
      title: String(row.title),
      sectionHits: Number(row.section_hits),
    }));
  } catch {
    return []; // blast radius is informational — never fail the reconcile on it
  }
}

async function audit(record: Record<string, unknown>) {
  try {
    const dir = path.join(process.cwd(), "data", "reconcile");
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, "reconcile.jsonl"), JSON.stringify(record) + "\n", "utf8");
  } catch {
    /* audit is best-effort — never fail the apply on a log write */
  }
}

export async function POST(req: NextRequest) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;
  const actor = (gate as { username?: string } | null)?.username ?? "admin";

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const mode = b?.mode === "apply" ? "apply" : "preview";
  const catalogId = String(b?.catalogId ?? "");
  const site = String(b?.site ?? "");
  const lang = String(b?.lang ?? "en");
  const fromVersion = Number(b?.fromVersion);
  const toVersion = Number(b?.toVersion);

  if (!ID_RE.test(catalogId)) return NextResponse.json({ error: "bad catalogId" }, { status: 400 });
  if (!SITE_RE.test(site)) return NextResponse.json({ error: "bad site" }, { status: 400 });
  if (!LANG_RE.test(lang)) return NextResponse.json({ error: "bad lang" }, { status: 400 });
  if (!Number.isInteger(toVersion) || toVersion < 1) return NextResponse.json({ error: "bad toVersion" }, { status: 400 });
  const unknownSite = await requireKnownSite(site);
  if (unknownSite) return unknownSite;
  // fromVersion is advisory: a stale overlay can carry version 0 (pre-versioning / older than any
  // tracked snapshot). Don't 400 on a low value — effectiveFrom below falls back to the overlay's
  // own version and reconcile() degrades safely when the base snapshot is missing. Only reject a
  // negative or non-integer value.
  if (b?.fromVersion != null && (!Number.isInteger(fromVersion) || fromVersion < 0))
    return NextResponse.json({ error: "bad fromVersion" }, { status: 400 });

  // Incoming (new) version must have a snapshot — run "Sync versions" first if not.
  const incoming = await loadSnapshot(poolQuery, catalogId, toVersion);
  if (!incoming) {
    return NextResponse.json(
      { error: `no component_versions snapshot for ${catalogId}@${toVersion} — Sync versions first` },
      { status: 400 },
    );
  }

  // The site's current overlay (what we're rebasing). None → nothing to reconcile; it rides the cascade.
  const overlay = await readTenantOverlay(poolQuery, { catalogId, site, lang, mode: "published" });
  if (!overlay) {
    return NextResponse.json({
      outcome: "NO_OVERLAY",
      message: "This site has no overlay for this block — the new version's default applies automatically.",
      blastRadius: await blastRadius(catalogId),
      fromVersion: fromVersion || null,
      toVersion,
    });
  }

  const effectiveFrom = Number.isInteger(fromVersion) && fromVersion >= 1 ? fromVersion : overlay.version;

  // Nothing to reconcile onto a same/older version — short-circuit (the modal only opens when an
  // update is actually available, so this guards stray/direct calls).
  if (toVersion <= effectiveFrom) {
    return NextResponse.json({
      outcome: "NO_OP",
      message: `Overlay is already at v${effectiveFrom}; nothing to reconcile onto v${toVersion}.`,
      fromVersion: effectiveFrom,
      toVersion,
      blastRadius: await blastRadius(catalogId),
    });
  }

  const base = await loadSnapshot(poolQuery, catalogId, effectiveFrom); // may be null → reconcile treats all as customised

  const result = reconcile({
    baseDefaults: (base?.defaultProps as Record<string, unknown> | undefined) ?? null,
    newDefaults: incoming.defaultProps as Record<string, unknown>,
    baseShape: base?.propShape,
    newShape: incoming.propShape,
    overlay: overlay.data,
    breaking: incoming.breaking,
  });

  const radius = await blastRadius(catalogId);

  if (mode === "preview") {
    return NextResponse.json({
      mode: "preview",
      catalogId,
      site,
      lang,
      fromVersion: effectiveFrom,
      toVersion,
      baseSnapshotMissing: !base,
      ...result,
      blastRadius: radius,
    });
  }

  // APPLY — persist the reconciled overlay at toVersion (published + draft) in ONE transaction,
  // then audit.
  try {
    await withClient((q) =>
      writeTenantOverlayModes(
        q,
        { catalogId, site, lang, version: toVersion, data: result.reconciled },
        ["published", "draft"],
      ),
    );
  } catch {
    return NextResponse.json({ error: "failed to persist reconciled overlay" }, { status: 500 });
  }
  await audit({
    ts: new Date().toISOString(),
    actor,
    catalogId,
    site,
    lang,
    fromVersion: effectiveFrom,
    toVersion,
    outcome: result.outcome,
    classification: result.classification,
    preservedFields: result.preservedFields,
    flaggedFields: result.flaggedFields,
    baseSnapshotMissing: !base,
  });

  return NextResponse.json({
    mode: "apply",
    applied: true,
    catalogId,
    site,
    lang,
    fromVersion: effectiveFrom,
    toVersion,
    outcome: result.outcome,
    classification: result.classification,
    preservedFields: result.preservedFields,
    flaggedFields: result.flaggedFields,
    blastRadius: radius,
  });
}
