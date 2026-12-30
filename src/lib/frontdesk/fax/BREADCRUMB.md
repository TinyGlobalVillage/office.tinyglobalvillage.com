# Front Desk fax — breadcrumb

> Status: built, sending only · 2026-12-30

**One-liner:** Staff send a PDF as a fax from Office → Front Desk → Fax and see whether it was delivered.

**Stack / runtime:** Next route handlers (nodejs), raw SQL over the shared `tgv_db` pool, Telnyx Programmable Fax behind a provider interface. FreeSWITCH is not involved.

## Source of truth
- **Tables:** tgv.com migration `0564_fax.sql` — `fax_settings` (one row: switch, pages a day, pages in one fax) and `fax_messages` (one row per fax; `site_id` NULL = the platform's own line).
- **Provider interface:** `provider.ts` (`FaxProvider`, registry). Telnyx: `telnyx-fax.ts`. It finds the Telnyx Fax Application named "TGV Fax" or creates it on first send (`TELNYX_FAX_CONNECTION_ID` overrides). Key and webhook public key are the Front Desk's (`../telnyx.ts`).
- **The cap:** counted from `fax_messages` itself (today, Pacific; a fax that failed before a page went out is free; one whose outcome is unknown still counts). Checked and reserved in one transaction in `store.ts` `reserveFax`.
- **Who may send:** any signed-in Office user (`requireAuth`). Caps: admins, Utils → System Hardening → Fax limits (`/api/hardening/fax`).

## Key files
- `service.ts` — `sendFax` (check file → count pages → cover page → reserve → private copy → signed link → carrier), `recordFaxEvent`, `reconcileQuietFaxes` (asks the carrier about faxes with no report for 3 minutes, closes ones nobody can account for as `outcome_unknown`, deletes leftover copies; runs every 2 minutes from `instrumentation.ts` and on each list).
- `store.ts` — all SQL.
- Routes: `src/app/api/frontdesk/fax/{route,files/route,webhook/route}.ts`; `src/app/api/hardening/fax/`.
- UI: `src/app/components/frontdesk/FaxTab.tsx`, `src/app/components/hardening/fax/FaxControlModal.tsx`.

## Rules
- The PDF and its link are never logged. The copy lives at `fax/<yyyy-mm>/<id>.pdf` in the private R2 bucket, is fetched through a 15-minute signed link, and is deleted when the fax is delivered or failed.
- Sends only from the live Office (`NODE_ENV=production` + an https address): a lane's env is a copy of the live one, so a preview would otherwise send real faxes.
- The webhook is public (`proxy.ts`) and refuses anything without the carrier's Ed25519 signature.
- "From TGV storage" lists the sender's OWN stored PDFs (a file is its maker's).
- Cover pages: `prependCoverPage` in `@tgv/module-documenso/server` (pdf-lib).

## Not built
- Receiving faxes. A site's own fax line (the tables and the interface already allow it).
