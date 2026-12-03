// Owner-scoped storage for the Experience Lab (tables: migration 0041). Every
// query carries the owner, so one owner can never read or change another's
// rows whatever id it is handed.
import "server-only";
import { pgPool } from "@/lib/pg-pool";
import type { LabOwner } from "./owner";

export const COLLECTIONS = {
  briefs: { table: "experience_briefs", parent: null },
  references: { table: "experience_references", parent: "brief_id" },
  recipes: { table: "experience_recipes", parent: "brief_id" },
  evaluations: { table: "experience_evaluations", parent: "recipe_id" },
} as const;

export type CollectionKey = keyof typeof COLLECTIONS;
export const isCollection = (k: string): k is CollectionKey => Object.hasOwn(COLLECTIONS, k);

export type LabItem = {
  id: string;
  title: string;
  parentId: string | null;
  data: Record<string, unknown>;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: unknown): s is string => typeof s === "string" && UUID.test(s);

const MAX_DATA_BYTES = 200_000;

const cols = (c: CollectionKey) => {
  const parent = COLLECTIONS[c].parent;
  return `id, title, ${parent ? `${parent} AS parent_id` : "NULL::uuid AS parent_id"}, data, created_by, updated_by, created_at, updated_at`;
};

type Row = {
  id: string; title: string; parent_id: string | null; data: Record<string, unknown>;
  created_by: string | null; updated_by: string | null; created_at: Date; updated_at: Date;
};

const toItem = (r: Row): LabItem => ({
  id: r.id, title: r.title, parentId: r.parent_id, data: r.data ?? {},
  createdBy: r.created_by, updatedBy: r.updated_by,
  createdAt: r.created_at.toISOString(), updatedAt: r.updated_at.toISOString(),
});

export type ItemInput = { title?: unknown; data?: unknown; parentId?: unknown };

/** Clean a request body, or say what is wrong with it. */
export function cleanInput(body: ItemInput): { title: string; data: Record<string, unknown>; parentId: string | null } | string {
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 200) : "";
  const data = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? (body.data as Record<string, unknown>) : {};
  if (JSON.stringify(data).length > MAX_DATA_BYTES) return "That is too much to save in one item.";
  const parentId = body.parentId == null || body.parentId === "" ? null : body.parentId;
  if (parentId !== null && !isUuid(parentId)) return "Bad parent id.";
  return { title, data, parentId };
}

export async function listItems(o: LabOwner, c: CollectionKey): Promise<LabItem[]> {
  const { rows } = await pgPool.query<Row>(
    `SELECT ${cols(c)} FROM ${COLLECTIONS[c].table}
      WHERE owner_kind = $1 AND owner_id = $2 ORDER BY updated_at DESC LIMIT 500`,
    [o.kind, o.id],
  );
  return rows.map(toItem);
}

export async function getItem(o: LabOwner, c: CollectionKey, id: string): Promise<LabItem | null> {
  const { rows } = await pgPool.query<Row>(
    `SELECT ${cols(c)} FROM ${COLLECTIONS[c].table} WHERE owner_kind = $1 AND owner_id = $2 AND id = $3`,
    [o.kind, o.id, id],
  );
  return rows[0] ? toItem(rows[0]) : null;
}

/** A parent must be the owner's own row in the parent collection. */
async function parentOk(o: LabOwner, c: CollectionKey, parentId: string | null): Promise<boolean> {
  if (!parentId) return true;
  const parentCollection: CollectionKey = c === "evaluations" ? "recipes" : "briefs";
  return (await getItem(o, parentCollection, parentId)) !== null;
}

export async function createItem(
  o: LabOwner, c: CollectionKey, by: string, v: { title: string; data: Record<string, unknown>; parentId: string | null },
): Promise<LabItem | null> {
  const { table, parent } = COLLECTIONS[c];
  if (parent && !(await parentOk(o, c, v.parentId))) return null;
  const { rows } = parent
    ? await pgPool.query<Row>(
        `INSERT INTO ${table} (owner_kind, owner_id, title, data, ${parent}, created_by, updated_by)
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, $6) RETURNING ${cols(c)}`,
        [o.kind, o.id, v.title, JSON.stringify(v.data), v.parentId, by],
      )
    : await pgPool.query<Row>(
        `INSERT INTO ${table} (owner_kind, owner_id, title, data, created_by, updated_by)
         VALUES ($1, $2, $3, $4::jsonb, $5, $5) RETURNING ${cols(c)}`,
        [o.kind, o.id, v.title, JSON.stringify(v.data), by],
      );
  return toItem(rows[0]);
}

export async function updateItem(
  o: LabOwner, c: CollectionKey, id: string, by: string, v: { title: string; data: Record<string, unknown>; parentId: string | null },
): Promise<LabItem | null> {
  const { table, parent } = COLLECTIONS[c];
  if (parent && !(await parentOk(o, c, v.parentId))) return null;
  const { rows } = parent
    ? await pgPool.query<Row>(
        `UPDATE ${table} SET title = $4, data = $5::jsonb, ${parent} = $6, updated_by = $7, updated_at = now()
          WHERE owner_kind = $1 AND owner_id = $2 AND id = $3 RETURNING ${cols(c)}`,
        [o.kind, o.id, id, v.title, JSON.stringify(v.data), v.parentId, by],
      )
    : await pgPool.query<Row>(
        `UPDATE ${table} SET title = $4, data = $5::jsonb, updated_by = $6, updated_at = now()
          WHERE owner_kind = $1 AND owner_id = $2 AND id = $3 RETURNING ${cols(c)}`,
        [o.kind, o.id, id, v.title, JSON.stringify(v.data), by],
      );
  return rows[0] ? toItem(rows[0]) : null;
}

export async function deleteItem(o: LabOwner, c: CollectionKey, id: string): Promise<boolean> {
  const { rowCount } = await pgPool.query(
    `DELETE FROM ${COLLECTIONS[c].table} WHERE owner_kind = $1 AND owner_id = $2 AND id = $3`,
    [o.kind, o.id, id],
  );
  return (rowCount ?? 0) > 0;
}

// ── Uploaded reference pictures ──────────────────────────────────────────

export const ASSET_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
export const ASSET_MAX_BYTES = 2 * 1024 * 1024;

export async function saveAsset(o: LabOwner, by: string, mime: string, bytes: Buffer): Promise<string> {
  const { rows } = await pgPool.query<{ id: string }>(
    `INSERT INTO experience_assets (owner_kind, owner_id, mime, bytes, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [o.kind, o.id, mime, bytes, by],
  );
  return rows[0].id;
}

export async function getAsset(o: LabOwner, id: string): Promise<{ mime: string; bytes: Buffer } | null> {
  const { rows } = await pgPool.query<{ mime: string; bytes: Buffer }>(
    `SELECT mime, bytes FROM experience_assets WHERE owner_kind = $1 AND owner_id = $2 AND id = $3`,
    [o.kind, o.id, id],
  );
  return rows[0] ?? null;
}

export async function deleteAsset(o: LabOwner, id: string): Promise<void> {
  await pgPool.query(`DELETE FROM experience_assets WHERE owner_kind = $1 AND owner_id = $2 AND id = $3`, [o.kind, o.id, id]);
}

// ── Settings + AI usage ──────────────────────────────────────────────────

export type LabSettings = { aiEnabled: boolean; updatedBy: string | null; updatedAt: string | null };

export async function getSettings(o: LabOwner): Promise<LabSettings> {
  const { rows } = await pgPool.query<{ ai_enabled: boolean; updated_by: string | null; updated_at: Date }>(
    `SELECT ai_enabled, updated_by, updated_at FROM experience_settings WHERE owner_kind = $1 AND owner_id = $2`,
    [o.kind, o.id],
  );
  const r = rows[0];
  return r ? { aiEnabled: r.ai_enabled, updatedBy: r.updated_by, updatedAt: r.updated_at.toISOString() } : { aiEnabled: false, updatedBy: null, updatedAt: null };
}

export async function setAiEnabled(o: LabOwner, by: string, on: boolean): Promise<LabSettings> {
  await pgPool.query(
    `INSERT INTO experience_settings (owner_kind, owner_id, ai_enabled, updated_by) VALUES ($1, $2, $3, $4)
     ON CONFLICT (owner_kind, owner_id) DO UPDATE SET ai_enabled = EXCLUDED.ai_enabled, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [o.kind, o.id, on, by],
  );
  return getSettings(o);
}

export async function logAiUsage(
  o: LabOwner,
  u: { actor: string; action: string; provider: string; model: string; inputTokens: number; outputTokens: number; ok: boolean },
): Promise<void> {
  try {
    await pgPool.query(
      `INSERT INTO experience_ai_usage (owner_kind, owner_id, actor, action, provider, model, input_tokens, output_tokens, ok)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [o.kind, o.id, u.actor, u.action, u.provider, u.model, u.inputTokens, u.outputTokens, u.ok],
    );
  } catch {
    // The log must never fail the call it records.
  }
}

export async function aiUsageSummary(o: LabOwner): Promise<{ calls: number; inputTokens: number; outputTokens: number }> {
  const { rows } = await pgPool.query<{ calls: string; i: string; o: string }>(
    `SELECT count(*) AS calls, coalesce(sum(input_tokens), 0) AS i, coalesce(sum(output_tokens), 0) AS o
       FROM experience_ai_usage WHERE owner_kind = $1 AND owner_id = $2 AND created_at >= now() - interval '30 days'`,
    [o.kind, o.id],
  );
  return { calls: Number(rows[0].calls), inputTokens: Number(rows[0].i), outputTokens: Number(rows[0].o) };
}
