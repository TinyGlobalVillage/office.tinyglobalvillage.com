// Staff "Sign Up" hot button — pure helpers: the invite code shape, the claim link and the
// "Sign Up · <name>" note the person's name rides in (invite_codes has no name column). Moved out of
// /api/staff/signup verbatim (t359, split-rules R7).
import { randomBytes } from "node:crypto";

export const NOTE_PREFIX = "Sign Up";
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateInviteCode(): string {
  const bytes = randomBytes(8);
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return `TGV-${s.slice(0, 4)}-${s.slice(4, 8)}`;
}
export function tgvBase(): string {
  return (process.env.TGV_BASE_URL ?? "https://tinyglobalvillage.com").replace(/\/$/, "");
}
export const inviteLink = (code: string) => `${tgvBase()}/claim?invite=${encodeURIComponent(code)}`;

/** "Sign Up · <name>" — the person's name rides in the note (invite_codes has no name column). */
export const noteFor = (name: string, extra: string | null) => `${NOTE_PREFIX} · ${name}${extra ? ` — ${extra}` : ""}`.slice(0, 500);
export const nameFromNote = (note: string | null) => (note ?? "").replace(new RegExp(`^${NOTE_PREFIX} · `), "").split(" — ")[0] || null;
