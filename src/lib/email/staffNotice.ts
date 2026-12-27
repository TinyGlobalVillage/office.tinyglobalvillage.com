// The ONE address every automated staff notice goes to: stack and dependency updates, deploy and
// pipeline alerts, server and reboot notices, failover warnings, announcements, suggestions.
// (Gio 2026-12-27: "All emails regarding updates, stack updates, claude messages, everything should
// be going to admin@tinyglobalvillage.com only.")
//
// Set STAFF_NOTICE_EMAIL in the app's env to move them all at once; unset or malformed, the joint
// inbox below is used. NOT for mail to members or customers, sign-in mail, contact forms, bookings
// or a staff member's own personal alerts: those keep their own recipients.
//
// No "server-only": the alert config modules that seed their defaults from this are also read by
// the settings modals. In a browser the env var is absent, so the default shows.
export const STAFF_NOTICE_DEFAULT = "admin@tinyglobalvillage.com";

const EMAIL = /^[^\s@,;<>]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** The staff-notice address (lower-cased). */
export function staffNoticeEmail(): string {
  const v = (process.env.STAFF_NOTICE_EMAIL ?? "").trim().toLowerCase();
  return EMAIL.test(v) ? v : STAFF_NOTICE_DEFAULT;
}

/** The same address as a recipients list, for senders and config defaults that take one. */
export function staffNoticeRecipients(): string[] {
  return [staffNoticeEmail()];
}
