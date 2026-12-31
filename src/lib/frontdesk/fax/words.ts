// The carrier's fax reason codes, in plain words. One list for every screen that shows a fax:
// Office's Fax tab reads it directly, and the internal seam sends the words along for TGV's phone drawer.
export const FAX_REASON_WORDS: Record<string, string> = {
  user_busy: "The line was busy", receiver_no_answer: "No answer", receiver_no_response: "No fax machine answered",
  receiver_decline: "The other side declined it", receiver_call_dropped: "The call dropped", receiver_communication_error: "The other machine had an error",
  receiver_unallocated_number: "That number is not in service", receiver_invalid_number_format: "That number is not valid",
  receiver_incompatible_destination: "That number is not a fax machine", destination_invalid: "That number is not valid",
  destination_unreachable: "That number could not be reached", destination_not_in_countries_whitelist: "We do not fax that country yet",
  destination_not_in_service_plan: "We do not fax that country yet", fax_initial_communication_timeout: "No fax machine answered",
  fax_signaling_error: "The fax line had an error", file_download_failed: "The fax service could not fetch the file",
  file_format_invalid: "The fax service could not read the file", file_size_limit_exceeded: "The file is too large",
  page_count_limit_exceeded: "Too many pages", page_dimension_limit_exceeded: "A page is too large",
  unverified_origination_number: "Our number is not allowed to send faxes yet", sender_canceled: "Cancelled",
  outbound_profile_daily_spend_limit_exceeded: "The phone account hit its daily spending limit", account_disabled: "The phone account is disabled",
  refused_by_service: "The fax service refused it", outcome_unknown: "We could not confirm whether it went out",
};

export const faxReasonWords = (reason: string | null | undefined): string => FAX_REASON_WORDS[reason ?? ""] ?? "It did not go through";

/** How far along a fax in transmission probably is, 0 to 0.95. The carrier reports nothing between "sending" and
 *  the end, so this is an estimate from the page count (a handshake, then about a minute a page) and stops short
 *  of full: only the carrier's own report says it arrived. Worked out once, here, and sent with each fax to both Fax tabs. */
export function faxProgress(pages: number, createdAt: string, now: number = Date.now()): { fraction: number; minutes: number } {
  const expected = 30 + Math.max(1, pages) * 55;
  const elapsed = Math.max(0, (now - new Date(createdAt).getTime()) / 1000);
  return { fraction: Math.min(0.95, elapsed / expected), minutes: Math.max(1, Math.round(expected / 60)) };
}
