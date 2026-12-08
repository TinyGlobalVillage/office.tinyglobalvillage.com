// Pure helpers for the Invitations tile (invite codes and their claim links). Moved out of
// api/admin/invitations/route.ts verbatim (t359, split-rules R7/R4).
import { randomBytes } from "node:crypto";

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
export function inviteLink(code: string): string {
  return `${tgvBase()}/claim?invite=${encodeURIComponent(code)}`;
}
