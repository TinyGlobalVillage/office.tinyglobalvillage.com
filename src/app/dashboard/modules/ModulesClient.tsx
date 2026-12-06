"use client";

// ModulesClient — the tile family for PLATFORM module surfaces. Rendered by
// modules/page.tsx (admin-gated server-side; this client never loads for a non-admin).
//
// First child: Module-Dashboard — pops the tgv.com Harness Studio in a NEW TAB (not an
// iframe: the tgv.com editor surfaces refuse cross-origin framing and their session
// cookie isn't sent third-party — same lesson as the Villagers Page Editor tile). The
// shared .tinyglobalvillage.com member session carries the operator in; the studio's
// own superadmin gate is the final wall. Lang/base live behind the tile gear
// (ModuleDashboardConfigModal, localStorage tgv-module-dashboard-cfg).
//
// Module Storefront (2026-08-30) curates the fleet's STORE pages — the
// 'storefront' category of shared_templates (confirmation / product / cart),
// each card carrying a Deploy | Unpublish pillbar. Future siblings
// (Module-Course, …) slot in as more tiles here.

import { useCallback, useEffect, useState } from "react";
import styled from "styled-components";
import dynamic from "next/dynamic";
import { colors, rgb } from "../../theme";
import TopNav from "../../components/TopNav";
import { ModulesIcon, EditorIcon, SettingsIcon, PhotosIcon } from "../../components/icons";
// The same glyphs the member dashboard wears for these features — never emoji.
import { IconEmail } from "@tgv/module-component-library/components/icons/EmailIcon";
import { IconStorefront } from "@tgv/module-component-library/components/icons/StorefrontIcon";
import { IconDocEdit } from "@tgv/module-component-library/components/icons/DocEditIcon";
import { IconBook } from "@tgv/module-component-library/components/icons/BookIcon";
import { IconMic } from "@tgv/module-component-library/components/icons/MicIcon";
import { IconPen } from "@tgv/module-component-library/components/icons/PenIcon";

// Stack-efficiency P2: the grid shows one panel at a time, so each panel is its
// own chunk. Hovering a tile fetches its panel; clicking it then opens at once.
const viewLoaders = {
  email: () => import("../email-campaigns/SystemEmailCampaigns"),
  wizards: () => import("../../components/modules/WizardsPanelHost"),
  library: () => import("../../components/modules/ComponentLibraryPanel"),
  docs: () => import("../../components/modules/DocEditorHost"),
  templates: () => import("../../components/modules/TemplateGalleryPanel"),
  storefront: () => import("../../components/modules/ModuleStorefrontPanel"),
  home: () => import("../../components/modules/HomeScreenEditor"),
  fonts: () => import("../../components/modules/FontLibraryHost"),
  paint: () => import("../../components/modules/PaintLooksPanel"),
};
const warmView = (v: keyof typeof viewLoaders) => { void viewLoaders[v]().catch(() => {}); };
const SystemEmailCampaigns = dynamic(viewLoaders.email, { ssr: false });
const WizardsPanelHost = dynamic(viewLoaders.wizards, { ssr: false });
const ComponentLibraryPanel = dynamic(viewLoaders.library, { ssr: false });
const DocEditorHost = dynamic(viewLoaders.docs, { ssr: false });
const TemplateGalleryPanel = dynamic(viewLoaders.templates, { ssr: false });
const ModuleStorefrontPanel = dynamic(viewLoaders.storefront, { ssr: false });
const HomeScreenEditor = dynamic(viewLoaders.home, { ssr: false });
const FontLibraryHost = dynamic(viewLoaders.fonts, { ssr: false });
const PaintLooksPanel = dynamic(viewLoaders.paint, { ssr: false });
const ModuleDashboardConfigModal = dynamic(() => import("../../components/modules/ModuleDashboardConfigModal"), { ssr: false });


/* ── Styled (Villagers tile canon, violet accent) ─────────────────── */

const PageMain = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 0 0.25rem 4rem;
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;

  @media (min-width: 768px) {
    padding: 0 1rem 4rem;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.25rem 0 1rem;
`;

const TitleWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: ${colors.violet};
  text-shadow: 0 0 10px rgba(${rgb.violet}, 0.4);

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

const PageSubtitle = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 0.75rem;
`;

const Tile = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  background: rgba(${rgb.violet}, 0.04);
  border: 1px solid rgba(${rgb.violet}, 0.3);
  border-radius: 0.625rem;
  color: var(--t-text);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.violet}, 0.1);
    border-color: rgba(${rgb.violet}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.violet}, 0.15);
  }
`;

/** The Fonts tile's mark — a typographic "Aa", not an emoji. */
const GlyphAa = styled.span`
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.05em;
  font-weight: 700;
  line-height: 1;
  color: ${colors.violet};
`;

const TileTop = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.04em;
`;

const TileSub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

const TileWrap = styled.div`
  position: relative;
  display: grid;
`;

const TileGear = styled.button`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  z-index: 1;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(${rgb.violet}, 0.7);
    box-shadow: 0 0 8px rgba(${rgb.violet}, 0.25);
  }
`;

const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.5rem;
  cursor: pointer;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.35);
  color: ${colors.violet};
  font-size: 0.8rem;
  font-weight: 700;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.violet}, 0.16);
    border-color: rgba(${rgb.violet}, 0.6);
  }
`;


/* ── Page ──────────────────────────────────────────────────────── */

type ModulesView = "grid" | "email" | "templates" | "storefront" | "wizards" | "library" | "docs" | "home" | "fonts" | "paint";
const VIEWS: ModulesView[] = ["grid", "email", "templates", "storefront", "wizards", "library", "docs", "home", "fonts", "paint"];

export default function ModulesClient() {
  const [openMdConfig, setOpenMdConfig] = useState(false);
  const [view, setViewState] = useState<ModulesView>("grid");

  // `?view=` makes each panel here addressable. Two consumers: a cold load of
  // /dashboard/modules?view=templates (or the dashboard modal's iframe, which
  // is handed the same param), and the parent dashboard — we post every change
  // up so its address bar keeps naming what's actually on screen and stays
  // copy-pasteable. Reading window.location instead of useSearchParams keeps
  // this page out of a Suspense boundary (dashboard/utils made the same call).
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("view");
    if (raw && (VIEWS as string[]).includes(raw)) setViewState(raw as ModulesView);
  }, []);

  const setView = useCallback((next: ModulesView) => {
    setViewState(next);
    try {
      const url = new URL(window.location.href);
      if (next === "grid") url.searchParams.delete("view");
      else url.searchParams.set("view", next);
      // The Doc Editor's open document and folder belong to that view only.
      if (next !== "docs") for (const k of ["doc", "kind", "folder"]) url.searchParams.delete(k);
      // Paint & Looks' own tab + tenant belong to that view only.
      if (next !== "paint") for (const k of ["tab", "site"]) url.searchParams.delete(k);
      window.history.replaceState({}, "", url);
    } catch {
      /* history is best-effort — never block the view change on it */
    }
    // Embedded in the dashboard's page-modal: tell the parent so the SHAREABLE
    // url (the one in the address bar) follows along. No-op when standalone.
    if (window.parent !== window) {
      window.parent.postMessage(
        // push: each Modules panel is a destination — Back from the grid returns to Home Screen etc. (Gio 2026-11-25)
        { type: "tgv-view-change", view: next === "grid" ? null : next, push: true },
        window.location.origin,
      );
    }
  }, []);

  // Open the Module-Dashboard Harness Studio in a NEW TAB. Deliberately NOT
  // "noopener" so the studio's Close button can window.close() the tab (the
  // Page Editor / Template Studio contract).
  const launchModuleDashboardStudio = () => {
    const fallbackBase =
      process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com";
    let cfg = { lang: "en", base: fallbackBase };
    try {
      const raw = localStorage.getItem("tgv-module-dashboard-cfg");
      if (raw) {
        const c = JSON.parse(raw);
        cfg = {
          lang: typeof c.lang === "string" && c.lang ? c.lang : cfg.lang,
          base: typeof c.base === "string" && c.base ? c.base : cfg.base,
        };
      }
    } catch {
      /* ignore malformed cfg */
    }
    const url = `${cfg.base}/${encodeURIComponent(cfg.lang)}/editor/module-dashboard?popout=1`;
    window.open(url, "_blank");
  };

  // Course Editor / Podcast Editor (Gio 2026-11-01: "module copies on Office → Modules") — the
  // SAME editors the villager dashboard's Editor tab opens, on tgv.com in a new tab (its editor
  // surfaces refuse cross-origin framing, like Module-Dashboard). They author on the site the
  // operator's tgv.com dashboard is standing in. Lang/base share the Module-Dashboard gear.
  const openTgvEditor = (path: string) => {
    let cfg = { lang: "en", base: process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com" };
    try {
      const c = JSON.parse(localStorage.getItem("tgv-module-dashboard-cfg") || "{}");
      if (typeof c.lang === "string" && c.lang) cfg = { ...cfg, lang: c.lang };
      if (typeof c.base === "string" && c.base) cfg = { ...cfg, base: c.base };
    } catch {
      /* ignore malformed cfg */
    }
    window.open(`${cfg.base}/${encodeURIComponent(cfg.lang)}/editor/${path}`, "_blank");
  };

  // Email Campaigns opens INLINE (system-scoped editor) — same panel the member
  // Support tab mounts tenant-scoped. Keeps everything inside the Modules surface
  // instead of a separate top-level tile.
  if (view === "email") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <IconEmail width={22} height={22} style={{ color: colors.violet }} aria-hidden />
              <PageTitle>Email Campaigns</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            The TGV-wide outbound-email templates — pick a category, edit the branded email,
            preview it live, and send yourself a test. Members edit their own site&apos;s copies
            from their dashboard Support tab.
          </PageSubtitle>
          {/* The SAME mount the /dashboard/email-campaigns page renders. It used
              to be a second, hand-written <EmailCampaignsPanel> here, and it
              silently fell behind: no systemScope, so no Publish caret and no
              funnel guide for anyone arriving through the Modules grid. */}
          <SystemEmailCampaigns />
        </PageMain>
      </>
    );
  }

  // Wizards opens INLINE too — the same panel a Villager will mount tenant-scoped.
  // The board is the surface: every slide of the selected wizard as an artboard you
  // can zoom out of, pan around, and click into.
  if (view === "wizards") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <span style={{ fontSize: 22 }} aria-hidden>🪄</span>
              <PageTitle>Wizards</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            Every guided flow the fleet runs, in one register — signup, machine setup, domain
            register/transfer, Stripe Connect and the rest. Pick one to see all of its slides
            on the board at once. Members will build their own from the same panel.
          </PageSubtitle>
          <WizardsPanelHost />
        </PageMain>
      </>
    );
  }

  // Template Gallery opens INLINE for the same reason Email Campaigns does —
  // it's a platform-library surface, not a separate destination. Edit hops out
  // to the tgv.com editor in a new tab (see TemplateGalleryPanel's header).
  // Home Screen (Gio 2026-11-24): the living sun on the TGV apps' Home — every mode and control, a live preview, and
  // the apps follow the saved look in real time (tgv.com /api/app/home-sun).
  if (view === "home") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <EditorIcon size={22} style={{ color: colors.violet }} />
              <PageTitle>Home Screen</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <HomeScreenEditor />
        </PageMain>
      </>
    );
  }

  // Component Library — the living library is the tgv.com Page Editor in
  // library mode; this view is the explainer + door (new tab). Decoupled from
  // the Sandbox on 2026-10-22: the Sandbox stays a lab, the library is fleet.
  if (view === "library") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <EditorIcon size={22} style={{ color: colors.violet }} />
              <PageTitle>Component Library</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            The components every member&apos;s editor picker offers, edited live
            in the real editor. <strong>Save</strong> keeps a staff draft;
            <strong> Publish library</strong> ships it to the whole fleet.
          </PageSubtitle>
          <ComponentLibraryPanel />
        </PageMain>
      </>
    );
  }

  // Doc Editor opens INLINE — the same @tgv/module-docs workspace TGV's Editor tab mounts, on
  // Office's own /api/user/docs, so both apps open one library with one gear (Gio 2026-10-22).
  if (view === "docs") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <IconDocEdit width={22} height={22} style={{ color: colors.violet }} aria-hidden />
              <PageTitle>Doc Editor</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <DocEditorHost />
        </PageMain>
      </>
    );
  }

  // Fonts (t490) — the shared typeface library every editor's Typefaces panel offers.
  if (view === "fonts") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <GlyphAa aria-hidden>Aa</GlyphAa>
              <PageTitle>Fonts</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            The typeface library every member&apos;s editor offers. Add a family with its font files, edit one,
            or archive it — archived families leave every picker, and sites that already use one keep their copy.
          </PageSubtitle>
          <FontLibraryHost />
        </PageMain>
      </>
    );
  }

  // Paint & Looks (t338 P6) — Paint Mode's operator surface.
  if (view === "paint") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <IconPen width={22} height={22} style={{ color: colors.violet }} aria-hidden />
              <PageTitle>Paint &amp; Looks</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            Paint Mode across the fleet: see how each site is painted, curate the platform Looks every
            editor offers, keep stored paint on the current schema, and read who changed what.
          </PageSubtitle>
          <PaintLooksPanel />
        </PageMain>
      </>
    );
  }

  if (view === "templates") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <PhotosIcon size={22} style={{ color: colors.violet }} />
              <PageTitle>Template Gallery</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            The page templates every member&apos;s editor picker and the onboarding wizard
            offer. <strong>Live</strong> templates are pickable platform-wide;
            <strong> Drafts</strong> stay here, invisible to members — that&apos;s how a
            vertical gets pulled without deleting the work. Edits deploy to the database
            immediately, no code release.
          </PageSubtitle>
          <TemplateGalleryPanel />
        </PageMain>
      </>
    );
  }

  // Module Storefront opens INLINE like its siblings — a platform-library
  // surface curating the fleet's store pages. Edit hops out to the tgv.com
  // editor in a new tab (see ModuleStorefrontPanel's header).
  if (view === "storefront") {
    return (
      <>
        <TopNav />
        <PageMain>
          <HeaderRow>
            <BackBtn type="button" onClick={() => setView("grid")}>← Modules</BackBtn>
            <TitleWrap>
              <IconStorefront width={22} height={22} style={{ color: colors.violet }} aria-hidden />
              <PageTitle>Module Storefront</PageTitle>
            </TitleWrap>
          </HeaderRow>
          <PageSubtitle style={{ marginBottom: "1.25rem" }}>
            The store pages every tenant&apos;s storefront ships with — order
            confirmation, product catalog, cart &amp; checkout.
            <strong> Deploy</strong> makes a template member-pickable and the model
            future stores are seeded with; <strong>Unpublish</strong> hides it and
            seeds fall back to the built-in default, so a new store never lands on
            a missing page. Edits govern future stores only.
          </PageSubtitle>
          <ModuleStorefrontPanel />
        </PageMain>
      </>
    );
  }

  return (
    <>
      <TopNav />
      <PageMain>
        <HeaderRow>
          <TitleWrap>
            <ModulesIcon size={26} style={{ color: colors.violet }} />
            <PageTitle>Modules</PageTitle>
          </TitleWrap>
        </HeaderRow>
        <PageSubtitle style={{ marginBottom: "1.25rem" }}>
          Platform module surfaces — what ships from here is absorbed by every member
          dashboard, no code deploy. More modules slot in as they come online.
        </PageSubtitle>

        <Grid>
          <TileWrap>
            <Tile type="button" onClick={launchModuleDashboardStudio}>
              <TileTop><EditorIcon size={18} /> Module-Dashboard</TileTop>
              <TileSub>
                Harness Studio — style the dashboard&apos;s bare bones (colors, fonts,
                sizing, spacing, navbar) on a blank harness and publish it to every
                dashboard. Opens on the Village in a new tab; config behind the gear.
              </TileSub>
            </Tile>
            <TileGear
              type="button"
              onClick={() => setOpenMdConfig(true)}
              title="Module-Dashboard settings"
              aria-label="Module-Dashboard settings"
            >
              <SettingsIcon size={14} />
            </TileGear>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("home")} onFocus={() => warmView("home")} onClick={() => setView("home")}>
              <TileTop><EditorIcon size={18} /> Home Screen</TileTop>
              <TileSub>
                The living sun behind the TGV apps&apos; Home — pick a mode, tune every control, and the
                desktop and phone apps follow along live.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("email")} onFocus={() => warmView("email")} onClick={() => setView("email")}>
              <TileTop><IconEmail width={18} height={18} aria-hidden /> Email Campaigns</TileTop>
              <TileSub>
                Branded outbound-email templates — edit the system-wide copies every member
                site inherits (welcome, receipts, domain reminders…). Preview live and send
                yourself a test.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("storefront")} onFocus={() => warmView("storefront")} onClick={() => setView("storefront")}>
              <TileTop><IconStorefront width={18} height={18} aria-hidden /> Module Storefront</TileTop>
              <TileSub>
                The store pages every tenant ships with — confirmation, product
                catalog, cart &amp; checkout. Deploy or unpublish each template;
                edit them in the real editor, and future stores are seeded with
                what you publish.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("templates")} onFocus={() => warmView("templates")} onClick={() => setView("templates")}>
              <TileTop><PhotosIcon size={18} /> Template Gallery</TileTop>
              <TileSub>
                The page templates members can start a site from — Live, Drafts, or All.
                Preview each one, edit it in the real editor, or move it to Drafts to pull
                a vertical out of circulation without deleting the work.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("library")} onFocus={() => warmView("library")} onClick={() => setView("library")}>
              <TileTop><EditorIcon size={18} /> Component Library</TileTop>
              <TileSub>
                The living library — every picker component, edited in the real
                editor with its atom layers on the canvas. Re-group by drag, save
                a staff draft, publish to the whole fleet.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("docs")} onFocus={() => warmView("docs")} onClick={() => setView("docs")}>
              <TileTop><IconDocEdit width={18} height={18} aria-hidden /> Doc Editor</TileTop>
              <TileSub>
                Documents with the same editor, library and proofing gear as the Village&apos;s
                Doc Editor — one library across both apps. Staff switch the fleet&apos;s
                proofing engine from the gear.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onClick={() => openTgvEditor("courses")}>
              <TileTop><IconBook width={18} height={18} aria-hidden /> Course Editor</TileTop>
              <TileSub>
                The course builder every villager&apos;s Editor tab opens — sections, lessons,
                pages, quizzes and certificates. Opens on tgv.com in a new tab, on the site your
                dashboard there is standing in.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onClick={() => openTgvEditor("podcasts")}>
              <TileTop><IconMic width={18} height={18} aria-hidden /> Podcast Editor</TileTop>
              <TileSub>
                Shows and episodes — audio, show notes, cover art — with a public RSS feed for
                Apple Podcasts and Spotify. Opens on tgv.com in a new tab, on the site your
                dashboard there is standing in.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("fonts")} onFocus={() => warmView("fonts")} onClick={() => setView("fonts")}>
              <TileTop><GlyphAa aria-hidden>Aa</GlyphAa> Fonts</TileTop>
              <TileSub>
                The typeface library every editor&apos;s Typefaces panel offers — add families with their
                font files, edit them, archive or restore them. Live for every site at once.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("paint")} onFocus={() => warmView("paint")} onClick={() => setView("paint")}>
              <TileTop><IconPen width={18} height={18} aria-hidden /> Paint &amp; Looks</TileTop>
              <TileSub>
                Paint Mode for the whole fleet — each site&apos;s painted elements, the platform Look
                library, schema migration and version sync, and the audit trail.
              </TileSub>
            </Tile>
          </TileWrap>

          <TileWrap>
            <Tile type="button" onPointerEnter={() => warmView("wizards")} onFocus={() => warmView("wizards")} onClick={() => setView("wizards")}>
              <TileTop><span style={{ fontSize: 18 }} aria-hidden>🪄</span> Wizards</TileTop>
              <TileSub>
                Every guided flow the fleet runs, tracked in one place. See all of a wizard&apos;s
                slides at once on the board, zoom into one, and edit it in the real editor —
                then hand the same panel to members for their own.
              </TileSub>
            </Tile>
          </TileWrap>
        </Grid>
      </PageMain>

      {openMdConfig && <ModuleDashboardConfigModal onClose={() => setOpenMdConfig(false)} />}
    </>
  );
}
