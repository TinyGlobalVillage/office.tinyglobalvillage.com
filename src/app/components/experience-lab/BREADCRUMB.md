# Experience Lab — BREADCRUMB

Office home of the Experience Design Framework, phases P1–P6
(plan: `~/.claude/checklist/experience-design-framework.md`). Staff only today; every row is
owner-scoped so villagers can be let in later.

## Where things are
- Page: `src/app/dashboard/experience-lab/page.tsx` (staff gate) → `ExperienceLabClient.tsx` (tabs, AI switch, URL state in `?view=`).
- Tile: `ExperienceLab` in `src/app/components/dashboardTiles.tsx`.
- Tabs: `LibraryView` (P1) · `BriefView`, `ReferencesView` (P2) · `RecipeView` (P3) · `LabView` + `lab/*` (P4) · `EvaluateView` (P5).
- Shared: `labApi.ts` (fetch, `useLabItems`, image helpers), `labUi.tsx` (cards, rail, copy / save / AI buttons).
- Server: `src/lib/experience-lab/` — `owner.ts` (who owns a row), `store.ts` (Postgres), `gate.ts` (`requireLab`), `capture.ts` (page screenshots), `ai/` (provider interface, Claude, the three tasks).
- API: `src/app/api/experience-lab/` — `items/[collection]`, `assets`, `settings`, `capture`, `ai/[task]`.
- Tables: `db/migrations/0041_office_experience_lab.sql` (`experience_*`, in `tgv_db`).

## Rules
- Library data is NOT here. Import it from `@tgv/module-page-editor/editor/experience/index` (the `/index` is needed: the package's export map has no directory entry). It belongs to the page-editor lane; ids are stable. Ask on Symphony for changes.
- Never read `owner` from the request body: `resolveOwner()` decides it. To open the lab to villagers, change `owner.ts` and the gate, nothing else.
- AI: off by default per owner (`experience_settings.ai_enabled`). Off = the API answers 403 and the buttons are hidden. Every call is logged in `experience_ai_usage`. Model: env `EXPERIENCE_LAB_AI_MODEL` (default `claude-sonnet-5-5`). A new provider implements `ExperienceAiProvider` in `ai/provider.ts`.
- Capture: `playwright-core` drives the Chromium already on the host (`findChromium()`); one page at a time, browser closed after, public http/https addresses only. No Chromium → the UI asks for pictures instead.
- Motion lab: "Exact" plays the neutral spec with Web Animations; "As the editor plays it" goes through the editor's `motionForceCss`. `lab/motionAdapter.ts` maps one to the other and returns null when the editor has no track for a property (clip-path today, plan P7a).
