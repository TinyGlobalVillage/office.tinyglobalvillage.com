// All fax SQL (tables: tgv.com migration 0564_fax.sql, shared tgv_db). Office's faxes are the
// platform's own: site_id NULL. A site's own line would pass its site id through the same statements.
import "server-only";
import { pgPool } from "@/lib/pg-pool";
import type { FaxEvent, FaxStatus } from "./provider";

/** The day the cap counts over. */
const DAY_TZ = process.env.FAX_DAY_TZ?.trim() || "America/Los_Angeles";

export type FaxSettings = { enabled: boolean; pagesPerDay: number; maxPagesPerFax: number; updatedAt: string | null; updatedBy: string | null };
export type FaxRow = {
  id: string; sentBy: string; provider: string; providerFaxId: string | null; fromE164: string; toE164: string; toName: string | null;
  filename: string; storageKey: string | null; pages: number; hasCover: boolean; status: FaxStatus; failureReason: string | null;
  pagesSent: number | null; durationSecs: number | null; createdAt: string; finishedAt: string | null;
};

const COLS = `id, sent_by, provider, provider_fax_id, from_e164, to_e164, to_name, filename, storage_key, pages, has_cover, status,
  failure_reason, pages_sent, duration_secs, created_at, finished_at`;
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v == null ? null : String(v));
const num = (v: unknown) => (v == null ? null : Number(v));
function row(r: Record<string, unknown>): FaxRow {
  return {
    id: String(r.id), sentBy: String(r.sent_by), provider: String(r.provider), providerFaxId: r.provider_fax_id == null ? null : String(r.provider_fax_id),
    fromE164: String(r.from_e164), toE164: String(r.to_e164), toName: r.to_name == null ? null : String(r.to_name), filename: String(r.filename),
    storageKey: r.storage_key == null ? null : String(r.storage_key), pages: Number(r.pages), hasCover: Boolean(r.has_cover),
    status: r.status as FaxStatus, failureReason: r.failure_reason == null ? null : String(r.failure_reason),
    pagesSent: num(r.pages_sent), durationSecs: num(r.duration_secs), createdAt: iso(r.created_at) ?? "", finishedAt: iso(r.finished_at),
  };
}

export const faxTablesMissing = (e: unknown) => ["42P01", "42703"].includes((e as { code?: string }).code ?? "");

export async function getFaxSettings(): Promise<FaxSettings | null> {
  const r = await pgPool.query(`SELECT enabled, pages_per_day, max_pages_per_fax, updated_at, updated_by FROM public.fax_settings WHERE id`);
  const s = r.rows[0];
  return s ? { enabled: s.enabled, pagesPerDay: s.pages_per_day, maxPagesPerFax: s.max_pages_per_fax, updatedAt: iso(s.updated_at), updatedBy: s.updated_by } : null;
}

export async function saveFaxSettings(change: Partial<Pick<FaxSettings, "enabled" | "pagesPerDay" | "maxPagesPerFax">>, by: string): Promise<FaxSettings | null> {
  await pgPool.query(
    `UPDATE public.fax_settings SET enabled = coalesce($1, enabled), pages_per_day = coalesce($2, pages_per_day),
            max_pages_per_fax = coalesce($3, max_pages_per_fax), updated_at = now(), updated_by = $4 WHERE id`,
    [change.enabled ?? null, change.pagesPerDay ?? null, change.maxPagesPerFax ?? null, by],
  );
  return getFaxSettings();
}

// Pages that count against today: every fax made today except one that failed before a page went out.
// A fax whose outcome we never learned still counts (it may have gone out), and the carrier's own page
// count wins when it is higher than ours.
const USED_SQL = `SELECT coalesce(sum(greatest(pages, coalesce(pages_sent, 0))), 0)::int AS used FROM public.fax_messages
  WHERE site_id IS NULL AND created_at >= (date_trunc('day', now() AT TIME ZONE $1) AT TIME ZONE $1)
    AND NOT (status = 'failed' AND coalesce(pages_sent, 0) = 0 AND failure_reason IS DISTINCT FROM 'outcome_unknown')`;

export async function pagesUsedToday(): Promise<number> {
  return Number((await pgPool.query(USED_SQL, [DAY_TZ])).rows[0]?.used ?? 0);
}

export type Reserve =
  | { ok: true; fax: FaxRow }
  | { ok: false; why: "off" | "too_long" | "cap"; settings: FaxSettings; used: number };

/** Check the switch and the caps and write the fax row in one step, so two senders cannot both take the last pages. */
export async function reserveFax(input: {
  sentBy: string; provider: string; fromE164: string; toE164: string; toName: string | null; filename: string; pages: number; hasCover: boolean;
}): Promise<Reserve> {
  const c = await pgPool.connect();
  try {
    await c.query("BEGIN");
    await c.query(`SELECT pg_advisory_xact_lock(hashtext('fax_messages:cap'))`);
    const s = (await c.query(`SELECT enabled, pages_per_day, max_pages_per_fax, updated_at, updated_by FROM public.fax_settings WHERE id`)).rows[0];
    const settings: FaxSettings = { enabled: !!s?.enabled, pagesPerDay: s?.pages_per_day ?? 0, maxPagesPerFax: s?.max_pages_per_fax ?? 0, updatedAt: iso(s?.updated_at), updatedBy: s?.updated_by ?? null };
    const used = Number((await c.query(USED_SQL, [DAY_TZ])).rows[0]?.used ?? 0);
    const why = !settings.enabled ? "off" : input.pages > settings.maxPagesPerFax ? "too_long" : used + input.pages > settings.pagesPerDay ? "cap" : null;
    if (why) { await c.query("ROLLBACK"); return { ok: false, why, settings, used }; }
    const ins = await c.query(
      `INSERT INTO public.fax_messages (sent_by, provider, from_e164, to_e164, to_name, filename, pages, has_cover)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${COLS}`,
      [input.sentBy, input.provider, input.fromE164, input.toE164, input.toName, input.filename, input.pages, input.hasCover],
    );
    await c.query("COMMIT");
    return { ok: true, fax: row(ins.rows[0]) };
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export async function setFaxStored(id: string, storageKey: string | null): Promise<void> {
  await pgPool.query(`UPDATE public.fax_messages SET storage_key = $2, updated_at = now() WHERE id = $1`, [id, storageKey]);
}
export async function setFaxAccepted(id: string, providerFaxId: string): Promise<void> {
  await pgPool.query(`UPDATE public.fax_messages SET provider_fax_id = $2, updated_at = now() WHERE id = $1`, [id, providerFaxId]);
}
export async function failFax(id: string, reason: string): Promise<void> {
  await pgPool.query(
    `UPDATE public.fax_messages SET status = 'failed', failure_reason = $2, finished_at = now(), updated_at = now()
      WHERE id = $1 AND status IN ('queued', 'sending')`, [id, reason.slice(0, 120)]);
}

/** Apply a carrier report. A finished fax never changes again, and "sending" never goes back to "queued"
 *  (reports arrive out of order and more than once). Returns the row when this report changed it. */
export async function applyFaxEvent(provider: string, ev: FaxEvent): Promise<FaxRow | null> {
  const final = ev.status === "delivered" || ev.status === "failed";
  const r = await pgPool.query(
    `UPDATE public.fax_messages SET status = $3, failure_reason = $4, pages_sent = coalesce($5, pages_sent),
            duration_secs = coalesce($6, duration_secs), finished_at = CASE WHEN $7 THEN now() ELSE finished_at END, updated_at = now()
      WHERE provider = $1 AND provider_fax_id = $2 AND status IN ('queued', 'sending') AND NOT (status = 'sending' AND $3 = 'queued')
        AND (status <> $3 OR $7)
      RETURNING ${COLS}`,
    [provider, ev.providerFaxId, ev.status, ev.failureReason, ev.pagesSent, ev.durationSecs, final],
  );
  return r.rows[0] ? row(r.rows[0]) : null;
}

export async function getFax(id: string): Promise<FaxRow | null> {
  const r = await pgPool.query(`SELECT ${COLS} FROM public.fax_messages WHERE id = $1::uuid AND site_id IS NULL`, [id]);
  return r.rows[0] ? row(r.rows[0]) : null;
}

/** The latest faxes. Archived ones are left out unless asked for (the limits screen shows everything). */
export async function listFaxes(limit = 50, withArchived = false): Promise<FaxRow[]> {
  const r = await pgPool.query(
    `SELECT ${COLS} FROM public.fax_messages WHERE site_id IS NULL AND ($2 OR archived_at IS NULL) ORDER BY created_at DESC LIMIT $1`, [limit, withArchived]);
  return r.rows.map(row);
}

/** Clear finished faxes from the Sent list: one, or (id null) all of them. The rows stay, for the day's count
 *  and the record. Returns the ones archived now, so their kept copies can be deleted. */
export async function archiveFaxes(id: string | null): Promise<FaxRow[]> {
  const r = await pgPool.query(
    `UPDATE public.fax_messages SET archived_at = now()
      WHERE site_id IS NULL AND archived_at IS NULL AND status IN ('delivered', 'failed') AND ($1::uuid IS NULL OR id = $1::uuid)
      RETURNING ${COLS}`, [id]);
  return r.rows.map(row);
}

/** Unfinished faxes the carrier has gone quiet about: no report (and no check by us) for a while.
 *  Taking them marks them checked, so the next call moves on to others instead of the same few. */
export async function takeQuietFaxes(olderThanSecs: number, limit = 5): Promise<FaxRow[]> {
  const r = await pgPool.query(
    `UPDATE public.fax_messages SET updated_at = now()
      WHERE id IN (SELECT id FROM public.fax_messages
                    WHERE status IN ('queued', 'sending') AND updated_at < now() - make_interval(secs => $1)
                    ORDER BY updated_at ASC LIMIT $2 FOR UPDATE SKIP LOCKED)
      RETURNING ${COLS}`, [olderThanSecs, limit]);
  return r.rows.map(row);
}

/** Finished faxes whose private copy is due to go: a delivered one whose delete failed, and a failed one
 *  once the time it is kept for Resend is over. */
export async function finishedWithCopy(deliveredOlderThanSecs: number, failedOlderThanSecs: number, limit = 10): Promise<FaxRow[]> {
  const r = await pgPool.query(
    `SELECT ${COLS} FROM public.fax_messages
      WHERE storage_key IS NOT NULL
        AND ((status = 'delivered' AND finished_at < now() - make_interval(secs => $1))
          OR (status = 'failed' AND finished_at < now() - make_interval(secs => $3)))
      ORDER BY finished_at ASC LIMIT $2`, [deliveredOlderThanSecs, limit, failedOlderThanSecs]);
  return r.rows.map(row);
}
