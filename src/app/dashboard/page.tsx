"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import styled from "styled-components";
import dynamic from "next/dynamic";
import TopNav from "../components/TopNav";
import UsersCard from "../components/UsersCard";
import AnnouncementsPanel from "../components/AnnouncementsPanel";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import {
  OFFICE_TILES,
  tilesFor,
  TILE_GROUPS,
  TILE_GROUP_ACCENT,
  OFFICE_CHILDREN,
  tileMatchScore,
  dispatchTileAction,
  shareUrlForTile,
  type OfficeTileGroup,
} from "../components/dashboardTiles";
import CopyLinkButton from "../components/CopyLinkButton";
import { TILE_PARAM, VIEW_PARAM, tileUrlFor } from "@/app/lib/tileUrl";
import { SearchIcon } from "../components/icons";
import { useIsStaff } from "../lib/useIsStaff";
import { colors, rgb, type GlowColor } from "@/app/theme";

// Renders only while a tile page is open — its own chunk (stack-efficiency P2).
const DashboardPageModal = dynamic(() => import("../components/DashboardPageModal"), { ssr: false });

type DashTile = {
  key: string;
  title: string;
  subtitle: string;
  glow: GlowColor;
  icon: React.ReactNode;
  group?: OfficeTileGroup;
  pageKey?: string;
  onClick?: () => void;
  /** Set on child surfaces (a modal inside a tile) — searchable, not shown idle. */
  childOf?: string;
  detail?: string;
  /** OFFICE_TILES key this row links to — a child shares its PARENT's key + detail. */
  shareKey: string;
};

type ActivityEvent = {
  timeLabel: string;
  actor: string;
  event: string;
  type: "pm2" | "git" | "system";
};

const TYPE_COLOR: Record<string, string> = {
  pm2: colors.gold,
  git: colors.pink,
  system: colors.green,
};

const TILES_COLLAPSED_KEY = "tgv_dash_tiles_collapsed";
// Per-category collapse for the tile grid (Gio 2026-08-02) — one JSON map so a
// new category doesn't need a new storage key.
const TILE_GROUPS_COLLAPSED_KEY = "tgv_dash_tile_groups_collapsed";
// Per-category sort order. Same shape and the same reason as the collapse map
// above: one JSON blob keyed by category name, so adding a category to
// TILE_GROUPS never means adding a storage key here.
const TILE_GROUPS_SORT_KEY = "tgv_dash_tile_groups_sort";
const TEAM_COLLAPSED_KEY = "tgv_dash_team_collapsed";
const ACTIVITY_COLLAPSED_KEY = "tgv_dash_activity_collapsed";
const MASTER_COLLAPSED_KEY = "tgv_dash_master_collapsed";

/**
 * How one tile category is ordered. "default" is the registry's own order,
 * which is curated rather than incidental (see the comment on TILE_GROUPS in
 * dashboardTiles.tsx — the things you reach for daily come first), so it has to
 * stay reachable. That is the whole reason this is a three-state cycle and not
 * the two-state A-Z/Z-A toggle used elsewhere on this page: with only two
 * states, one click would throw away the curated order for good.
 */
type TileSortMode = "default" | "az" | "za";

const SORT_NEXT: Record<TileSortMode, TileSortMode> = {
  default: "az",
  az: "za",
  za: "default",
};

/** The button's face. It names the mode a click MOVES you to — see TileCategorySort. */
const SORT_ACTION: Record<TileSortMode, string> = {
  default: "DEFAULT",
  az: "A-Z",
  za: "Z-A",
};

/** Prose for the tooltip, which is where the mode you are currently IN is spelled out. */
const SORT_IS: Record<TileSortMode, string> = {
  default: "in the dashboard's own order",
  az: "A-Z",
  za: "Z-A",
};

/**
 * Order one category's tiles. Suggest stays pinned last in every mode, exactly
 * as the picker panel pins it: it is an action rather than a room, and letting
 * the alphabet drop it into the middle of the grid makes the grid read as if a
 * tile went missing.
 */
function sortTiles(list: DashTile[], mode: TileSortMode): DashTile[] {
  if (mode === "default") return list;
  const dir = mode === "az" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (a.key === "Suggest") return 1;
    if (b.key === "Suggest") return -1;
    return dir * a.title.localeCompare(b.title);
  });
}

/* ── Styled ────────────────────────────────────────────────────── */

const Main = styled.main`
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

const Hero = styled.section`
  margin-bottom: 1.5rem;
  text-align: center;
`;

const HeroTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.15;
  margin: 1.25rem 0 0.75rem;
  color: ${colors.pink};
  filter: url(#tgv-hero-outline);
  text-align: center;
  text-shadow:
    0 0 10px rgba(${rgb.pink}, 0.55),
    0 0 22px rgba(${rgb.pink}, 0.3);

  @media (min-width: 768px) {
    font-size: 3rem;
  }

  [data-theme="light"] & {
    color: ${colors.pink};
    filter: none;
    text-shadow: none;
  }
`;

/* SVG filter that rasterizes text then subtracts an eroded inner copy, so the
   outline is one unified hollow shape — adjacent glyph stems (e.g. "ff") merge
   instead of showing per-glyph outlines. */
const HeroFilterDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <filter id="tgv-hero-outline" x="-5%" y="-5%" width="110%" height="110%">
        <feMorphology operator="erode" radius="1.5" in="SourceAlpha" result="inner" />
        <feComposite operator="out" in="SourceGraphic" in2="inner" />
      </filter>
    </defs>
  </svg>
);

const HeroSub = styled.p`
  color: ${colors.pink};
  font-size: 1rem;
  max-width: 32rem;
  margin: 0 auto;
  text-align: center;
  text-shadow: 0 0 8px rgba(${rgb.pink}, 0.45);

  [data-theme="light"] & {
    color: ${colors.pink};
    text-shadow: none;
  }
`;

const SBDMWrap = styled.section`
  position: relative;
  margin-bottom: 0.75rem;
`;

const SBDMBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.22);
`;

const SBDMIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${colors.orange};
  filter: drop-shadow(0 0 4px rgba(${rgb.orange}, 0.7)) drop-shadow(0 0 10px rgba(${rgb.orange}, 0.35));
`;

const SBDMInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.875rem;
  color: var(--t-text);
  border: none;

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

const SBDMArrow = styled.button`
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  border: none;
  background: none;
  color: ${colors.pink};
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.pink}, 0.1);
  }
`;

const SBDMPanel = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  margin-top: 0.5rem;
  border-radius: 0.75rem;
  z-index: 30;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.pink}, 0.28);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6), 0 0 24px rgba(${rgb.pink}, 0.12);
  backdrop-filter: blur(8px);

  [data-theme="light"] & {
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
  }
`;

const SBDMInnerBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;

const SBDMInnerInput = styled.input`
  flex: 1;
  background: var(--t-inputBg);
  border-radius: 0.375rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  border: none;

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

const SBDMSortBtn = styled.button`
  padding: 0.375rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: rgba(${rgb.pink}, 0.1);
  border: 1px solid rgba(${rgb.pink}, 0.4);
  color: ${colors.pink};
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.pink}, 0.18);
    box-shadow: 0 0 8px rgba(${rgb.pink}, 0.35);
  }
`;

const SBDMList = styled.div`
  max-height: 18rem;
  overflow-y: auto;
`;

const SBDMItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  text-align: left;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  border: none;
  background: none;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: var(--t-inputBg);
  }
`;

const SBDMDot = styled.span<{ $glow: GlowColor }>`
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${(p) => colors[p.$glow]};
`;

const SBDMSub = styled.span`
  margin-left: auto;
  font-size: 0.625rem;
  color: ${colors.pink};
`;

const SectionTile = styled.section<{ $accent: GlowColor }>`
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 1rem;
  padding: 0.75rem;
  background: rgba(${(p) => rgb[p.$accent]}, 0.04);
  border: 1px solid rgba(${(p) => rgb[p.$accent]}, 0.15);
  box-shadow: 0 0 24px rgba(${(p) => rgb[p.$accent]}, 0.08);

  /* t470 #6 — phones: the drawer tabs already hold a gutter each side, so the nested section
     padding gives back ~20px a side to the tile column. */
  @media (max-width: 767px) {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
  }

  [data-theme="light"] & {
    background: rgba(${(p) => rgb[p.$accent]}, 0.03);
    border-color: rgba(${(p) => rgb[p.$accent]}, 0.1);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  }
`;

const TilesTile = styled(SectionTile)``;

const MasterAdl = styled(SectionTile)`
  padding: 0.75rem;
  margin-bottom: 1rem;

  @media (max-width: 767px) {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
  }
`;

const MasterBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 0.5rem;
`;

const SectionHeader = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.125rem 0.375rem 0.5rem;
  width: 100%;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
`;

const TilesHeader = SectionHeader;

const SectionTitle = styled.h2<{ $accent: GlowColor }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => colors[p.$accent]};
  margin: 0;
`;

const TilesTitle = styled(SectionTitle)``;

/* ── Tile categories (Gio 2026-08-02) ──────────────────────────────
   The grid is split into one sub-grid per category. The header row is a
   quiet accent label + count + a hairline rule that eats the remaining
   width, so the categories read as dividers rather than as competing
   headings against the section titles above them. */
const TileCategory = styled.div`
  & + & {
    margin-top: 1.25rem;
  }
`;

/* The header row was itself the collapse <button> until the sort control moved
   in (2026-08-06). It can't stay one: a button inside a button is invalid HTML
   and one of the two silently stops working — the same trap the tile's
   copy-link control documents further down. So the row is a plain flex
   container now, and the collapse click lives on TileCategoryToggle. */
const TileCategoryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  /* No right padding: the AddmToggle must line up with the section COLLAPSE
     controls above it (measured 2026-08-02 — 0.25rem here put it 4px inside). */
  padding: 0 0 0.5rem 0.25rem;
`;

/* The row's real, focusable collapse control. It carries the title, the count
   and the hairline rule, so it still eats every pixel the sort button and the
   +/− do not — the row keeps reading as one hit target the way ADDM canon
   wants, rather than shrinking to the width of the words. */
const TileCategoryToggle = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
`;

/* The +/− keeps a click of its own even though the accessible control is the
   button to its left: ADDM canon is that the indicator is part of the hit
   target, and someone who aims at it expects it to fire. It is a span rather
   than a button, aria-hidden and unfocusable, precisely so assistive tech and
   the tab order see one collapse control here instead of two competing ones. */
const TileCategoryAddm = styled.span`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  cursor: pointer;
`;

/* The per-category sort control. Its label names the ACTION, not the current
   state, because the SBDM panel's sort button a few rows above this one does
   the same and two sort controls on one page that read in opposite directions
   is worse than either convention on its own. The first draft did label it
   with the current mode — more literal, and wrong here: it would have had this
   button read "A-Z" to mean "you are sorted A-Z" while the button above it
   reads "A-Z" to mean "click for A-Z".
   What an action label cannot carry across three modes is which mode you are
   IN, so the button is tinted and glowing while the category is sorted and
   stays quiet while it is in the registry's own order. */
const TileCategorySort = styled.button<{ $accent: GlowColor; $on: boolean }>`
  flex-shrink: 0;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  line-height: 1.5;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s, color 0.15s, border-color 0.15s;
  background: rgba(${(p) => rgb[p.$accent]}, ${(p) => (p.$on ? 0.16 : 0.05)});
  border: 1px solid rgba(${(p) => rgb[p.$accent]}, ${(p) => (p.$on ? 0.5 : 0.2)});
  color: rgba(${(p) => rgb[p.$accent]}, ${(p) => (p.$on ? 0.95 : 0.55)});
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb[p.$accent]}, 0.28)` : "none")};

  &:hover {
    background: rgba(${(p) => rgb[p.$accent]}, 0.22);
    box-shadow: 0 0 8px rgba(${(p) => rgb[p.$accent]}, 0.35);
  }
`;

const TileCategoryTitle = styled.span<{ $accent: GlowColor }>`
  font-size: 0.625rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(${(p) => rgb[p.$accent]}, 0.75);
  white-space: nowrap;
`;

const TileCategoryCount = styled.span<{ $accent: GlowColor }>`
  font-size: 0.625rem;
  font-weight: 700;
  color: rgba(${(p) => rgb[p.$accent]}, 0.45);
`;

const TileCategoryRule = styled.span<{ $accent: GlowColor }>`
  flex: 1;
  height: 1px;
  background: linear-gradient(
    to right,
    rgba(${(p) => rgb[p.$accent]}, 0.25),
    rgba(${(p) => rgb[p.$accent]}, 0)
  );
`;

const EclRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

const EclLabel = styled.span`
  font-size: 0.5rem;
  color: var(--t-textGhost);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

const EclSwitch = styled.button<{ $on: boolean; $accent: GlowColor }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb[p.$accent]}, 0.7)` : "var(--t-borderStrong)")};
  background: ${(p) => (p.$on ? `rgba(${rgb[p.$accent]}, 0.2)` : "var(--t-inputBg)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb[p.$accent]}, 0.45)` : "none")};
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: all 0.18s;

  &::after {
    content: "";
    position: absolute;
    top: 1px;
    left: ${(p) => (p.$on ? "15px" : "1px")};
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${(p) => (p.$on ? colors[p.$accent] : "var(--t-textFaint)")};
    box-shadow: ${(p) =>
      p.$on
        ? `0 0 8px rgba(${rgb[p.$accent]}, 0.85), 0 0 2px rgba(${rgb[p.$accent]}, 1)`
        : "0 1px 2px rgba(0,0,0,0.3)"};
    transition: all 0.18s;
  }
`;

const TileGrid = styled.section`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 0.75rem;

  @media (min-width: 600px) { grid-template-columns: repeat(2, 1fr); }
  @media (min-width: 900px) { grid-template-columns: repeat(3, 1fr); }
  @media (min-width: 1200px) { grid-template-columns: repeat(5, 1fr); }
`;

/* One tile's cell: the tile button, plus a copy-link control tucked in the
   corner. Keyboard focus reveals it too — a control that only exists on hover
   doesn't exist for anyone navigating by tab. */
const TileSlot = styled.div`
  position: relative;

  &:hover > span,
  &:focus-within > span {
    opacity: 1;
  }
`;

const TileCopy = styled.span`
  position: absolute;
  top: 0.3rem;
  right: 0.3rem;
  opacity: 0;
  transition: opacity 0.15s ease;
  z-index: 2;
`;

const TileOuter = styled.div<{ $glow: GlowColor; $isSuggest?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 1rem;
  padding: 1rem 0.375rem;
  transition: all 0.2s;
  height: 100%;
  cursor: pointer;

  @media (min-width: 768px) {
    padding: 1.25rem 0.75rem;
  }
  background: ${(p) => (p.$isSuggest ? "transparent" : `rgba(${rgb[p.$glow]}, 0.06)`)};
  border: ${(p) => (p.$isSuggest ? `2px dashed rgba(${rgb[p.$glow]}, 0.35)` : `1px solid rgba(${rgb[p.$glow]}, 0.18)`)};

  &:hover {
    background: rgba(${(p) => rgb[p.$glow]}, 0.1);
    box-shadow: 0 0 18px rgba(${(p) => rgb[p.$glow]}, 0.18);
  }

  [data-theme="light"] & {
    background: ${(p) => (p.$isSuggest ? "transparent" : `rgba(${rgb[p.$glow]}, 0.03)`)};
    border-color: ${(p) => (p.$isSuggest ? `rgba(${rgb[p.$glow]}, 0.25)` : `rgba(${rgb[p.$glow]}, 0.1)`)};

    &:hover {
      background: rgba(${(p) => rgb[p.$glow]}, 0.06);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
    }
  }
`;

const TileLabel = styled.span<{ $glow: GlowColor }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => colors[p.$glow]};
`;

const TileSub = styled.span`
  font-size: 0.625rem;
  color: var(--t-textFaint);
`;

const EmptyTiles = styled.div`
  grid-column: 1 / -1;
  text-align: center;
  font-size: 0.75rem;
  color: var(--t-textFaint);
  padding: 2rem 0;
`;

const ActivitySub = styled.p`
  font-size: 0.75rem;
  color: rgba(${rgb.cyan}, 0.65);
  margin: 0 0 0.75rem;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.8);
  }
`;

const ActivityDivider = styled.div`
  display: flex;
  flex-direction: column;
  border-color: var(--t-border);
`;

const ActivityRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.375rem 0;
`;

const ActivityTime = styled.span`
  font-size: 0.625rem;
  font-family: var(--font-geist-mono), monospace;
  color: rgba(${rgb.cyan}, 0.55);
  width: 3rem;
  flex-shrink: 0;
  text-align: right;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.7);
  }
`;

const ActivityType = styled.span<{ $type: string }>`
  font-size: 0.625rem;
  font-weight: 700;
  flex-shrink: 0;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  width: 2rem;
  color: ${(p) => TYPE_COLOR[p.$type] ?? "var(--t-text)"};
`;

const ActivityText = styled.span`
  font-size: 0.75rem;
  color: rgba(${rgb.cyan}, 0.75);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.9);
  }
`;

const MoreLabel = styled.p`
  font-size: 0.625rem;
  color: rgba(${rgb.cyan}, 0.55);
  margin: 0.5rem 0 0;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.7);
  }
`;

/* ── Tile deep-linking ─────────────────────────────────────────────
   Tiles open an in-page modal over /dashboard, so without this the address bar
   says "/dashboard" no matter what you are looking at and there is nothing to
   send anyone. `?tile=<pageKey>` names the open tile and `?view=<sub>` the panel
   inside it, so a link opens straight to where the sender was.

   Deliberately window.location + history rather than useSearchParams/router:
   useSearchParams would force this page under a Suspense boundary (same call as
   dashboard/utils), and router.push would re-run the dashboard's server
   component just to record which modal is open. */

type OpenTile = { pageKey: string; title: string; glow: GlowColor; view?: string };

/**
 * Resolve ?tile=… against the registry. Accepts a page key ("processes") for
 * the links already in circulation, or a registry key ("Sandbox") so EVERY
 * tile is addressable — event and drawer tiles included (Gio 2026-08-02:
 * "every tile and its selection should have a hyperlink").
 */
function tileDefFromParam(value: string | null) {
  if (!value) return null;
  return (
    OFFICE_TILES.find((t) => "page" in t.action && t.action.page === value) ??
    OFFICE_TILES.find((t) => t.key.toLowerCase() === value.toLowerCase()) ??
    null
  );
}

/** ?tile=… → the tile it names, only when that tile opens as a page modal. */
function tileFromParams(params: URLSearchParams): OpenTile | null {
  const def = tileDefFromParam(params.get(TILE_PARAM));
  if (!def || !("page" in def.action)) return null;
  return {
    pageKey: def.action.page,
    title: def.title,
    glow: def.glow,
    view: params.get(VIEW_PARAM) ?? undefined,
  };
}


function tileUrl(tile: OpenTile | null): string {
  return tileUrlFor(tile ? tile.pageKey : null, tile?.view);
}

/* ── Component ─────────────────────────────────────────────────── */

export default function Home() {
  const [activity, setActivity] = useState<ActivityEvent[]>([]);

  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState("");
  const [asc, setAsc] = useState(true);
  const sbdmRef = useRef<HTMLDivElement | null>(null);
  const [modalPage, setModalPage] = useState<OpenTile | null>(null);
  const [tilesExpanded, setTilesExpanded] = useState(true);
  const [teamExpanded, setTeamExpanded] = useState(true);
  const [activityExpanded, setActivityExpanded] = useState(true);
  const [masterExpanded, setMasterExpanded] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(TILES_COLLAPSED_KEY) === "1") setTilesExpanded(false);
      if (localStorage.getItem(TEAM_COLLAPSED_KEY) === "1") setTeamExpanded(false);
      if (localStorage.getItem(ACTIVITY_COLLAPSED_KEY) === "1") setActivityExpanded(false);
      if (localStorage.getItem(MASTER_COLLAPSED_KEY) === "1") setMasterExpanded(false);
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(TILES_COLLAPSED_KEY, tilesExpanded ? "0" : "1"); } catch {}
  }, [tilesExpanded]);
  useEffect(() => {
    try { localStorage.setItem(TEAM_COLLAPSED_KEY, teamExpanded ? "0" : "1"); } catch {}
  }, [teamExpanded]);
  useEffect(() => {
    try { localStorage.setItem(ACTIVITY_COLLAPSED_KEY, activityExpanded ? "0" : "1"); } catch {}
  }, [activityExpanded]);
  useEffect(() => {
    try { localStorage.setItem(MASTER_COLLAPSED_KEY, masterExpanded ? "0" : "1"); } catch {}
  }, [masterExpanded]);

  useEffect(() => {
    fetch("/api/activity")
      .then((r) => r.json())
      // A 4xx/5xx answers `{ error }`, and .slice() on that threw the whole
      // dashboard into its error boundary — an empty feed is the right failure.
      .then((d: unknown) => setActivity(Array.isArray(d) ? (d as ActivityEvent[]) : []))
      .catch(() => {});
  }, []);

  // Open whatever ?tile= names on arrival — this is what makes a sent link land
  // somewhere — and keep following it through Back/Forward, so the browser's
  // own history closes and reopens tiles the way it closes any other page.
  useEffect(() => {
    const sync = () => setModalPage(tileFromParams(new URLSearchParams(window.location.search)));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  /** Opening a tile is a navigation: push, so Back closes it. */
  const openTile = useCallback((tile: OpenTile) => {
    setModalPage(tile);
    window.history.pushState({}, "", tileUrl(tile));
  }, []);

  const closeTile = useCallback(() => {
    setModalPage(null);
    window.history.pushState({}, "", tileUrl(null));
  }, []);

  /** The embedded page moved to another panel. Replace, not push — clicking
   *  around inside one tile shouldn't bury the dashboard under history. */
  const setTileView = useCallback((view: string | null, push?: boolean) => {
    setModalPage((prev) => {
      if (!prev) return prev;
      const next = { ...prev, view: view ?? undefined };
      // A page whose panels are destinations (Modules) asks for push, so Back returns to the panel.
      if (push && (prev.view ?? null) !== (view ?? null)) window.history.pushState({}, "", tileUrl(next));
      else window.history.replaceState({}, "", tileUrl(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (sbdmRef.current && !sbdmRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Tiles come from the shared registry (dashboardTiles.tsx) — the TgvNav
  // Menu derives from the same list, so adding there updates both surfaces.
  // Staff-only tiles (Fundraiser) are drawn for roster staff alone — fail-closed until known.
  const isStaff = useIsStaff();
  const tiles: DashTile[] = useMemo(() =>
    tilesFor(isStaff).filter((t) => t.inTiles !== false).map((t) => ({
      key: t.key,
      title: t.title,
      subtitle: t.subtitle,
      glow: t.glow,
      group: t.group,
      icon: t.icon(28),
      pageKey: "page" in t.action ? t.action.page : undefined,
      shareKey: t.key,
      onClick: "page" in t.action ? undefined : () => dispatchTileAction(t.action),
    })), [isStaff]);

  // Scored search (see tileMatchScore): closest match first, alphabetical
  // within a tier. Suggest is pinned last only while browsing — once you've
  // typed something, relevance decides, so searching "suggest" finds it.
  // Child surfaces (Library shelves, Sandbox columns, Modules panels) are
  // searchable in their own right — "glossary" should find the Glossary, not
  // just the Library it lives in. They stay OUT of the idle grid so the
  // dashboard still reads as one tile per room; a search brings them forward.
  const childTiles: DashTile[] = useMemo(
    () =>
      OFFICE_CHILDREN.flatMap((c) => {
        const parent = OFFICE_TILES.find((t) => t.key === c.parent);
        if (!parent) return [];
        return [{
          key: `child:${c.key}`,
          title: c.title,
          subtitle: c.subtitle,
          glow: parent.glow,
          group: parent.group,
          icon: parent.icon(28),
          childOf: parent.title,
          detail: c.detail,
          shareKey: parent.key,
          pageKey: "page" in parent.action ? parent.action.page : undefined,
          onClick:
            "page" in parent.action
              ? undefined
              : () => dispatchTileAction(parent.action, c.detail),
        }];
      }),
    [],
  );

  const filteredTiles = useMemo(() => {
    const searching = filter.trim().length > 0;
    // Children only join the list once you're actually searching.
    const pool = searching ? [...tiles, ...childTiles] : tiles;
    return pool
      .map((t) => ({ tile: t, score: tileMatchScore(t, filter) }))
      .filter((r): r is { tile: DashTile; score: number } => r.score !== null)
      .sort((a, b) => {
        if (!searching) {
          if (a.tile.key === "Suggest") return 1;
          if (b.tile.key === "Suggest") return -1;
        } else if (a.score !== b.score) {
          return b.score - a.score;
        }
        return a.tile.title.localeCompare(b.tile.title);
      })
      .map((r) => r.tile);
  }, [tiles, childTiles, filter]);

  // Tiles render one sub-grid per category. A search still groups — it just
  // drops the categories that have no match, so the shape stays familiar.
  const [groupCollapsed, setGroupCollapsed] = useState<Record<string, boolean>>({});
  const [groupSort, setGroupSort] = useState<Record<string, TileSortMode>>({});
  useEffect(() => {
    // Two reads, two catches: a collapse map that got corrupted must not also
    // cost the operator their sort preferences, and vice versa.
    try {
      const raw = localStorage.getItem(TILE_GROUPS_COLLAPSED_KEY);
      if (raw) setGroupCollapsed(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* unreadable prefs — every group starts open */
    }
    try {
      const raw = localStorage.getItem(TILE_GROUPS_SORT_KEY);
      if (raw) setGroupSort(JSON.parse(raw) as Record<string, TileSortMode>);
    } catch {
      /* unreadable prefs — every group starts in the registry's own order */
    }
  }, []);
  /** Collapse or expand every tile category at once. */
  const setAllGroups = useCallback((collapsed: boolean) => {
    const next = Object.fromEntries(TILE_GROUPS.map((g) => [g, collapsed]));
    setGroupCollapsed(next);
    try {
      localStorage.setItem(TILE_GROUPS_COLLAPSED_KEY, JSON.stringify(next));
    } catch {
      /* private mode — still applies for this session */
    }
  }, []);

  const toggleGroup = useCallback((g: string) => {
    setGroupCollapsed((prev) => {
      const next = { ...prev, [g]: !prev[g] };
      try {
        localStorage.setItem(TILE_GROUPS_COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        /* private mode — collapse still works for this session */
      }
      return next;
    });
  }, []);

  /** Advance one category through default → A-Z → Z-A → default. */
  const cycleGroupSort = useCallback((g: string) => {
    setGroupSort((prev) => {
      const next = { ...prev, [g]: SORT_NEXT[prev[g] ?? "default"] };
      try {
        localStorage.setItem(TILE_GROUPS_SORT_KEY, JSON.stringify(next));
      } catch {
        /* private mode — the sort still holds for this session */
      }
      return next;
    });
  }, []);

  // A category's sort applies while searching too, so relevance only decides
  // the order inside categories the operator hasn't sorted. That's deliberate:
  // an explicit sort is a stated preference and outranks the implicit ordering
  // the score produces, and "default" is precisely the mode that defers to it.
  const groupedTiles = useMemo(() => {
    const order: Array<OfficeTileGroup | "Other"> = [...TILE_GROUPS, "Other"];
    return order
      .map((g) => {
        const sort = groupSort[g] ?? "default";
        return {
          group: g,
          accent: g === "Other" ? ("pink" as GlowColor) : TILE_GROUP_ACCENT[g],
          sort,
          tiles: sortTiles(filteredTiles.filter((t) => (t.group ?? "Other") === g), sort),
        };
      })
      .filter((row) => row.tiles.length > 0);
  }, [filteredTiles, groupSort]);

  // The picker panel uses the same matcher so it can never disagree with the
  // grid, but keeps its own A-Z / Z-A toggle as the primary sort.
  const panelList = useMemo(() => {
    return [...tiles, ...childTiles]
      .map((t) => ({ tile: t, score: tileMatchScore(t, inner) }))
      .filter((r): r is { tile: DashTile; score: number } => r.score !== null)
      .sort((a, b) => {
        if (a.tile.key === "Suggest") return 1;
        if (b.tile.key === "Suggest") return -1;
        return asc
          ? a.tile.title.localeCompare(b.tile.title)
          : b.tile.title.localeCompare(a.tile.title);
      })
      .map((r) => r.tile);
  }, [tiles, childTiles, inner, asc]);

  return (
    <>
      {modalPage && (
        <DashboardPageModal
          // Remount on tile change so a link-driven switch can't leave the old
          // iframe mounted; the view is carried by the modal, not the key.
          key={modalPage.pageKey}
          pageKey={modalPage.pageKey}
          title={modalPage.title}
          glow={modalPage.glow}
          view={modalPage.view}
          onViewChange={setTileView}
          onClose={closeTile}
        />
      )}
      <TopNav />
      <HeroFilterDefs />
      <Main>
        <Hero>
          <div style={{ height: "1.25rem" }} />
          <HeroTitle>TGV Office</HeroTitle>
          <HeroSub>
            Internal operations hub. Manage processes, deploys, and infrastructure
            for all TGV &amp; Refusionist projects.
          </HeroSub>
        </Hero>

        <div style={{ marginBottom: "1rem" }}><AnnouncementsPanel /></div>

        {(() => {
          const anyInnerExpanded = tilesExpanded || teamExpanded || activityExpanded;
          const toggleAll = () => {
            const next = !anyInnerExpanded;
            setTilesExpanded(next);
            setTeamExpanded(next);
            setActivityExpanded(next);
            setMasterExpanded(next);
            // Collapse-all means ALL the way down (Gio 2026-08-02): the tile
            // categories fold with their section, not just the section itself.
            setAllGroups(!next);
          };
          const showBody = masterExpanded || anyInnerExpanded;
          return (
        <MasterAdl $accent="pink">
          <SectionHeader
            type="button"
            onClick={toggleAll}
            aria-expanded={anyInnerExpanded}
            aria-label={anyInnerExpanded ? "Collapse all" : "Expand all"}
          >
            <SectionTitle $accent="pink">Dashboard</SectionTitle>
            <EclRow>
              <EclLabel>{anyInnerExpanded ? "Collapse All" : "Expand All"}</EclLabel>
              <EclSwitch as="span" $on={anyInnerExpanded} $accent="pink" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {showBody && (
            <MasterBody>

        <SectionTile $accent="violet">
          <SectionHeader
            type="button"
            onClick={() => setTeamExpanded((v) => !v)}
            aria-expanded={teamExpanded}
            aria-label={teamExpanded ? "Collapse Team" : "Expand Team"}
          >
            <SectionTitle $accent="violet">Team</SectionTitle>
            <EclRow>
              <EclLabel>{teamExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch as="span" $on={teamExpanded} $accent="violet" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {teamExpanded && <UsersCard embedded />}
        </SectionTile>

        <TilesTile $accent="orange">
          <TilesHeader
            type="button"
            onClick={() => {
              // Tools' toggle drives its categories too (Gio 2026-08-02):
              // expanding must actually open every category, not restore one
              // that was left collapsed, and collapsing closes them all.
              const next = !tilesExpanded;
              setTilesExpanded(next);
              setAllGroups(!next);
            }}
            aria-expanded={tilesExpanded}
            aria-label={tilesExpanded ? "Collapse Tools tiles" : "Expand Tools tiles"}
          >
            <TilesTitle $accent="orange">Tools</TilesTitle>
            <EclRow>
              <EclLabel>{tilesExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch
                as="span"
                $on={tilesExpanded}
                $accent="orange"
                aria-hidden="true"
              />
            </EclRow>
          </TilesHeader>
          {tilesExpanded && (<>
        <SBDMWrap ref={sbdmRef}>
          <SBDMBar>
            <SBDMIcon><SearchIcon size={16} /></SBDMIcon>
            <SBDMInput
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter dash…"
            />
            <SBDMArrow onClick={() => setOpen((v) => !v)} aria-label="Open tile list">
              ▾
            </SBDMArrow>
          </SBDMBar>
          {open && (
            <SBDMPanel>
              <SBDMInnerBar>
                <SBDMInnerInput
                  value={inner}
                  onChange={(e) => setInner(e.target.value)}
                  placeholder="Search…"
                  autoFocus
                />
                <SBDMSortBtn onClick={() => setAsc((v) => !v)}>
                  {asc ? "Z-A" : "A-Z"}
                </SBDMSortBtn>
              </SBDMInnerBar>
              <SBDMList>
                {panelList.length === 0 ? (
                  <div style={{ padding: "0.75rem 1rem", fontSize: "0.75rem", color: "var(--t-textFaint)", textAlign: "center" }}>
                    No matches
                  </div>
                ) : (
                  panelList.map((t) => (
                    <SBDMItem key={t.key} onClick={() => { setFilter(t.title); setOpen(false); }}>
                      <SBDMDot $glow={t.glow} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</span>
                      <SBDMSub>{t.subtitle}</SBDMSub>
                    </SBDMItem>
                  ))
                )}
              </SBDMList>
            </SBDMPanel>
          )}
        </SBDMWrap>

        {filteredTiles.length === 0 ? (
          <TileGrid>
            <EmptyTiles>No tiles match &ldquo;{filter}&rdquo;</EmptyTiles>
          </TileGrid>
        ) : (
          groupedTiles.map(({ group, accent, sort, tiles: groupTiles }) => {
            const collapsed = groupCollapsed[group] ?? false;
            const sortHint =
              `${group} — sorted ${SORT_IS[sort]}. Click to sort ${SORT_IS[SORT_NEXT[sort]]}.`;
            return (
              <TileCategory key={group}>
                <TileCategoryHeader>
                  <TileCategoryToggle
                    type="button"
                    onClick={() => toggleGroup(group)}
                    aria-expanded={!collapsed}
                    aria-label={`${collapsed ? "Expand" : "Collapse"} ${group}`}
                  >
                    <TileCategoryTitle $accent={accent}>{group}</TileCategoryTitle>
                    <TileCategoryCount $accent={accent}>{groupTiles.length}</TileCategoryCount>
                    <TileCategoryRule $accent={accent} />
                  </TileCategoryToggle>
                  {/* A single tile has no order to change, so the control would
                      only be one more thing to read past. */}
                  {groupTiles.length > 1 && (
                    <TileCategorySort
                      type="button"
                      $accent={accent}
                      $on={sort !== "default"}
                      onClick={() => cycleGroupSort(group)}
                      title={sortHint}
                      aria-label={sortHint}
                    >
                      {SORT_ACTION[SORT_NEXT[sort]]}
                    </TileCategorySort>
                  )}
                  <TileCategoryAddm onClick={() => toggleGroup(group)} aria-hidden="true">
                    <AddmToggle open={!collapsed} />
                  </TileCategoryAddm>
                </TileCategoryHeader>
                {!collapsed && (
                  <TileGrid>
                    {groupTiles.map((tile) => {
                      const isSuggest = tile.key === "Suggest";
                      const inner = (
                        <TileOuter $glow={tile.glow} $isSuggest={isSuggest}>
                          {tile.icon}
                          <TileLabel $glow={tile.glow}>{tile.title}</TileLabel>
                          <TileSub>{tile.subtitle}</TileSub>
                        </TileOuter>
                      );
                      const handleClick = tile.pageKey
                        ? () =>
                            openTile({
                              pageKey: tile.pageKey!,
                              title: tile.childOf ?? tile.title,
                              glow: tile.glow,
                              view: tile.detail,
                            })
                        : tile.onClick;
                      return (
                        // The copy control is a SIBLING of the tile button, not a
                        // child: a button inside a button is invalid HTML and one
                        // of the two stops working.
                        <TileSlot key={tile.key}>
                          <button
                            onClick={handleClick}
                            style={{ padding: 0, background: "none", border: "none", textAlign: "left", cursor: "pointer", width: "100%" }}
                          >
                            {inner}
                          </button>
                          <TileCopy>
                            <CopyLinkButton
                              url={() => shareUrlForTile(tile.shareKey, tile.detail)}
                              label={`Copy link to ${tile.title}`}
                            />
                          </TileCopy>
                        </TileSlot>
                      );
                    })}
                  </TileGrid>
                )}
              </TileCategory>
            );
          })
        )}
          </>)}
        </TilesTile>

        <SectionTile $accent="cyan">
          <SectionHeader
            type="button"
            onClick={() => setActivityExpanded((v) => !v)}
            aria-expanded={activityExpanded}
            aria-label={activityExpanded ? "Collapse Recent Activity" : "Expand Recent Activity"}
          >
            <SectionTitle $accent="cyan">Recent Activity</SectionTitle>
            <EclRow>
              <EclLabel>{activityExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch as="span" $on={activityExpanded} $accent="cyan" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {activityExpanded && (
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-activity"))}
              style={{ textAlign: "left", width: "100%", padding: "0 0.375rem 0.375rem", background: "none", border: "none", cursor: "pointer" }}
            >
              <ActivitySub>Click to expand · PM2 + git</ActivitySub>
              <ActivityDivider>
                {activity.length === 0 ? (
                  <div style={{ padding: "0.75rem 0", fontSize: "0.75rem", color: `rgba(${rgb.cyan}, 0.5)` }}>
                    Loading activity…
                  </div>
                ) : (
                  activity.slice(0, 5).map((item, i) => (
                    <ActivityRow key={i}>
                      <ActivityTime>{item.timeLabel}</ActivityTime>
                      <ActivityType $type={item.type}>{item.type}</ActivityType>
                      <ActivityText>{item.event}</ActivityText>
                    </ActivityRow>
                  ))
                )}
              </ActivityDivider>
              {activity.length > 5 && (
                <MoreLabel>+{activity.length - 5} more · click to view all</MoreLabel>
              )}
            </button>
          )}
        </SectionTile>

            </MasterBody>
          )}
        </MasterAdl>
          );
        })()}
      </Main>
    </>
  );
}
