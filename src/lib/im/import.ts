// The one-time move of Office's file-backed chat (data/*.json) into the shared messenger's tables.
// Safe to run twice: a message that was already moved is skipped. The JSON files are read, never
// written — they stay as the fallback copy. Moved out of api/admin/im-import/route.ts verbatim
// (t359, split-rules R7).
import "server-only";
import fs from "fs";
import path from "path";
import { importOfficeChat, type ImportReport, type OfficeChatExport } from "@tgv/module-tim/server";
import { readRoster } from "@/lib/member-auth/bridge";
import { readUsers } from "@/lib/users";
import { db } from "@/lib/db-drizzle";
import { pgPool } from "@/lib/pg-pool";

const read = <T,>(file: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", file), "utf8")) as T;
  } catch {
    return fallback;
  }
};

class DryRun extends Error {}

/**
 * Map Office usernames to member ids (by shared email), then run the import in one transaction —
 * rolled back unless `commit`. `failed` means nothing was changed.
 */
export async function importOfficeChatFiles(
  commit: boolean,
): Promise<
  | { kind: "failed"; detail: string }
  | { kind: "ran"; mapped: string[]; report: ImportReport | null }
> {
  // Office username → member id, by the email both stores share.
  const emails: Record<string, string> = {};
  for (const [u, rec] of Object.entries(readUsers())) if (rec?.email) emails[u] = rec.email.toLowerCase();
  for (const [u, rec] of Object.entries(readRoster())) if (rec?.email) emails[u] = rec.email.toLowerCase();
  const wanted = Array.from(new Set(Object.values(emails)));
  const { rows } = await pgPool.query<{ id: string; email: string }>(
    `SELECT m.id, lower(m.email) AS email FROM public.members m WHERE m.deleted_at IS NULL AND lower(m.email) = ANY($1)
     UNION
     SELECT e.member_id, lower(e.email) FROM public.member_emails e
       JOIN public.members m ON m.id = e.member_id AND m.deleted_at IS NULL
      WHERE lower(e.email) = ANY($1)`,
    [wanted],
  );
  const idByEmail = new Map(rows.map((r) => [r.email, r.id]));
  const memberIdByUsername: Record<string, string> = {};
  for (const [u, e] of Object.entries(emails)) {
    const id = idByEmail.get(e);
    if (id) memberIdByUsername[u] = id;
  }

  const groups = read<{ groups?: OfficeChatExport["groups"]; messages?: OfficeChatExport["groupMessages"] }>("group-chats.json", {});
  const data: OfficeChatExport = {
    room: read<{ messages?: OfficeChatExport["room"] }>("chat-messages.json", {}).messages ?? [],
    direct: read<{ threads?: OfficeChatExport["direct"] }>("direct-messages.json", {}).threads ?? {},
    groups: groups.groups ?? {},
    groupMessages: groups.messages ?? {},
    pins: read<{ pins?: OfficeChatExport["pins"] }>("chat-pins.json", {}).pins ?? [],
    clears: read<OfficeChatExport["clears"]>("chat-clears.json", {}),
  };

  let report: ImportReport | null = null;
  try {
    await db.transaction(async (tx) => {
      report = await importOfficeChat(tx, data, memberIdByUsername);
      if (!commit) throw new DryRun();
    });
  } catch (e) {
    if (!(e instanceof DryRun)) {
      return { kind: "failed", detail: String((e as Error).message ?? e) };
    }
  }
  return { kind: "ran", mapped: Object.keys(memberIdByUsername).sort(), report };
}
