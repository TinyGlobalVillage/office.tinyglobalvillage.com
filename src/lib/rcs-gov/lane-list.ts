// Daily lane list — shared shapes + rules (no node imports, so client components can use it).
// The file is written by mono utils/scripts/build-pipeline/lane-daily-list.py (runs, history) and by
// Office (config). The rules mirror lane-daily-list.py `coerce` — keep the two in step.
export type LaneListMode = "close" | "signoff";
export type LaneListRecipient = {
  /** TIM username that gets the list in their chat with @claude. */
  user: string;
  /** Box login whose lanes are listed. */
  owner: string;
  /** close = only lanes that are pushed, live and idle; one reply closes them. signoff = every lane, with what to do. */
  mode: LaneListMode;
  /** Time of day, HH:MM, in the config's time zone. */
  at: string;
  /** close lists only: a lane must be idle at least this long. */
  idleHours: number;
  enabled: boolean;
};
export type LaneListConfig = { enabled: boolean; tz: string; recipients: LaneListRecipient[] };
export type LaneListLane = { name: string; state: string; idleH: number; kept?: boolean; lastLive?: string | null; lastLiveAt?: string | null; note?: string };
export type LaneListRun = {
  at?: string;
  day?: string;
  mode?: LaneListMode;
  sent?: boolean;
  error?: string | null;
  total?: number;
  text?: string;
  listAt?: string;
  lanes?: LaneListLane[];
  close?: { at: string; reply: string; closed: string[]; skipped: { name: string; why: string }[] };
};
export type LaneListEvent = { at: string; user: string; kind: "sent" | "failed" | "nothing" | "closed"; count: number; detail?: string };
export type LaneListState = { config: LaneListConfig; runs: Record<string, LaneListRun>; history: LaneListEvent[] };

export const LANE_LIST_NAME = /^[A-Za-z0-9_.-]{1,40}$/;
export const LANE_LIST_AT = /^([01]\d|2[0-3]):[0-5]\d$/;
export const LANE_LIST_TZ = /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/;
export const LANE_LIST_IDLE_RANGE: [number, number] = [0, 168];
export const LANE_LIST_MAX_RECIPIENTS = 8;

export const LANE_LIST_DEFAULTS: LaneListConfig = {
  enabled: true,
  tz: "America/Los_Angeles",
  recipients: [
    { user: "refusionist", owner: "admin", mode: "close", at: "08:00", idleHours: 6, enabled: true },
    { user: "marmar", owner: "marmar", mode: "signoff", at: "16:00", idleHours: 0, enabled: true },
  ],
};

export function recipientValid(r: LaneListRecipient): boolean {
  return LANE_LIST_NAME.test(r.user) && LANE_LIST_NAME.test(r.owner) && LANE_LIST_AT.test(r.at) && Number.isInteger(r.idleHours) && r.idleHours >= LANE_LIST_IDLE_RANGE[0] && r.idleHours <= LANE_LIST_IDLE_RANGE[1];
}

/** Coerce anything into a valid config; bad fields fall back to `base`, bad recipients are dropped. */
export function coerceLaneList(raw: unknown, base: LaneListConfig = LANE_LIST_DEFAULTS): LaneListConfig {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: LaneListConfig = {
    enabled: typeof o.enabled === "boolean" ? o.enabled : base.enabled,
    tz: typeof o.tz === "string" && LANE_LIST_TZ.test(o.tz) ? o.tz : base.tz,
    recipients: base.recipients,
  };
  if (Array.isArray(o.recipients)) {
    const seen = new Set<string>();
    const list: LaneListRecipient[] = [];
    for (const item of o.recipients.slice(0, LANE_LIST_MAX_RECIPIENTS)) {
      const r = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
      if (typeof r.user !== "string" || typeof r.owner !== "string" || !LANE_LIST_NAME.test(r.user) || !LANE_LIST_NAME.test(r.owner) || seen.has(r.user)) continue;
      seen.add(r.user);
      list.push({
        user: r.user,
        owner: r.owner,
        mode: r.mode === "signoff" ? "signoff" : "close",
        at: typeof r.at === "string" && LANE_LIST_AT.test(r.at) ? r.at : "08:00",
        idleHours: typeof r.idleHours === "number" && Number.isFinite(r.idleHours) ? Math.round(Math.min(LANE_LIST_IDLE_RANGE[1], Math.max(LANE_LIST_IDLE_RANGE[0], r.idleHours))) : 6,
        enabled: typeof r.enabled === "boolean" ? r.enabled : true,
      });
    }
    out.recipients = list;
  }
  return out;
}
