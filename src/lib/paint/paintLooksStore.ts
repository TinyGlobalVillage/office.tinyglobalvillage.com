// Paint & Looks (t338 P6) — the server side of Office's Paint / Looks tile.
//
// Read-only per-tenant view (the two paint scopes, never conflated):
//   • INSTANCE paint — props-scoped `paint` blobs inside page_models.model_json (per page, per mode)
//   • DEFAULT paint  — `paint` inside a tenant's block-default:<catalogId> content_overrides overlay
//   • the tenant's own saved Looks (content_overrides paint-preset:<id>, site set)
// Governance writes (staff-gated + audited by the routes):
//   • platform Looks CRUD (content_overrides paint-preset:<id>, site NULL) — super-admin
//   • the paint schema migration sync (forward-migrate every stored blob to PAINT_SCHEMA_VERSION)
// The audit feed reads admin_audit_log rows this tile (and the component-version sync) write.
//
// Office staff are TGV staff, so the tenant list is the whole fleet (there is no operator→tenant binding table).
import "server-only";
import { pgPool } from "@/lib/pg-pool";
import { PAINT_SCHEMA_VERSION } from "@tgv/module-page-editor/editor/paint/styleSchema";
import { migratePaint, paintNeedsMigration } from "@tgv/module-page-editor/editor/paint/migrate";
import { listPresets, type QueryFn } from "@tgv/module-page-editor/editor/paint/presetStore";
import type { PaintPreset } from "@tgv/module-page-editor/editor/paint/presets";

export const query: QueryFn = (text, params) => pgPool.query(text, params) as ReturnType<QueryFn>;

export type PaintSite = { site: string; name: string | null; pages: number; painted: number; looks: number };

export type PaintedItem = {
  scope: "instance" | "default";
  /** instance: the page slug; default: the catalog id of the overlay */
  where: string;
  lang: string;
  mode: string;
  draftOwner: string | null;
  sectionId: string | null;
  sectionType: string | null;
  path: string;
  schemaVersion: number | null;
  needsMigration: boolean;
  paint: Record<string, unknown>;
};

const PAINT_LIKE = `%"paint":%`;

/** Every site that has pages, with counts: pages, pages carrying paint, saved Looks. */
export async function listPaintSites(): Promise<PaintSite[]> {
  const { rows } = await pgPool.query<{ site: string; name: string | null; pages: string; painted: string; looks: string }>(
    `WITH p AS (
       SELECT site, count(*) AS pages, count(*) FILTER (WHERE model_json::text LIKE $1) AS painted
         FROM page_models WHERE deleted_at IS NULL GROUP BY site),
     l AS (
       SELECT site, count(*) AS looks FROM content_overrides
        WHERE key LIKE 'paint-preset:%' AND site IS NOT NULL GROUP BY site)
     SELECT p.site, vs.client_name AS name, p.pages, p.painted, coalesce(l.looks, 0) AS looks
       FROM p
       LEFT JOIN l ON l.site = p.site
       LEFT JOIN LATERAL (SELECT client_name FROM villager_sites WHERE subdomain = p.site LIMIT 1) vs ON true
      ORDER BY p.painted DESC, p.site`,
    [PAINT_LIKE],
  );
  return rows.map((r) => ({ site: r.site, name: r.name, pages: Number(r.pages), painted: Number(r.painted), looks: Number(r.looks) }));
}

function versionOf(blob: Record<string, unknown>): number | null {
  return typeof blob.schemaVersion === "number" ? blob.schemaVersion : null;
}

// Paint lives in three places in a page model: a block's props (`config.props.paint`, items[].paint), a Canvas
// Mode item (`canvas.items[].paint`) and a layer node (`layers…paint`). The package walks each with its own
// sanitizer; this tile only needs to FIND and MIGRATE them, so one walker takes every `paint` key whose value is
// shaped like a StyleSchema, wherever it sits.
const SCHEMA_KEYS = ["schemaVersion", "fill", "radius", "border", "elevation", "text", "backdrop", "states"];
function isStyleSchema(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v) && SCHEMA_KEYS.some((k) => k in (v as object));
}

type Found = { path: string; section: { id: string | null; type: string | null }; paint: Record<string, unknown> };

/** Collect every StyleSchema-shaped paint blob under `node`, labelled by the nearest id'd node above it. */
function collect(node: unknown, path: string, section: Found["section"], out: Found[]): void {
  if (Array.isArray(node)) {
    node.forEach((c, i) => collect(c, `${path}[${i}]`, section, out));
    return;
  }
  if (!node || typeof node !== "object") return;
  const o = node as Record<string, unknown>;
  const here =
    typeof o.id === "string" && (typeof o.type === "string" || typeof o.catalogId === "string")
      ? { id: o.id, type: String(o.type ?? o.catalogId) }
      : section;
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (k === "paint" && isStyleSchema(v)) out.push({ path: path ? `${path}.paint` : "paint", section: here, paint: v });
    else collect(v, path ? `${path}.${k}` : k, here, out);
  }
}

/** A copy of `node` with every StyleSchema-shaped paint blob migrated to the current version. */
function migrateAll(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(migrateAll);
  if (!node || typeof node !== "object") return node;
  const o = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(o)) {
    const v = o[k];
    out[k] = k === "paint" && isStyleSchema(v) ? (paintNeedsMigration(v) ? migratePaint(v) : v) : migrateAll(v);
  }
  return out;
}

/** A tenant's paint, both scopes, plus its saved Looks. Capped so a huge tenant can't flood the tile. */
export async function readTenantPaint(site: string): Promise<{ items: PaintedItem[]; looks: PaintPreset[]; truncated: boolean }> {
  const CAP = 400;
  const items: PaintedItem[] = [];
  const pages = await pgPool.query<{ slug: string; lang: string; mode: string; user_id: string | null; model_json: unknown }>(
    `SELECT slug, lang, mode, user_id, model_json FROM page_models
      WHERE site = $1 AND deleted_at IS NULL AND model_json::text LIKE $2
      ORDER BY slug, mode, lang`,
    [site, PAINT_LIKE],
  );
  for (const p of pages.rows) {
    const found: Found[] = [];
    collect(p.model_json, "", { id: null, type: null }, found);
    for (const f of found) {
      items.push({
        scope: "instance", where: p.slug, lang: p.lang, mode: p.mode, draftOwner: p.user_id,
        sectionId: f.section.id, sectionType: f.section.type, path: f.path,
        schemaVersion: versionOf(f.paint), needsMigration: paintNeedsMigration(f.paint), paint: f.paint,
      });
    }
  }
  const defs = await pgPool.query<{ key: string; lang: string; mode: string; data: unknown }>(
    `SELECT key, lang, mode, data FROM content_overrides
      WHERE site = $1 AND key LIKE 'block-default:%' AND data::text LIKE $2 ORDER BY key`,
    [site, PAINT_LIKE],
  );
  for (const d of defs.rows) {
    const found: Found[] = [];
    collect(d.data, "", { id: null, type: d.key.slice("block-default:".length) }, found);
    for (const f of found) {
      items.push({
        scope: "default", where: d.key.slice("block-default:".length), lang: d.lang, mode: d.mode, draftOwner: null,
        sectionId: null, sectionType: f.section.type, path: f.path,
        schemaVersion: versionOf(f.paint), needsMigration: paintNeedsMigration(f.paint), paint: f.paint,
      });
    }
  }
  const looks = (await listPresets(query, { site })).filter((p) => p.scope === "tenant");
  return { items: items.slice(0, CAP), looks, truncated: items.length > CAP };
}

/** Platform Looks (site NULL). Built-ins are code, not rows — the client concatenates BUILTIN_PRESETS. */
export async function readPlatformLooks(): Promise<PaintPreset[]> {
  return listPresets(query, { site: null });
}

// ── Schema migration sync ──────────────────────────────────────────────────────

export type SyncStatus = {
  currentVersion: number;
  instance: { rows: number; stale: number };
  defaults: { rows: number; stale: number };
  looks: { rows: number; stale: number };
};

function countStale(node: unknown): number {
  const found: Found[] = [];
  collect(node, "", { id: null, type: null }, found);
  return found.filter((f) => paintNeedsMigration(f.paint)).length;
}

async function paintedPages() {
  return pgPool.query<{ id: string; model_json: unknown }>(
    `SELECT id, model_json FROM page_models WHERE deleted_at IS NULL AND model_json::text LIKE $1`,
    [PAINT_LIKE],
  );
}
async function paintedDefaults() {
  return pgPool.query<{ id: string; data: unknown }>(
    `SELECT id, data FROM content_overrides WHERE key LIKE 'block-default:%' AND data::text LIKE $1`,
    [PAINT_LIKE],
  );
}
async function storedLooks() {
  return pgPool.query<{ id: string; data: { name?: unknown; schema?: unknown } | null }>(
    `SELECT id, data FROM content_overrides WHERE key LIKE 'paint-preset:%'`,
  );
}

/** How many stored blobs predate PAINT_SCHEMA_VERSION, per scope (rows = rows carrying paint). */
export async function readSyncStatus(): Promise<SyncStatus> {
  const [pages, defs, looks] = await Promise.all([paintedPages(), paintedDefaults(), storedLooks()]);
  let iStale = 0;
  for (const r of pages.rows) iStale += countStale(r.model_json);
  let dStale = 0;
  for (const r of defs.rows) dStale += countStale(r.data);
  const lStale = looks.rows.filter((r) => paintNeedsMigration(r.data?.schema)).length;
  return {
    currentVersion: PAINT_SCHEMA_VERSION,
    instance: { rows: pages.rowCount ?? pages.rows.length, stale: iStale },
    defaults: { rows: defs.rowCount ?? defs.rows.length, stale: dStale },
    looks: { rows: looks.rowCount ?? looks.rows.length, stale: lStale },
  };
}

/** Forward-migrate every stale blob (instance, default, Looks). Only rows that hold a stale blob are written,
 *  so an up-to-date fleet is a no-op (page_models writes fire the release-capture trigger — don't churn it). */
export async function runPaintMigration(): Promise<{ pages: number; defaults: number; looks: number }> {
  const [pages, defs, looks] = await Promise.all([paintedPages(), paintedDefaults(), storedLooks()]);
  let p = 0, d = 0, l = 0;
  for (const r of pages.rows) {
    if (!countStale(r.model_json)) continue;
    await pgPool.query(`UPDATE page_models SET model_json = $1::jsonb, updated_at = now() WHERE id = $2`, [
      JSON.stringify(migrateAll(r.model_json)), r.id,
    ]);
    p++;
  }
  for (const r of defs.rows) {
    if (!countStale(r.data)) continue;
    const next = migrateAll(r.data);
    await pgPool.query(`UPDATE content_overrides SET data = $1::jsonb, updated_at = now() WHERE id = $2`, [JSON.stringify(next), r.id]);
    d++;
  }
  for (const r of looks.rows) {
    if (!r.data || !paintNeedsMigration(r.data.schema)) continue;
    const next = { ...r.data, schema: migratePaint(r.data.schema) };
    await pgPool.query(
      `UPDATE content_overrides SET data = $1::jsonb, version = $2, updated_at = now() WHERE id = $3`,
      [JSON.stringify(next), PAINT_SCHEMA_VERSION, r.id],
    );
    l++;
  }
  return { pages: p, defaults: d, looks: l };
}

// ── Audit feed ─────────────────────────────────────────────────────────────────

export type PaintAuditRow = {
  id: string;
  at: string;
  action: string;
  target: string | null;
  actor: string | null;
  note: string | null;
  after: unknown;
};

/** The Paint / Looks governance trail: Look CRUD, paint migrations and component-version syncs. */
export async function readPaintAudit(limit = 100): Promise<PaintAuditRow[]> {
  const { rows } = await pgPool.query<{
    id: string; created_at: Date; action: string; target_id: string | null; note: string | null; after: unknown;
    name: string | null; email: string | null;
  }>(
    `SELECT a.id, a.created_at, a.action, a.target_id, a.note, a.after, m.name, m.email
       FROM admin_audit_log a LEFT JOIN members m ON m.id = a.actor_user_id
      WHERE a.action LIKE 'paint.%' OR a.action LIKE 'component-versions.%'
      ORDER BY a.created_at DESC LIMIT $1`,
    [Math.max(1, Math.min(500, limit))],
  );
  return rows.map((r) => ({
    id: r.id, at: r.created_at.toISOString(), action: r.action, target: r.target_id,
    actor: r.name || r.email, note: r.note, after: r.after,
  }));
}
