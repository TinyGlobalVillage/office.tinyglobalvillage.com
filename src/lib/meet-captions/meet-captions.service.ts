// Meet live captions operator config: flip the killswitch or update the whisper engine params,
// write the shared file, audit the change. Moved out of api/admin/meet-captions/config/route.ts
// verbatim (t359, split-rules R7).
import "server-only";
import { db, schema } from "@/lib/db-drizzle";
import {
  type MeetCaptionsConfig,
  SEED_CONFIG,
  readMeetCaptionsConfigStrict,
  writeMeetCaptionsConfig,
} from "@/lib/meet-captions-config";

export type MeetCaptionsPutBody = {
  globalKillswitch?: boolean;
  params?: {
    whisperEndpoint?: string;
    whisperModel?: string;
    language?: string;
    maxRooms?: number;
  };
};

/** Apply the one change in `body`; `config_corrupt` / `invalid_whisper_endpoint` write nothing. */
export async function updateMeetCaptionsConfig(
  body: MeetCaptionsPutBody,
  actorUserId: string,
  username: string,
): Promise<
  | { error: "config_corrupt" | "invalid_whisper_endpoint" }
  | { config: MeetCaptionsConfig; changed: boolean }
> {
  // Strict WRITE baseline: a CORRUPT file aborts (never clobber an unparseable config with seed
  // defaults + a fabricated audit `before`); a MISSING file mutates on the seed with before=null.
  const strict = readMeetCaptionsConfigStrict();
  if (strict === "corrupt") {
    return { error: "config_corrupt" };
  }
  const fileExists = strict !== "missing";
  const current = strict === "missing" ? SEED_CONFIG : strict;
  const next: MeetCaptionsConfig = { ...current, perTenant: { ...current.perTenant } };

  let action: string | null = null;
  let note = "";

  if (typeof body.globalKillswitch === "boolean" && body.globalKillswitch !== current.globalKillswitch) {
    next.globalKillswitch = body.globalKillswitch;
    action = body.globalKillswitch ? "meet_captions.killswitch_on" : "meet_captions.killswitch_off";
    note = body.globalKillswitch
      ? "Meet captions killswitch ENGAGED — captions off platform-wide"
      : "Meet captions killswitch released — hosts may turn captions on";
  } else if (body.params && typeof body.params === "object") {
    const p = body.params;
    const changed: string[] = [];
    if (typeof p.whisperEndpoint === "string" && p.whisperEndpoint.trim() && p.whisperEndpoint.trim() !== current.whisperEndpoint) {
      if (!/^https?:\/\//.test(p.whisperEndpoint.trim())) {
        return { error: "invalid_whisper_endpoint" };
      }
      next.whisperEndpoint = p.whisperEndpoint.trim();
      changed.push("endpoint");
    }
    if (typeof p.whisperModel === "string" && p.whisperModel.trim() && p.whisperModel.trim() !== current.whisperModel) {
      next.whisperModel = p.whisperModel.trim();
      changed.push("model");
    }
    if (typeof p.language === "string" && p.language.trim().toLowerCase() !== current.language) {
      next.language = p.language.trim().toLowerCase();
      changed.push("language");
    }
    if (typeof p.maxRooms === "number" && Number.isFinite(p.maxRooms)) {
      const rooms = Math.max(1, Math.min(20, Math.floor(p.maxRooms)));
      if (rooms !== current.maxRooms) {
        next.maxRooms = rooms;
        changed.push("maxRooms");
      }
    }
    if (changed.length > 0) {
      action = "meet_captions.config_updated";
      note = `Meet captions engine updated (${changed.join(", ")})`;
    }
  }

  if (!action) {
    // No recognised/effective change — return current state without writing or auditing.
    return { config: current, changed: false };
  }

  writeMeetCaptionsConfig(next);

  await db.insert(schema.adminAuditLog).values({
    actorUserId,
    action,
    targetType: "meet_captions_config",
    targetId: "global",
    before: fileExists ? (current as unknown as Record<string, unknown>) : null,
    after: next as unknown as Record<string, unknown>,
    note: `${note}${fileExists ? "" : " (initial config write)"} — by ${username}`,
  });

  return { config: next, changed: true };
}
