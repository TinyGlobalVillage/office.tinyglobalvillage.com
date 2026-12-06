"use client";

import { usePaneUrl } from "@/app/lib/tileUrl";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import dynamic from "next/dynamic";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import styled, { css } from "styled-components";
import { colors, rgb } from "../../theme";
import { useModalLifecycle } from "../../lib/drawerKnobs";
import {
  PanelBackdrop,
  Panel,
  PanelHeader,
  PanelIconBtn,
  PanelActionBtn,
  PanelSidebar,
  PanelSidebarItem,
  Spacer,
  DrawerTitle,
} from "../../styled";
import SandboxIcon from "./SandboxIcon";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import {
  REGISTRY,
  COMPONENT_REGISTRY,
  COMPONENT_CATEGORIES,
  type SandboxEntry,
} from "./registry";
import CatalogBlockEditor from "./CatalogBlockEditor";
import ComponentPicker from "./ComponentPicker";
import TemplateDrawer from "./TemplateDrawer";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import AtomLabView from "./atom-lab/AtomLabView";
import { ATOMS, ATOM_BY_KEY } from "./atom-lab/atomRegistry";
import { clampSpec } from "./atom-lab/atomSpec";
import type { ComponentDoc } from "./atom-lab/componentDoc";
// The composer only mounts when a component is being built — keep it out of
// the initial Sandbox bundle.
const ComponentComposer = dynamic(() => import("./atom-lab/ComponentComposer"), { ssr: false });
// SVG Lab is client-only (DOMParser/XMLSerializer) and heavy — load it only
// when its pill is picked.
const SvgLabEmbedded = dynamic(() => import("../svg-lab/SvgLabModal"), { ssr: false });

// Wire-shape for /api/editor/shared-templates list response. Mirrors
// SharedTemplateSummary in src/lib/db-shared-templates.ts but kept inline
// here so this client module doesn't import a `server-only` file.
type PageTemplateSummary = {
  id: string;
  templateId: string;
  label: string;
  description: string;
  category: string;
  thumbnail: string | null;
  suggestedSlug: string;
  suggestedTitle: string;
  status: "sandbox" | "published";
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};
import { useDraftStore } from "./useDraftStore";
import SandboxEditToolbar from "./SandboxEditToolbar";
import SandboxClaudeDrawer from "./SandboxClaudeDrawer";
import { createPortal } from "react-dom";
import Tooltip from "../ui/Tooltip";
import { DeployIcon, EditIcon } from "../icons";
import { askPrompt } from "../dialogService";

const TT_ACCENT = "#ff4ecb";

const PINK = colors.pink;
const PINK_RGB = rgb.pink;
const GOLD = colors.gold;
const GOLD_RGB = rgb.gold;

// Sandbox-themed scrollbar (pink accent). Dark = default; light mode swaps the
// track to sit on a lighter surface. Apply via `${sandboxScrollbar}` on any
// styled component whose content scrolls inside the Sandbox modal/popout.
const sandboxScrollbar = css`
  scrollbar-width: thin;
  scrollbar-color: rgba(${PINK_RGB}, 0.35) transparent;

  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(${PINK_RGB}, 0.28);
    border: 2px solid transparent;
    background-clip: padding-box;
    border-radius: 999px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(${PINK_RGB}, 0.5);
    background-clip: padding-box;
    border: 2px solid transparent;
  }
  &::-webkit-scrollbar-corner {
    background: transparent;
  }

  [data-theme="light"] & {
    scrollbar-color: rgba(${PINK_RGB}, 0.55) rgba(0, 0, 0, 0.04);

    &::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.04);
    }
    &::-webkit-scrollbar-thumb {
      background: rgba(${PINK_RGB}, 0.55);
      background-clip: padding-box;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: rgba(${PINK_RGB}, 0.75);
      background-clip: padding-box;
    }
  }
`;

// ── Styled ───────────────────────────────────────────────────────

const Backdrop = styled(PanelBackdrop)``;

const SandboxCtrlBtn = styled(PanelIconBtn)`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(${rgb.pink}, 0.14);
  border: 1px solid rgba(${rgb.pink}, 0.45);
  color: ${colors.pink};
  text-shadow: 0 0 6px rgba(${rgb.pink}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.pink}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.pink}, 0.5);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  [data-theme="light"] & { text-shadow: none; }
`;

const Modal = styled(Panel)<{ $edit?: boolean }>`
  container-type: inline-size;
  container-name: sandboxbody;
  border-color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.32);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.85),
    0 0 32px rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.12);
`;

// All padding lives on the columns so the column divider (HeaderLeft's
// border-right) sits at x = sidebar.width inside the Modal — exactly where
// the FileSidebar's right edge sits in the Body row. That lets the same
// 1px line run the full height of the left column.
const Header = styled(PanelHeader)<{ $edit?: boolean }>`
  gap: 0;

  @container sandboxbody (max-width: 1100px) {
    flex-wrap: wrap;
  }
  padding: 0;
  border-bottom-color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.18);
`;

// Left section — title cluster + right-justified ECL. The column divider
// itself now lives in the sibling <Rsd> element (see below) so it can align
// with the DTog's OUTSIDE hairline (x = sidebar.width + 7) instead of its
// inside edge. padding-right = 21px here mirrors the inset AddmHeader creates
// inside FileSidebar (8px FileSidebar pad + 12px AddmHeader pad + 1px border),
// so the ECL sits in the same vertical line as every ADDM toggle below.
// align-self: stretch overrides PanelHeader's align-items: center so the
// column spans the full Header height edge-to-edge.
const HeaderLeft = styled.div<{ $w: number; $edit?: boolean }>`
  flex-shrink: 0;
  align-self: stretch;
  width: ${(p) => p.$w}px;
  min-width: 0;
  display: flex;
  align-items: center;
  /* Pills (PillGroup) share the heading row only when EVERYTHING fits; otherwise the
     whole group wraps below the title — never cropped. */
  flex-wrap: wrap;
  align-content: center;
  row-gap: 0.4rem;
  gap: 0.75rem;
  padding: ${(p) => (p.$w === 0 ? "0" : "0.75rem 21px 0.75rem 1.25rem")};
  overflow: hidden;
  box-sizing: border-box;
  /* Only animate width on snap-collapse (w → 0). During active drag, width
     follows the pointer instantly so the Rsd + DTog stay 1:1 with the
     cursor — matches FileSidebar's behaviour below. */
  transition: ${(p) => (p.$w === 0 ? "width 0.2s" : "none")};

  /* Mobile: FileSidebar below clamps to 33vw at ≤640px; mirror that here so
     HeaderLeft + Rsd + DTog stay at identical x-positions. Without this the
     DTog's outside hairline and RSD drift apart on narrow viewports. */
  @media (max-width: 640px) {
    width: ${(p) => (p.$w === 0 ? "0" : "33vw")};
    max-width: 33vw;
  }

  /* t470 #8 — where the Body stacks (same container query), there is no column divider below
     to line up with, so the header stacks too: the title column takes the full width and the
     Rsd turns into a full-width horizontal hairline, continuous edge to edge. */
  @container sandboxbody (max-width: 1100px) {
    width: 100%;
    max-width: none;
    padding: 0.75rem 1.25rem;
  }
`;

// Heading cluster (icon + title) — one unbreakable flex item on the wrap row.
const TitleCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  white-space: nowrap;
`;

// The draft pill + Files SBDM as ONE wrap unit: either both sit beside the heading
// (when they fully fit) or both stack under it. max-width keeps the SBDM trigger
// ellipsizing inside the files column instead of cropping.
const PillGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  max-width: 100%;
`;

// RSD — Row Section Divider. 1px neon-tinted vertical line separating the
// Header's two columns. Sits as a flex item between HeaderLeft and
// HeaderRight with margin-left: 7px so its x-position lands on the DTog's
// OUTSIDE hairline (sidebar.width + 7), keeping the vertical line continuous
// from Header through the Body split. flex-basis: 1px + align-self: stretch
// guarantees a 1px-wide, full-height rail. See ~/.claude/vocabulary/RSD.md.
// PillBar auto-centers itself (margin auto) and is content-sized by default.
// Here it spans the FULL width of the files column with a 5px gutter each side
// (Gio 2026-08-02), `fill` splitting it into four equal segments on ONE row.
// The canon pill metrics don't fit a quarter of this column, so type + padding
// are tightened HERE — PillBar itself is untouched for every other surface.
const PillBarWrap = styled.div`
  /* flex-basis carries the width, not the width property — a 100% basis would
     win over it and push the 5px gutters into an overflow. */
  flex: 0 0 calc(100% - 10px);
  margin: 0 5px;
  min-width: 0;
  & > div {
    width: 100%;
    margin-left: 0;
    margin-right: 0;
    gap: 3px;
    padding: 3px;
  }
  & [role="tab"] {
    min-width: 0;
    padding: 5px 2px;
    font-size: 9.5px;
    letter-spacing: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const AtomDdmSlot = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
`;

const Rsd = styled.div<{ $edit?: boolean }>`
  flex: 0 0 1px;
  align-self: stretch;
  margin-left: 7px;
  background: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.35);

  @container sandboxbody (max-width: 1100px) {
    flex: 0 0 100%;
    height: 1px;
    margin-left: 0;
  }

  [data-theme="light"] & {
    background: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.22);
  }
`;

// Right section — drawer-control toolbar. Padding-left holds the content
// off the column divider; padding-right replaces the Header's old right
// padding so the right controls still have breathing room.
// The `sandboxhdr` container query lives here (not on Header) so the
// control-collapse thresholds respond to HeaderRight's *actual* width —
// meaning dragging the Files DTog (which narrows HeaderRight even if the
// window stays the same size) triggers the same collapse as shrinking
// the window. Pure window-resize still works because HeaderRight is
// flex:1 and scales with Header.
const HeaderRight = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem 0.75rem 1rem;
  container-type: inline-size;
  container-name: sandboxhdr;
`;

const Title = styled(DrawerTitle)<{ $edit?: boolean }>`
  color: ${(p) => (p.$edit ? GOLD : PINK)};
  text-shadow:
    0 0 8px ${(p) => (p.$edit ? GOLD : PINK)},
    0 0 20px ${(p) => (p.$edit ? GOLD : PINK)};

  [data-theme="light"] & { text-shadow: none; }
`;

// Sum-total of every sandbox entry, displayed just left of the header ECL.
// Same visual language as AddmCount next to each category label in the file
// list — small, low-alpha accent text, no glow — so the header reads as the
// "all groups" row and each ADDM below reads as its own category row.
const HeaderTotal = styled.span<{ $edit?: boolean }>`
  margin-left: auto;
  font-size: 0.6rem;
  font-weight: 600;
  color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.55);

  [data-theme="light"] & {
    color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.7);
  }
`;

const CollapseAllBtn = styled.button<{ $on: boolean }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${PINK_RGB}, 0.7)` : "rgba(255,255,255,0.2)")};
  background: ${(p) => (p.$on ? `rgba(${PINK_RGB}, 0.2)` : "rgba(255,255,255,0.05)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${PINK_RGB}, 0.45)` : "none")};
  transition: all 0.18s;
  flex-shrink: 0;
  cursor: pointer;
  padding: 0;
`;

const CollapseAllThumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "13px" : "1px")};
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? PINK : "rgba(255,255,255,0.35)")};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px rgba(${PINK_RGB}, 0.85), 0 0 2px rgba(${PINK_RGB}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.18s;
`;

// ToggleBtn — SVG icon always renders in the accent color ($color or pink),
// so the glyph "glows" regardless of state. Button chrome (bg/border) stays
// grey until $active = true, at which point it lights up with the full accent
// treatment. Text label is present but hidden via container query when the
// Header is too narrow to fit labels next to the drawer controls.
const ToggleBtn = styled.button<{ $active?: boolean; $color?: string }>`
  height: 2.125rem;
  padding: 0 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: 0.5rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  background: ${(p) => (p.$active ? `rgba(${p.$color || PINK_RGB}, 0.14)` : "rgba(255,255,255,0.04)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${p.$color || PINK_RGB}, 0.45)` : "rgba(255,255,255,0.15)")};
  color: ${(p) => (p.$active ? (p.$color ? `rgb(${p.$color})` : PINK) : "rgba(255,255,255,0.55)")};

  /* SVG glyph carries the neon hue at all times. */
  > svg {
    color: ${(p) => (p.$color ? `rgb(${p.$color})` : PINK)};
    filter: drop-shadow(0 0 4px rgba(${(p) => p.$color || PINK_RGB}, 0.55));
    flex-shrink: 0;
  }

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `rgba(${p.$color || PINK_RGB}, 0.1)` : "var(--t-inputBg)")};
    border-color: ${(p) => (p.$active ? `rgba(${p.$color || PINK_RGB}, 0.35)` : "var(--t-border)")};
    color: ${(p) => (p.$active ? (p.$color ? `rgb(${p.$color})` : PINK) : "var(--t-textMuted)")};

    > svg { filter: none; }
  }

  /* Labels stay visible while HeaderRight has breathing room; collapse to
     icon-only once the controls' own available width gets tight. Threshold
     calibrated against HeaderRight's inline-size (not the modal's) so this
     fires both on window-shrink AND on Files-DTog drag. */
  @container sandboxhdr (max-width: 540px) {
    padding: 0 0.55rem;
    gap: 0;
    > .label { display: none; }
  }
`;

const BtnLabel = styled.span.attrs({ className: "label" })``;

// Mobile-only DDM for the drawer controls. Below the mobile breakpoint the
// Edit/Files/Code + popout/fullscreen buttons collapse into this single
// hamburger menu. The X stays outside the DDM, as a sibling, always
// reachable. Above mobile, all icons remain individually visible.
// Threshold calibrated against HeaderRight's width (not the modal's) so
// both window-shrink AND Files-DTog drag collapse into the DDM identically.
const WideControls = styled.div`
  display: contents;

  @container sandboxhdr (max-width: 320px) {
    display: none;
  }
`;

const NarrowControls = styled.div`
  display: none;

  @container sandboxhdr (max-width: 320px) {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }
`;

const MenuDdmWrap = styled.div`
  position: relative;
`;

const MenuDdmPanel = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.5rem;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 80;
  min-width: 220px;
  background: rgba(8, 10, 16, 0.98);
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
  }
`;

const MenuDdmItem = styled.button<{ $active?: boolean; $color?: string }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.55rem 0.75rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: ${(p) => (p.$active ? `rgba(${p.$color || PINK_RGB}, 0.12)` : "transparent")};
  border: none;
  cursor: pointer;
  color: ${(p) => (p.$active ? (p.$color ? `rgb(${p.$color})` : PINK) : "rgba(255,255,255,0.75)")};

  > svg {
    color: ${(p) => (p.$color ? `rgb(${p.$color})` : PINK)};
    filter: drop-shadow(0 0 4px rgba(${(p) => p.$color || PINK_RGB}, 0.45));
    flex-shrink: 0;
  }

  &:hover {
    background: rgba(${(p) => p.$color || PINK_RGB}, 0.14);
    color: ${(p) => (p.$color ? `rgb(${p.$color})` : PINK)};
  }

  [data-theme="light"] & {
    color: ${(p) => (p.$active ? (p.$color ? `rgb(${p.$color})` : PINK) : "var(--t-textMuted)")};
    > svg { filter: none; }
  }
`;

const DraftTrigger = styled.button`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  background: rgba(${GOLD_RGB}, 0.08);
  border: 1px solid rgba(${GOLD_RGB}, 0.3);
  color: ${GOLD};
  cursor: pointer;

  [data-theme="light"] & {
    background: rgba(${GOLD_RGB}, 0.05);
    border-color: rgba(${GOLD_RGB}, 0.2);
  }
`;

const DraftPanel = styled.div`
  position: fixed;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 9999;
  min-width: 240px;
  background: rgba(8, 10, 16, 0.98);
  border: 1px solid rgba(${GOLD_RGB}, 0.3);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
  }
`;

const DraftSearchBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;

const DraftSearchInput = styled.input`
  flex: 1;
  background: var(--t-inputBg);
  border-radius: 0.375rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  border: none;

  &::placeholder { color: var(--t-textGhost); }
`;

const DraftSortBtn = styled.button`
  padding: 0.375rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: rgba(${rgb.cyan}, 0.08);
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  color: ${colors.cyan};
  cursor: pointer;
`;

const DraftList = styled.div`
  max-height: 256px;
  overflow-y: auto;
  ${sandboxScrollbar}
`;

const DraftItem = styled.div`
  display: flex;
  align-items: center;

  &:hover {
    background: var(--t-inputBg);
  }
`;

const DraftItemBtn = styled.button`
  flex: 1;
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  background: none;
  border: none;
  cursor: pointer;
`;

const DraftItemDel = styled.button`
  padding: 0.5rem;
  font-size: 0.75rem;
  background: none;
  border: none;
  color: var(--t-textGhost);
  cursor: pointer;

  &:hover { color: #f87171; }
`;

const LiveBtn = styled.button`
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:hover { background: var(--t-inputBg); }
`;

const LiveDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
`;

const Body = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;

  /* Responsive: below ~900px the side-by-side panes stack vertically. CenterPane goes
     display:contents (below) so its toolbar/Summary/Preview become Body flex children; flex
     order then yields Summary → Code → Preview. */
  @container sandboxbody (max-width: 1100px) {
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
  }
`;

const Blackout = styled.div`
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(2px);
  animation: boIn 0.2s ease-out;

  @keyframes boIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;

const BlackoutMsg = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.75);
  text-align: center;
`;

const BlackoutSub = styled.p`
  margin: 0;
  font-size: 0.6875rem;
  color: rgba(${PINK_RGB}, 0.7);
  text-align: center;
  max-width: 28ch;
  line-height: 1.4;

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.85);
  }
`;

const BlackoutCloseBtn = styled.button`
  padding: 0.55rem 1.1rem;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  background: rgba(${PINK_RGB}, 0.12);
  border: 1px solid rgba(${PINK_RGB}, 0.45);
  color: ${PINK};
  text-shadow: 0 0 6px rgba(${PINK_RGB}, 0.5);
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${PINK_RGB}, 0.22);
    box-shadow: 0 0 12px rgba(${PINK_RGB}, 0.4);
  }
`;

function ReturnToMainGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="8" y="5" width="10" height="10" rx="1" />
      <path d="M2 10 L11 10" />
      <path d="M6 6 L2 10 L6 14" />
    </svg>
  );
}

// Explicitly clear PanelSidebar's inherited border-right — the DTog
// (ResizeHandle) below owns both edge hairlines of the column divider;
// HeaderLeft's border-right above lines up with the DTog's LEFT hairline
// for visual continuity top-to-bottom. Without this override we got a
// doubled line AND a 1px math-offset that broke ECL/ADDM-toggle alignment.
const FileSidebar = styled(PanelSidebar)<{ $w: number }>`
  /* On narrow the sidebar (when re-opened from its drawer) floats as an overlay so it doesn't
     squeeze the stacked Summary/Code/Preview column. Opaque backing — content scrolls under it. */
  @container sandboxbody (max-width: 1100px) {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 60;
    width: min(280px, 82%) !important;
    background: rgba(12, 9, 17, 0.985);
    box-shadow: 8px 0 28px rgba(0, 0, 0, 0.5);

    [data-theme="light"] & {
      background: var(--t-surface);
    }
  }
  width: ${(p) => p.$w}px;
  flex-shrink: 0;
  padding: 0.75rem 0.5rem;
  border-right: none;
  box-sizing: border-box;
  transition: ${(p) => (p.$w === 0 ? "width 0.2s" : "none")};
  overflow: ${(p) => (p.$w < 80 ? "hidden" : "auto")};
  ${sandboxScrollbar}

  @media (max-width: 640px) {
    width: ${(p) => (p.$w === 0 ? "0" : "33vw")};
    max-width: 33vw;
  }
`;

// DTog grip — 3 stacked horizontal bars bracketed by up/down neon triangles.
// SVG uses currentColor so the parent (ResizeHandle) drives hue + mode.
// Folder (Files toggle). Outline style — stroke uses currentColor so parent
// styled-component drives hue in both dark and light modes.
function FolderIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 7.5A1.5 1.5 0 014.5 6H9l2 2h8.5A1.5 1.5 0 0121 9.5V17a2 2 0 01-2 2H5a2 2 0 01-2-2V7.5z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Code brackets (Code toggle) — `</>` in outline SVG form.
function CodeBracketsIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 7l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 5l-4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// Summary icon — document with lines (matches the SummaryBar/SummaryText
// content shown above the Demo area).
function SummaryIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3h9l4 4v14a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M15 3v4h4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 12h8M8 16h8M8 8h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Eye icon for the Preview toggle.
function PreviewIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

// Hamburger/menu icon for the narrow-screen DDM trigger.
function MenuIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="3" y="11" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="3" y="17" width="18" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

// Pencil (Edit toggle).
function PencilIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20l4-1L20 7l-3-3L5 16l-1 4z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 6l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function DTogGrip() {
  return (
    <svg width="14" height="30" viewBox="0 0 14 30" fill="currentColor" aria-hidden="true">
      <polygon points="7,0.5 2.5,5 11.5,5" />
      <rect x="1" y="8.5" width="12" height="2" rx="1" />
      <rect x="1" y="13" width="12" height="2" rx="1" />
      <rect x="1" y="17.5" width="12" height="2" rx="1" />
      <polygon points="7,29.5 2.5,25 11.5,25" />
    </svg>
  );
}

// Expand icon for a collapsed panel tab — 3 bars (top/short/short/bottom)
// plus a neon arrow pointing INTO the panel that would re-open.
function ExpandIcon({ side }: { side: "left" | "right" }) {
  const pts = side === "left" ? "17,8 17,18 22,13" : "7,8 7,18 2,13";
  const barX = side === "left" ? 2 : 11;
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="2" y="4" width="20" height="2" rx="1" />
      <rect x={barX} y="10" width="11" height="2" rx="1" />
      <rect x={barX} y="14" width="11" height="2" rx="1" />
      <rect x="2" y="20" width="20" height="2" rx="1" />
      <polygon points={pts} />
    </svg>
  );
}

// DTog — Drag Toggle on the center of a column divider. CLOSED RECTANGLE:
// four hairlines (top/right/bottom/left) forming a full rail with a neon
// SVG grip dead-center between them. The LEFT hairline is the inside edge
// (closer to the preceding content); the RIGHT hairline is the OUTSIDE edge
// that any paired RSD above/beside the DTog must align with — see
// ~/.claude/vocabulary/DTog.md and ~/.claude/vocabulary/RSD.md.
//
// When the DTog is paired with an RSD ($pairedSide = "left" | "right"), the
// hairline on that side MUST inherit the RSD's accent color instead of the
// neutral --t-border — so the RSD's pink/gold line flows continuously into
// the DTog's outside edge, top to bottom. The other three hairlines stay
// neutral until hover/drag, where they all light up with the accent together.
//
// On hover/drag the entire rectangle glows (full-perimeter neon box-shadow).
const ResizeHandle = styled.div<{
  $dragging?: boolean;
  $edit?: boolean;
  $pairedSide?: "left" | "right";
}>`
  @container sandboxbody (max-width: 1100px) {
    display: none;
  }
  width: 8px;
  cursor: col-resize;
  flex-shrink: 0;
  position: relative;
  z-index: 5;
  box-sizing: border-box;
  border: 1px solid var(--t-border);
  background: ${(p) => (p.$dragging ? `rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.2)` : "transparent")};
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;

  ${(p) =>
    p.$pairedSide &&
    css`
      border-${p.$pairedSide}-color: rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.35);
      [data-theme="light"] & {
        border-${p.$pairedSide}-color: rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.22);
      }
    `}

  > svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.75);
    opacity: 0.8;
    transition: opacity 0.15s, filter 0.15s, color 0.15s;
    pointer-events: none;
    z-index: 1;
  }

  [data-theme="light"] & > svg {
    color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.9);
  }

  &:hover {
    background: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.1);
    border-color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.4);
    box-shadow:
      0 0 10px rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.35),
      inset 0 0 6px rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.18);
    > svg {
      opacity: 1;
      color: ${(p) => (p.$edit ? GOLD : PINK)};
      filter: drop-shadow(0 0 3px rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.55));
    }
  }

  ${(p) =>
    p.$dragging &&
    css`
      border-color: rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.6);
      box-shadow:
        0 0 14px rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.5),
        inset 0 0 8px rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.25);
      > svg {
        opacity: 1;
        color: ${p.$edit ? GOLD : PINK};
        filter: drop-shadow(0 0 4px rgba(${p.$edit ? GOLD_RGB : PINK_RGB}, 0.75));
      }
    `}
`;

const DrawerTab = styled.button<{ $side: "left" | "right" }>`
  position: absolute;
  top: 50%;
  ${(p) => p.$side}: 0;
  transform: translateY(-50%);
  z-index: 10;
  width: 20px;
  height: 48px;
  border-radius: ${(p) => (p.$side === "left" ? "0 6px 6px 0" : "6px 0 0 6px")};
  background: rgba(${PINK_RGB}, 0.08);
  border: 1px solid rgba(${PINK_RGB}, 0.25);
  border-${(p) => p.$side}: none;
  color: ${PINK};
  font-size: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    background: rgba(${PINK_RGB}, 0.18);
  }
`;

/* Collapsed files column — the same full-height rail the Atom Library
   collapses into, so both sandboxes read identically. Replaces the old
   floating mid-height tab; the modal header row is left alone. */
const FilesRail = styled.button`
  flex: 0 0 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(${PINK_RGB}, 0.05);
  border: none;
  border-right: 1px solid rgba(${PINK_RGB}, 0.2);
  color: ${PINK};
  cursor: pointer;

  &:hover {
    background: rgba(${PINK_RGB}, 0.12);
  }
`;

const FilesRailGlyph = styled.span`
  font-size: 14px;
  font-weight: 800;
`;

const FilesRailLabel = styled.span`
  writing-mode: vertical-rl;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.65);
`;

const FileGroup = styled.div`
  margin-bottom: 0.75rem;
`;

// ADDM — Accordion Dropdown.
// Uniform rule: every ADDM header is the same height and spans the full parent
// container width regardless of title length. box-sizing: border-box so width
// 100% + padding/border collapses to the parent's exact width. Right padding
// is bumped so the mini-switch sits in the same vertical line as the header
// row's ECL (CollapseAllBtn) — ~21px clear of the column divider.
const AddmHeader = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  box-sizing: border-box;
  min-height: 1.85rem;
  padding: 0.3rem 0.75rem 0.3rem 0.5rem;
  margin: 0 0 0.35rem;
  background: ${(p) => (p.$open ? `rgba(${PINK_RGB}, 0.06)` : "transparent")};
  border: 1px solid ${(p) => (p.$open ? `rgba(${PINK_RGB}, 0.22)` : "rgba(255,255,255,0.08)")};
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  color: ${(p) => (p.$open ? PINK : `rgba(${PINK_RGB}, 0.65)`)};
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: background 0.15s, border-color 0.15s, color 0.15s;

  &:hover {
    background: rgba(${PINK_RGB}, 0.1);
    border-color: rgba(${PINK_RGB}, 0.35);
    color: ${PINK};
  }

  [data-theme="light"] & {
    color: ${(p) => (p.$open ? PINK : `rgba(${PINK_RGB}, 0.75)`)};
  }
`;

const AddmLabel = styled.span`
  flex: 1;
`;

const AddmCount = styled.span`
  font-size: 0.6rem;
  color: rgba(${PINK_RGB}, 0.55);
  font-weight: 600;
`;

const AddmBody = styled.div<{ $open: boolean }>`
  display: ${(p) => (p.$open ? "block" : "none")};
`;

const FileItem = styled(PanelSidebarItem).attrs({ $accent: "pink" })`
  font-family: var(--font-geist-mono), monospace;
`;

const FileItemLabel = styled.span`
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  font-weight: 700;
`;

// "NEW" pill that hugs the right of a file-list row the first time a user
// sees a freshly-added sandbox entry. Pink neon — bright border + text
// shadow + box-shadow so it reads as an alert, not a subdued label. The
// row's IntersectionObserver (see FileEntry) fires once when the tag is
// visible in the sidebar scroll viewport and marks the key as seen, so
// the tag disappears permanently for that user on subsequent renders.
const NewComponentBtn = styled.button`
  margin-top: 4px;
  width: 100%;
  text-align: left;
  padding: 7px 10px;
  font-size: 11.5px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.8);
  background: transparent;
  border: 1px dashed rgba(${PINK_RGB}, 0.4);
  border-radius: 8px;
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.08);
    color: ${PINK};
  }
`;

const NewTag = styled.span`
  margin-left: auto;
  flex-shrink: 0;
  padding: 0.1rem 0.35rem;
  font-size: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-family: var(--font-geist-sans, system-ui), sans-serif;
  color: ${PINK};
  background: rgba(${PINK_RGB}, 0.15);
  border: 1px solid rgba(${PINK_RGB}, 0.6);
  border-radius: 999px;
  text-shadow: 0 0 4px rgba(${PINK_RGB}, 0.85);
  box-shadow:
    0 0 6px rgba(${PINK_RGB}, 0.5),
    inset 0 0 4px rgba(${PINK_RGB}, 0.25);
  transition: opacity 0.4s ease;

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.12);
    text-shadow: none;
    box-shadow: 0 0 4px rgba(${PINK_RGB}, 0.4);
  }
`;

const FileItemSub = styled.span<{ $active?: boolean }>`
  font-size: 0.625rem;
  color: ${(p) => (p.$active ? `rgba(${PINK_RGB}, 0.85)` : `rgba(${PINK_RGB}, 0.55)`)};
  white-space: nowrap;

  [data-theme="light"] & {
    color: ${(p) => (p.$active ? PINK : `rgba(${PINK_RGB}, 0.75)`)};
  }
`;

const CenterPane = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  container-type: inline-size;
  container-name: sandboxcenter;

  /* On narrow, dissolve so the toolbar/Summary/Preview join the Body's vertical stack and can
     be interleaved (by flex order) with the Code panel. */
  @container sandboxbody (max-width: 1100px) {
    display: contents;
  }
`;

// Flat mount for the catalog-block DATA editor: its internal sections (Scope & Deploy /
// Preview / Edit) are the top-level toggleable sections — no PreviewSection wrapper.
const CatalogEditorMount = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;

  @container sandboxbody (max-width: 1100px) {
    order: 4;
    width: 100%;
    flex: 0 0 auto;
  }
`;

const SummaryBar = styled.div`
  @container sandboxbody (max-width: 1100px) {
    order: 2;
    width: 100%;
  }
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
  background: rgba(${PINK_RGB}, 0.03);

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.02);
  }
`;

const SummaryToggle = styled.button`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
  padding: 0.5rem 1.25rem;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
`;

const SummaryTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const SummaryKeyRow = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
`;

const SummaryLabel = styled.span`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${PINK};
  flex-shrink: 0;

  @container sandboxcenter (max-width: 340px) {
    display: none;
  }
`;

const SummaryKey = styled.span`
  font-size: 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-text);
  opacity: 0.85;
  overflow-wrap: anywhere;
  min-width: 0;
`;

const SummaryKeyAcronym = styled.span`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${PINK};
  margin-right: 0.4rem;
`;

const SummaryBody = styled.div`
  padding: 0 1.25rem 1rem;
  max-width: 56rem;
`;

const SummaryText = styled.p`
  font-size: 0.75rem;
  color: var(--t-text);
  opacity: 0.75;
  line-height: 1.6;
  margin: 0 0 0.5rem;
`;

const UsageLabel = styled.span`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${PINK};
  margin-right: 0.5rem;
`;

const UsageText = styled.span`
  font-size: 0.6875rem;
  color: rgba(${PINK_RGB}, 0.75);
  line-height: 1.6;

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.9);
  }
`;

const Viewport = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.25);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.02);
  }
`;

// Independently-collapsible Preview section (its own header + switch, decoupled
// from Summary). Fills the remaining height when open; collapses to just the
// header when closed.
const PreviewSection = styled.div<{ $open: boolean }>`
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: ${(p) => (p.$open ? "1 1 auto" : "0 0 auto")};

  @container sandboxbody (max-width: 1100px) {
    order: 4;
    width: 100%;
    flex: 0 0 auto !important;
    min-height: ${(p) => (p.$open ? "320px" : "0")};
  }
`;

const SectionHeaderBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.5rem 1.25rem;
  background: rgba(${PINK_RGB}, 0.03);
  border: none;
  border-bottom: 1px solid var(--t-border);
  cursor: pointer;
  flex-shrink: 0;

  [data-theme="light"] & { background: rgba(${PINK_RGB}, 0.02); }
`;

const SectionIcon = styled.span`
  display: inline-flex;
  align-items: center;
  color: ${PINK};
  line-height: 0;
  > svg { filter: drop-shadow(0 0 4px rgba(${PINK_RGB}, 0.5)); }
  [data-theme="light"] & > svg { filter: none; }
`;

// Section label that collapses to its icon when the center column is tight.
const SectionLabel = styled.span`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${PINK};
  flex-shrink: 0;

  @container sandboxcenter (max-width: 340px) {
    display: none;
  }
`;

const DemoArea = styled.div`
  flex: 1;
  overflow: auto;
  padding: 2rem;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  ${sandboxScrollbar}

  [data-theme="light"] & {
    background: #1a1028;
    border-radius: 0.75rem;
    margin: 0.5rem;
  }
`;

const DemoWrap = styled.div`
  width: 100%;
  max-width: 42rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
`;

const ClaudeWrap = styled.div`
  flex-shrink: 0;
`;

const EmptyCenter = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(${PINK_RGB}, 0.7);
  font-size: 0.875rem;

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.85);
  }
`;

// ── Page Templates preview pane ─────────────────────────────────────────
// Shown in CenterPane when an entry in the "Page Templates" sidebar group
// is active. Read-only metadata view for step 2c; the live PageRenderer
// mount is deferred to step 2d so this PR stays small.

const TemplatePreviewWrap = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 1.5rem 1.75rem;
  gap: 1rem;
  ${sandboxScrollbar}
`;

const TemplatePreviewHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--t-border);
`;

const TemplatePreviewLabel = styled.h2`
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: ${PINK};
`;

const TemplatePreviewId = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;

const TemplateMetaRow = styled.div`
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 0.5rem 1rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
`;

const TemplateMetaKey = styled.span`
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.625rem;
  font-weight: 700;
  color: var(--t-textFaint);
`;

const TemplateMetaVal = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-text);
  word-break: break-word;
`;

const TemplateDescription = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--t-text);
`;

const TemplateThumb = styled.img`
  max-width: 100%;
  max-height: 280px;
  align-self: flex-start;
  border-radius: 6px;
  border: 1px solid var(--t-border);
`;

const TemplateStatusPill = styled.span<{ $published: boolean }>`
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.5rem;
  font-size: 0.5625rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border-radius: 999px;
  color: ${(p) => (p.$published ? colors.cyan : colors.gold)};
  background: rgba(
    ${(p) => (p.$published ? rgb.cyan : rgb.gold)},
    0.1
  );
  border: 1px solid
    rgba(${(p) => (p.$published ? rgb.cyan : rgb.gold)}, 0.45);
`;

const TemplateLoading = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--t-textFaint);
  font-size: 0.8125rem;
`;

const TemplateHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

const DeployTemplateBtn = styled.button`
  appearance: none;
  border-radius: 0.375rem;
  border: 1px solid rgba(${rgb.gold}, 0.5);
  background: rgba(${rgb.gold}, 0.12);
  color: ${colors.gold};
  font-size: 0.6875rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.3125rem 0.75rem;
  cursor: pointer;
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.22);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.45);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-theme="light"] & { text-shadow: none; }
`;

const TemplateDeployError = styled.div`
  font-size: 0.6875rem;
  color: #ef4444;
  font-weight: 600;
`;

const EditTemplateBtn = styled(DeployTemplateBtn)`
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.08);
  color: var(--t-text);
  text-shadow: none;
  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 0 0 8px rgba(255, 255, 255, 0.25);
  }
`;

const SaveTemplateBtn = styled(DeployTemplateBtn)`
  border-color: rgba(74, 222, 128, 0.55);
  background: rgba(74, 222, 128, 0.15);
  color: rgb(134, 239, 172);
  text-shadow: 0 0 6px rgba(74, 222, 128, 0.45);
  &:hover:not(:disabled) {
    background: rgba(74, 222, 128, 0.25);
    box-shadow: 0 0 10px rgba(74, 222, 128, 0.45);
  }
  [data-theme="light"] & { color: rgb(22, 101, 52); text-shadow: none; }
`;

const CancelTemplateBtn = styled(DeployTemplateBtn)`
  border-color: rgba(255, 255, 255, 0.25);
  background: transparent;
  color: var(--t-textFaint);
  text-shadow: none;
  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.08);
    box-shadow: none;
  }
`;

const TemplateDeploySuccess = styled.div`
  margin-top: 0.375rem;
  padding: 0.4375rem 0.625rem;
  background: rgba(74, 222, 128, 0.1);
  border: 1px solid rgba(74, 222, 128, 0.35);
  border-radius: 0.375rem;
  font-size: 0.6875rem;
  color: rgb(187, 247, 208);
  [data-theme="light"] & { color: rgb(22, 101, 52); }
`;

const TemplateDeploySuccessRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const TemplateDeploySuccessLabel = styled.span`
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.625rem;
  opacity: 0.85;
`;

const TemplateDeploySuccessPath = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.6875rem;
  opacity: 0.95;
`;

const TemplateDeploySuccessSha = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.6875rem;
  padding: 0.0625rem 0.375rem;
  border-radius: 0.1875rem;
  background: rgba(0, 0, 0, 0.25);
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.06); }
`;

const TemplateDeploySuccessTag = styled.span`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.8;
`;

const RevertTemplateBtn = styled(DeployTemplateBtn)`
  margin-left: auto;
  border-color: rgba(248, 113, 113, 0.5);
  background: rgba(248, 113, 113, 0.12);
  color: rgb(252, 165, 165);
  text-shadow: 0 0 6px rgba(248, 113, 113, 0.4);
  &:hover:not(:disabled) {
    background: rgba(248, 113, 113, 0.2);
    box-shadow: 0 0 10px rgba(248, 113, 113, 0.4);
  }
  [data-theme="light"] & { color: rgb(153, 27, 27); text-shadow: none; }
`;

const TemplateLivePreviewFrame = styled.div`
  margin: 0 1.25rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.25);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.6);
    border-color: rgba(0, 0, 0, 0.12);
  }
`;

const TemplateLivePreviewLabel = styled.div`
  padding: 0.375rem 0.75rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  background: rgba(0, 0, 0, 0.4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.04);
    border-bottom-color: rgba(0, 0, 0, 0.08);
  }
`;

const TemplateLivePreviewIframe = styled.iframe`
  width: 100%;
  height: 36rem;
  border: 0;
  background: white;
  display: block;
`;

const TemplateLivePreviewNote = styled.div`
  padding: 0.375rem 0.75rem;
  font-size: 0.625rem;
  color: var(--t-textFaint);
  font-style: italic;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

const TemplateSectionsList = styled.div`
  margin: 0 1.25rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.375rem;
  background: rgba(0, 0, 0, 0.2);
  overflow: hidden;
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.03); border-color: rgba(0, 0, 0, 0.08); }
`;

const TemplateSectionsListHeader = styled.div`
  padding: 0.375rem 0.625rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  background: rgba(0, 0, 0, 0.25);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.04); }
`;

const TemplateSectionRow = styled.div`
  display: grid;
  grid-template-columns: 1.5rem 9rem 1fr auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 0.6875rem;
  &:last-of-type { border-bottom: none; }
`;

const TemplateSectionIdx = styled.span`
  color: var(--t-textFaint);
  text-align: right;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

const TemplateSectionType = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--t-text);
  font-weight: 600;
`;

const TemplateSectionPreview = styled.span`
  color: var(--t-textFaint);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.625rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: help;
`;

const TemplateSectionBtnGroup = styled.div`
  display: flex;
  gap: 0.25rem;
`;

const TemplateSectionBtn = styled.button`
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.05);
  color: var(--t-text);
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.25rem;
  cursor: pointer;
  font-size: 0.75rem;
  line-height: 1;
  padding: 0;
  &:hover:not(:disabled) { background: rgba(255, 255, 255, 0.12); }
  &:disabled { opacity: 0.35; cursor: not-allowed; }
`;

const TemplateSectionBtnDanger = styled(TemplateSectionBtn)`
  border-color: rgba(248, 113, 113, 0.35);
  color: rgb(252, 165, 165);
  &:hover:not(:disabled) {
    background: rgba(248, 113, 113, 0.15);
    border-color: rgba(248, 113, 113, 0.55);
  }
  [data-theme="light"] & { color: rgb(153, 27, 27); }
`;

const TemplateAddSectionRow = styled.div`
  padding: 0.375rem 0.625rem;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
  ${TemplateSectionBtn} {
    width: auto;
    padding: 0.25rem 0.75rem;
    font-size: 0.6875rem;
    font-weight: 600;
  }
`;

const TemplateSectionsHint = styled.div`
  margin: 0 1.25rem 0.5rem;
  padding: 0.4375rem 0.625rem;
  font-size: 0.625rem;
  color: rgb(252, 165, 165);
  background: rgba(248, 113, 113, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.25);
  border-radius: 0.25rem;
  font-style: italic;
`;

const TemplateEditTextarea = styled.textarea`
  width: calc(100% - 2.5rem);
  margin: 0 1.25rem 1rem;
  min-height: 22rem;
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  line-height: 1.45;
  padding: 0.625rem 0.75rem;
  background: rgba(0, 0, 0, 0.35);
  color: var(--t-text);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 0.375rem;
  outline: none;
  &:focus {
    border-color: rgba(${rgb.gold}, 0.55);
    box-shadow: 0 0 0 2px rgba(${rgb.gold}, 0.18);
  }
  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.04);
    border-color: rgba(0, 0, 0, 0.12);
  }
`;


const CodePane = styled.div<{ $w: number }>`
  @container sandboxbody (max-width: 1100px) {
    order: 3;
    width: 100% !important;
    max-height: 50vh;
    flex-shrink: 1;
  }
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: ${(p) => p.$w}px;
  overflow: hidden;
  transition: ${(p) => (p.$w === 0 ? "width 0.2s" : "none")};
  background: rgba(4, 6, 10, 0.7);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.02);
  }
`;

const CodeHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

const CodeLabel = styled.span<{ $edit?: boolean }>`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => (p.$edit ? GOLD : PINK)};
`;

const CodeTag = styled.span`
  font-size: 0.5625rem;
  font-family: var(--font-geist-mono), monospace;
  color: rgba(${PINK_RGB}, 0.7);

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.85);
  }
`;

const CodeEditorWrap = styled.div`
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const CodeEditor = styled.textarea`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  padding: 0.75rem;
  resize: none;
  color: var(--t-text);
  opacity: 0.85;
  line-height: 1.55;
  border: none;
  ${sandboxScrollbar}
`;

const SearchBar = styled.div`
  position: absolute;
  top: 4px;
  right: 16px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(8, 10, 16, 0.96);
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: var(--t-border);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  }
`;

const SearchInput = styled.input`
  width: 180px;
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(${PINK_RGB}, 0.2);
  color: var(--t-text);
  outline: none;

  &:focus {
    border-color: rgba(${PINK_RGB}, 0.5);
  }

  [data-theme="light"] & {
    background: var(--t-inputBg);
    border-color: var(--t-border);
    &:focus { border-color: rgba(${PINK_RGB}, 0.4); }
  }
`;

const SearchCount = styled.span`
  font-size: 0.5625rem;
  font-family: var(--font-geist-mono), monospace;
  color: rgba(${PINK_RGB}, 0.7);
  white-space: nowrap;
  min-width: 48px;
  text-align: center;

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.85);
  }
`;

const SearchNavBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(${PINK_RGB}, 0.25);
  background: rgba(${PINK_RGB}, 0.06);
  color: ${PINK};
  font-size: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover { background: rgba(${PINK_RGB}, 0.14); }
  &:disabled { opacity: 0.3; cursor: default; }
`;

const SearchCloseBtn = styled.button`
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background: none;
  border: none;
  color: var(--t-textMuted);
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover { color: var(--t-text); }
`;

const SearchCaseBtn = styled.button<{ $active?: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid ${(p) => (p.$active ? `rgba(${PINK_RGB}, 0.5)` : "rgba(255,255,255,0.1)")};
  background: ${(p) => (p.$active ? `rgba(${PINK_RGB}, 0.12)` : "transparent")};
  color: ${(p) => (p.$active ? PINK : "var(--t-textMuted)")};
  font-size: 9px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CodeTabBar = styled.div`
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--t-border);
`;

const CodeTabBtn = styled.button<{ $active?: boolean }>`
  flex: 1;
  padding: 0.375rem 0.75rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: ${(p) => (p.$active ? "var(--t-inputBg)" : "transparent")};
  border: none;
  border-bottom: 2px solid ${(p) => (p.$active ? PINK : "transparent")};
  color: ${(p) => (p.$active ? PINK : "var(--t-textFaint)")};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    color: ${PINK};
  }
`;

const CodeFooter = styled.div`
  padding: 0.5rem 1rem;
  font-size: 0.5625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  flex-shrink: 0;
  border-top: 1px solid var(--t-border);
  color: var(--t-textFaint);
`;

const DraftSbdmWrap = styled.div`
  position: relative;
`;

const DraftArrow = styled.span`
  font-size: 8px;
`;

const DraftNumber = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${GOLD};
`;

const DraftDate = styled.span`
  margin-left: 0.5rem;
  font-size: 0.625rem;
  color: rgba(${GOLD_RGB}, 0.7);

  [data-theme="light"] & {
    color: rgba(${GOLD_RGB}, 0.85);
  }
`;

const FileItemsWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

const FileItemRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.375rem;
`;

// ── New-entry tracking ───────────────────────────────────────────────
// Persist the set of sandbox entry keys the user has scrolled past at
// least once. On first ever visit (no value in localStorage), seed the
// set with every current REGISTRY key so NO entries flash "NEW" — the
// baseline is "you've already seen everything that exists today." On
// subsequent visits, any key in REGISTRY that isn't in the seen set is
// "new" and shows a NewTag next to its file-list row. The IntersectionObserver
// in FileEntry marks a key seen the first time its row becomes ≥50%
// visible inside the sidebar scroll viewport.

const SANDBOX_SEEN_STORAGE = "sandbox-seen-keys-v1";

function loadSeenKeys(): Set<string> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SANDBOX_SEEN_STORAGE);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function persistSeenKeys(seen: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SANDBOX_SEEN_STORAGE, JSON.stringify([...seen]));
  } catch {
    /* ignore quota / disabled storage */
  }
}

function useNewKeys() {
  const [newKeys, setNewKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const currentKeys = REGISTRY.map((e) => e.key);
    const seen = loadSeenKeys();
    if (seen === null) {
      // First visit — seed seen-set with every existing key so nothing
      // flashes "NEW" for brand-new users.
      persistSeenKeys(new Set(currentKeys));
      setNewKeys(new Set());
      return;
    }
    const news = new Set<string>();
    for (const k of currentKeys) if (!seen.has(k)) news.add(k);
    setNewKeys(news);
  }, []);

  const markSeen = useCallback((key: string) => {
    setNewKeys((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      const seen = loadSeenKeys() ?? new Set<string>();
      seen.add(key);
      persistSeenKeys(seen);
      return next;
    });
  }, []);

  return { newKeys, markSeen };
}

// One row in the Files sidebar. The NEW tag behaves like a read-receipt:
// it disappears permanently the first time the user clicks the row to
// open that sandbox entry. No scroll / intersection tracking — seeing
// the tag isn't enough, the user has to actually engage with the entry.
function FileEntry({
  entry,
  active,
  isNew,
  onClick,
  onSeen,
}: {
  entry: SandboxEntry;
  active: boolean;
  isNew: boolean;
  onClick: () => void;
  onSeen: (key: string) => void;
}) {
  const isAbbrev = entry.key.length <= 5;
  const subText = entry.name
    .replace(`${entry.key} — `, "")
    .replace(entry.key, "")
    .trim();

  const handleClick = () => {
    if (isNew) onSeen(entry.key);
    onClick();
  };

  return (
    <FileItem $active={active} onClick={handleClick}>
      <FileItemRow>
        <FileItemLabel>{isAbbrev ? entry.key : entry.name}</FileItemLabel>
        {isAbbrev && subText && (
          <FileItemSub $active={active}>{subText}</FileItemSub>
        )}
        {isNew && <NewTag aria-label="New sandbox entry">NEW</NewTag>}
      </FileItemRow>
    </FileItem>
  );
}

// Preview for a DB-backed page template selected in the sidebar. Read-only
// in the Library surface; workshop surface shows Deploy (status → published)
// plus an Edit affordance that swaps the metadata view for a JSON textarea
// over model_json. v1 of the editor — a structured per-section editor will
// replace this once the page-editor component is composable here.
function TemplatePreview({
  template,
  onDeploy,
  deploying,
  deployError,
  onSave,
  saving,
  saveError,
  onSaved,
  deployResult,
  onRevert,
  reverting,
  revertError,
}: {
  template: PageTemplateSummary;
  onDeploy?: (templateId: string) => void;
  deploying?: boolean;
  deployError?: string | null;
  onSave?: (templateId: string, model: unknown) => Promise<void>;
  saving?: boolean;
  saveError?: string | null;
  onSaved?: () => void;
  deployResult?: { sha: string | null; path: string; promotedTo: "published" | null };
  onRevert?: (templateId: string, sha: string) => void;
  reverting?: boolean;
  revertError?: string | null;
}) {
  const [full, setFull] = useState<{
    thumbnail: string | null;
    model: unknown;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftJson, setDraftJson] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  // Live parse of draftJson into a model object so the sections-list view
  // can reflect edits made in the textarea (and vice versa). Returns null
  // when the JSON is not parseable, but does NOT surface an error there —
  // parseError is only set on Save attempts. This keeps the sections list
  // helpful while the user is mid-edit.
  const draftModel = useMemo(() => {
    try {
      const parsed = JSON.parse(draftJson);
      if (parsed && typeof parsed === "object") return parsed as {
        chrome?: { navEnabled?: boolean; footerEnabled?: boolean; footerHeight?: number };
        sections?: Array<{
          id?: string;
          type?: string;
          enabled?: boolean;
          config?: { props?: Record<string, unknown> };
        }>;
        [k: string]: unknown;
      };
    } catch {
      // ignore — sections list will hide while JSON is invalid mid-edit
    }
    return null;
  }, [draftJson]);

  // Helper: mutate the draftModel via callback, re-serialize to JSON,
  // push into draftJson. Used by reorder/delete/add buttons.
  const updateDraft = useCallback(
    (mutate: (m: NonNullable<typeof draftModel>) => void) => {
      if (!draftModel) return;
      const next = JSON.parse(JSON.stringify(draftModel)) as NonNullable<typeof draftModel>;
      mutate(next);
      setDraftJson(JSON.stringify(next, null, 2));
    },
    [draftModel],
  );

  const sectionsView = draftModel?.sections;

  useEffect(() => {
    let cancelled = false;
    setFull(null);
    setLoading(true);
    setEditing(false);
    setParseError(null);
    fetch(
      `/api/editor/shared-templates/${encodeURIComponent(template.templateId)}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d?.template) return;
        setFull({
          thumbnail: d.template.thumbnail ?? null,
          model: d.template.model,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [template.templateId]);

  const thumb = full?.thumbnail ?? template.thumbnail;
  // Deploy serializes DB row → .ts file + commit. Available for both
  // sandbox and published rows (sandbox also gets the status flip side
  // effect server-side).
  const canDeploy = !!onDeploy;
  const canEdit = !!onSave;

  const startEdit = () => {
    if (!full) return;
    setDraftJson(JSON.stringify(full.model, null, 2));
    setParseError(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraftJson("");
    setParseError(null);
  };

  const handleSave = async () => {
    if (!onSave) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(draftJson);
    } catch (e) {
      setParseError(
        e instanceof Error ? `Invalid JSON: ${e.message}` : "Invalid JSON",
      );
      return;
    }
    setParseError(null);
    try {
      await onSave(template.templateId, parsed);
      setFull((prev) => (prev ? { ...prev, model: parsed } : prev));
      setEditing(false);
      onSaved?.();
    } catch {
      // saveError surfaced by parent; leave editing open so the user can retry
    }
  };

  return (
    <TemplatePreviewWrap>
      <TemplatePreviewHeader>
        <TemplatePreviewLabel>{template.label}</TemplatePreviewLabel>
        <TemplatePreviewId>{template.templateId}</TemplatePreviewId>
        <TemplateHeaderRow>
          <TemplateStatusPill $published={template.status === "published"}>
            {template.status}
          </TemplateStatusPill>
          {canEdit && !editing && (
            <EditTemplateBtn
              onClick={startEdit}
              disabled={loading || !full}
              title={!full ? "Loading template…" : "Edit model JSON"}
            >
              Edit
            </EditTemplateBtn>
          )}
          {canEdit && editing && (
            <>
              <SaveTemplateBtn onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </SaveTemplateBtn>
              <CancelTemplateBtn onClick={cancelEdit} disabled={saving}>
                Cancel
              </CancelTemplateBtn>
            </>
          )}
          {canDeploy && !editing && (
            <DeployTemplateBtn
              onClick={() => onDeploy?.(template.templateId)}
              disabled={deploying}
              title="Serialize the DB row back to its .ts source file + auto-commit the monorepo"
            >
              {deploying ? "Deploying…" : "Deploy to code"}
            </DeployTemplateBtn>
          )}
        </TemplateHeaderRow>
        {deployError && <TemplateDeployError>{deployError}</TemplateDeployError>}
        {parseError && <TemplateDeployError>{parseError}</TemplateDeployError>}
        {saveError && <TemplateDeployError>{saveError}</TemplateDeployError>}
        {revertError && <TemplateDeployError>{revertError}</TemplateDeployError>}
        {deployResult && !editing && (
          <TemplateDeploySuccess>
            <TemplateDeploySuccessRow>
              <TemplateDeploySuccessLabel>Deployed →</TemplateDeploySuccessLabel>
              <TemplateDeploySuccessPath>{deployResult.path}</TemplateDeploySuccessPath>
              {deployResult.sha && (
                <TemplateDeploySuccessSha
                  title={`Commit ${deployResult.sha}`}
                >
                  {deployResult.sha.slice(0, 7)}
                </TemplateDeploySuccessSha>
              )}
              {deployResult.promotedTo && (
                <TemplateDeploySuccessTag>
                  → {deployResult.promotedTo}
                </TemplateDeploySuccessTag>
              )}
              {deployResult.sha && onRevert && (
                <RevertTemplateBtn
                  onClick={() => onRevert(template.templateId, deployResult.sha!)}
                  disabled={reverting}
                  title="Create a new revert commit for the deploy above"
                >
                  {reverting ? "Reverting…" : "Undo"}
                </RevertTemplateBtn>
              )}
            </TemplateDeploySuccessRow>
          </TemplateDeploySuccess>
        )}
      </TemplatePreviewHeader>
      {template.description && (
        <TemplateDescription>{template.description}</TemplateDescription>
      )}
      {editing ? (
        <>
          {sectionsView && sectionsView.length > 0 && (
            <TemplateSectionsList>
              <TemplateSectionsListHeader>
                Sections ({sectionsView.length}) — JSON below stays canonical
              </TemplateSectionsListHeader>
              {sectionsView.map((s, i) => {
                const props = s.config?.props ?? {};
                const keyProps = Object.entries(props)
                  .filter(([, v]) => typeof v !== "object" || v === null)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}=${typeof v === "string" ? v : JSON.stringify(v)}`)
                  .join(" · ");
                return (
                  <TemplateSectionRow key={s.id ?? `idx-${i}`}>
                    <TemplateSectionIdx>{i + 1}</TemplateSectionIdx>
                    <TemplateSectionType>{String(s.type ?? "?")}</TemplateSectionType>
                    <TemplateSectionPreview title={JSON.stringify(props, null, 2)}>
                      {keyProps || "(no key props)"}
                    </TemplateSectionPreview>
                    <TemplateSectionBtnGroup>
                      <TemplateSectionBtn
                        disabled={i === 0}
                        onClick={() =>
                          updateDraft((m) => {
                            const arr = m.sections!;
                            [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                          })
                        }
                        aria-label="Move section up"
                        title="Move up"
                      >
                        ↑
                      </TemplateSectionBtn>
                      <TemplateSectionBtn
                        disabled={i === sectionsView.length - 1}
                        onClick={() =>
                          updateDraft((m) => {
                            const arr = m.sections!;
                            [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
                          })
                        }
                        aria-label="Move section down"
                        title="Move down"
                      >
                        ↓
                      </TemplateSectionBtn>
                      <TemplateSectionBtnDanger
                        onClick={() =>
                          updateDraft((m) => {
                            m.sections!.splice(i, 1);
                          })
                        }
                        aria-label="Delete section"
                        title="Delete"
                      >
                        ✕
                      </TemplateSectionBtnDanger>
                    </TemplateSectionBtnGroup>
                  </TemplateSectionRow>
                );
              })}
              <TemplateAddSectionRow>
                <TemplateSectionBtn
                  onClick={async () => {
                    const type = await askPrompt({
                      title: "New section",
                      message: "New section type (catalog entry id, e.g. 'text-rich-text'):",
                      placeholder: "text-rich-text",
                    });
                    if (!type) return;
                    updateDraft((m) => {
                      if (!m.sections) m.sections = [];
                      m.sections.push({
                        id: crypto.randomUUID(),
                        type,
                        enabled: true,
                        config: { props: {} },
                      });
                    });
                  }}
                >
                  + Add section
                </TemplateSectionBtn>
              </TemplateAddSectionRow>
            </TemplateSectionsList>
          )}
          {!sectionsView && draftJson.trim() && (
            <TemplateSectionsHint>
              JSON not parseable yet — sections list hidden. Edit below to fix.
            </TemplateSectionsHint>
          )}
          <TemplateEditTextarea
            value={draftJson}
            onChange={(e) => setDraftJson(e.target.value)}
            spellCheck={false}
            aria-label="Template model JSON"
          />
        </>
      ) : (
        <>
          <TemplateMetaRow>
            <TemplateMetaKey>Category</TemplateMetaKey>
            <TemplateMetaVal>{template.category}</TemplateMetaVal>
            <TemplateMetaKey>Suggested slug</TemplateMetaKey>
            <TemplateMetaVal>{template.suggestedSlug}</TemplateMetaVal>
            <TemplateMetaKey>Suggested title</TemplateMetaKey>
            <TemplateMetaVal>{template.suggestedTitle}</TemplateMetaVal>
            <TemplateMetaKey>Updated</TemplateMetaKey>
            <TemplateMetaVal>
              {new Date(template.updatedAt).toLocaleString()}
            </TemplateMetaVal>
            {template.publishedAt && (
              <>
                <TemplateMetaKey>Published</TemplateMetaKey>
                <TemplateMetaVal>
                  {new Date(template.publishedAt).toLocaleString()}
                </TemplateMetaVal>
              </>
            )}
          </TemplateMetaRow>
          <TemplateLivePreviewFrame>
            <TemplateLivePreviewLabel>
              Live preview · iframe → tgv.com
            </TemplateLivePreviewLabel>
            <TemplateLivePreviewIframe
              src={`${
                process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com"
              }/preview/template/${encodeURIComponent(template.templateId)}`}
              title={`Live preview of ${template.label}`}
              sandbox="allow-same-origin allow-scripts"
              loading="lazy"
            />
            {thumb && (
              <TemplateLivePreviewNote>
                Static thumbnail also available: {thumb}
              </TemplateLivePreviewNote>
            )}
          </TemplateLivePreviewFrame>
        </>
      )}
    </TemplatePreviewWrap>
  );
}

const StyleFooterRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
`;

const AutoSavedFlash = styled.span<{ $visible: boolean }>`
  font-size: 0.5625rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.7);
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  transition: opacity ${(p) => (p.$visible ? "0.15s" : "1.5s")} ease;
  pointer-events: none;
  white-space: nowrap;
`;

// ── Component ────────────────────────────────────────────────────

// (Snap threshold = each panel's own MIN — see useResizePanel: below minW the drag collapses.)
// Wide enough that file names + subpaths never clip — users can still drag
// the DTog to shrink; the default must not require horizontal scroll.
const SIDEBAR_DEFAULT = 340;
const CODE_DEFAULT = 420;
// Floor = the narrowest width where "Sandbox" + the stacked draft/picker pills stay fully
// viewable. Dragging below this snaps the panel fully collapsed (never squeezes the heading).
const SIDEBAR_MIN = 280;
const CODE_MIN = 200;

// DTog click-vs-drag threshold: if the pointer moves less than this many pixels
// before release, the gesture is treated as a plain click and collapses the
// panel (snap). Anything beyond it is a drag and resizes normally.
const DTOG_CLICK_SLOP = 4;

function useResizePanel(
  defaultW: number,
  minW: number,
  side: "left" | "right",
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [width, setWidth] = useState(defaultW);
  const [snapped, setSnapped] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const startW = useRef(0);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    startX.current = e.clientX;
    startW.current = width || defaultW;
    setDragging(true);
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX.current;
      if (!moved && Math.abs(dx) < DTOG_CLICK_SLOP) return;
      moved = true;
      const raw = side === "left" ? startW.current + dx : startW.current - dx;
      // Below the panel's minimum the drag snaps it fully collapsed — never squeeze the
      // content narrower than its viewable floor (minW is the hard floor, not a clamp).
      if (raw < minW) {
        setWidth(0);
        setSnapped(true);
      } else {
        setWidth(raw);
        setSnapped(false);
      }
    };
    const onUp = () => {
      setDragging(false);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      if (!moved) {
        // Plain click on the DTog grip → collapse (snap) the panel. A second
        // click on the restore tab brings it back; no drag required to close.
        setWidth(0);
        setSnapped(true);
      }
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  }, [width, defaultW, minW, side]);

  const restore = useCallback(() => {
    setWidth(defaultW);
    setSnapped(false);
  }, [defaultW]);

  const snap = useCallback(() => {
    setWidth(0);
    setSnapped(true);
  }, []);

  return { width: snapped ? 0 : width, snapped, dragging, onPointerDown, restore, snap };
}

type SandboxMode = "main" | "popout";
const BC_NAME = "sandbox";
const POPOUT_STALE_MS = 3000;
const POPOUT_HEARTBEAT_MS = 1200;

export default function SandboxModal({
  onClose,
  mode = "main",
  title = "Sandbox",
  surface = "workshop",
  initialView,
  urlSync = true,
}: {
  onClose: () => void;
  mode?: SandboxMode;
  /**
   * Drawer/header title. Defaults to "Sandbox" (opened from the dashboard
   * Sandbox tile). Pass "Component Library" when opening from the Library
   * modal so the same modal reads as a catalog rather than a workshop.
   */
  title?: string;
  /**
   * 'workshop' (default) = full edit/draft/deploy UI for admins (the
   * Sandbox tile entry point). 'library' = read-only browse mode, hides
   * edit toggle, draft picker, edit toolbar, and admin-only menu items.
   * Same underlying registry; different capabilities. Launched from the
   * LibraryModal's Component Library tile.
   */
  surface?: "library" | "workshop";
  /** Open straight to one column — a search result for a child surface. */
  initialView?: string;
  /** false when a page mounts its own Sandbox (the editor) — only the global one owns the URL. */
  urlSync?: boolean;
}) {
  useModalLifecycle();
  // Start with NO selection (Gio 2026-07-08): the picker SBDM shows its blank
  // "Pick a component…" search bar (type to filter, or open the arrow and
  // scroll) instead of defaulting to the first registry entry (ResetButton).
  // A shared link can name a component entry: ?tile=Sandbox&view=c:<registry key>.
  const [activeKey, setActiveKey] = useState<string>(initialView?.startsWith("c:") ? initialView.slice(2) : "");
  // Sandbox view — "components" (classic registry sandbox) | "atoms" (Atom
  // Library Sandbox). Switched by the header PillBar; the atoms view swaps
  // the entire Body for AtomLabView and hides the components-only chrome.
  const [labView, setLabView] = useState<"templates" | "components" | "atoms" | "svg">(
    initialView === "templates" || initialView === "atoms" || initialView === "svg"
      ? initialView
      : "components",
  );
  // The address bar follows the Sandbox view and, in Components, the open entry.
  usePaneUrl("Sandbox", labView === "components" ? (activeKey ? `c:${activeKey}` : "components") : labView, urlSync && mode === "main");
  // Header slot the Atom Lab portals its atom DDM into when its menu drawer
  // is collapsed (drawer-collapsed → DDM-on-header-row behavior).
  const [atomHeaderSlot, setAtomHeaderSlot] = useState<HTMLDivElement | null>(null);
  // Atom to open the Atom Library on — set when the SVG Lab applies an SVG.
  const [pendingAtomKey, setPendingAtomKey] = useState<string | null>(null);
  // Component Composer: null = closed, "" = a fresh component, id = editing one.
  const [composerId, setComposerId] = useState<string | null>(null);
  const [savedComponents, setSavedComponents] = useState<ComponentDoc[]>([]);
  const [savedOpen, setSavedOpen] = useState(true);

  const loadSavedComponents = useCallback(() => {
    fetch("/api/atom-lab/components")
      .then((r) => (r.ok ? r.json() : { docs: [] }))
      .then((d: { docs?: ComponentDoc[] }) => setSavedComponents(d.docs ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSavedComponents();
  }, [loadSavedComponents]);
  const [popoutActive, setPopoutActive] = useState(false);
  const [fsOpen, setFsOpen] = useState(true);
  const [catOpen, setCatOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(COMPONENT_CATEGORIES.map((c) => [c, true]))
  );
  // ── Page Templates (DB-backed) ──────────────────────────────────────
  // Both surfaces render published shared_templates as an extra sidebar
  // group below the component CATEGORIES (Library = read-only catalog).
  // The workshop surface additionally surfaces sandbox-status templates
  // and exposes a Deploy action in TemplatePreview that flips status →
  // published via PATCH /api/editor/shared-templates/[id]/status.
  const [pageTemplates, setPageTemplates] = useState<PageTemplateSummary[]>([]);
  const [pageTemplatesLoading, setPageTemplatesLoading] = useState(false);
  const [pageTemplatesError, setPageTemplatesError] = useState<string | null>(null);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [pageTemplatesOpen, setPageTemplatesOpen] = useState(true);
  const [templatesReloadKey, setTemplatesReloadKey] = useState(0);

  /**
   * Merge a saved SVG variant onto an atom's stored spec (server-side, so the
   * Atom Library picks it up when it remounts). Reads the atom's current spec
   * first so applying an icon never clobbers styling already on that atom.
   */
  const applyVariantToAtom = useCallback(async (atomKey: string, variantId: string) => {
    const def = ATOM_BY_KEY[atomKey];
    if (!def) return;
    let base = def.defaults;
    try {
      const res = await fetch("/api/atom-lab/specs");
      if (res.ok) {
        const data = (await res.json()) as { specs?: Record<string, unknown> };
        const saved = data.specs?.[atomKey];
        if (saved) base = clampSpec(saved, def.defaults);
      }
    } catch {
      // No saved spec reachable — the registry defaults are a fine base.
    }
    const spec = {
      ...base,
      icon: { ...base.icon, enabled: true, source: `variant:${variantId}` },
    };
    await fetch("/api/atom-lab/specs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: atomKey, spec }),
    }).catch(() => {});
  }, []);

  // Collapse-all covers EVERY sidebar group — the component categories AND the
  // Page Templates section (it has its own open-state, so set both together).
  const allCatsOpen =
    COMPONENT_CATEGORIES.every((c) => catOpen[c] ?? true) && pageTemplatesOpen;
  const toggleAllCats = () => {
    setCatOpen(Object.fromEntries(COMPONENT_CATEGORIES.map((c) => [c, !allCatsOpen])));
    setPageTemplatesOpen(!allCatsOpen);
  };
  const [deployingTemplateId, setDeployingTemplateId] = useState<string | null>(
    null,
  );
  const [deployTemplateError, setDeployTemplateError] = useState<string | null>(
    null,
  );
  const [savingTemplateId, setSavingTemplateId] = useState<string | null>(null);
  const [saveTemplateError, setSaveTemplateError] = useState<string | null>(null);
  // Last successful Deploy-to-code result, keyed by templateId. Surfaces a
  // success banner with the commit SHA + an Undo (revert) button. Cleared
  // when Undo succeeds, when a new Deploy runs, or when the active
  // template changes.
  type TemplateDeployResult = {
    sha: string | null;
    path: string;
    promotedTo: "published" | null;
  };
  const [lastDeployResult, setLastDeployResult] = useState<
    Record<string, TemplateDeployResult | undefined>
  >({});
  const [revertingTemplateId, setRevertingTemplateId] = useState<string | null>(null);
  const [revertTemplateError, setRevertTemplateError] = useState<string | null>(null);
  const showPageTemplates = true;

  useEffect(() => {
    if (!showPageTemplates) return;
    let cancelled = false;
    setPageTemplatesLoading(true);
    setPageTemplatesError(null);

    // Library = published catalog view. Workshop = both statuses so the
    // admin sees sandbox drafts to publish alongside what's already live.
    const fetches =
      surface === "workshop"
        ? ["sandbox", "published"]
        : ["published"];
    Promise.all(
      fetches.map((s) =>
        fetch(`/api/editor/shared-templates?status=${s}`).then(async (r) => {
          if (!r.ok) {
            const text = await r.text().catch(() => "");
            throw new Error(`HTTP ${r.status}${text ? `: ${text}` : ""}`);
          }
          return r.json() as Promise<{ templates: PageTemplateSummary[] }>;
        }),
      ),
    )
      .then((results) => {
        if (cancelled) return;
        const merged = results.flatMap((d) =>
          Array.isArray(d.templates) ? d.templates : [],
        );
        // De-dupe by templateId (a row only has one status, but be safe).
        const byId = new Map<string, PageTemplateSummary>();
        for (const t of merged) byId.set(t.templateId, t);
        setPageTemplates([...byId.values()]);
      })
      .catch((e) => {
        if (cancelled) return;
        setPageTemplatesError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setPageTemplatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPageTemplates, surface, templatesReloadKey]);

  const activeTemplate = useMemo(
    () => pageTemplates.find((t) => t.templateId === activeTemplateId) ?? null,
    [pageTemplates, activeTemplateId],
  );

  // Phase 3: deploy serializes model_json → page-templates/<slug>.ts and
  // auto-commits the monorepo. As a side effect, sandbox rows are promoted
  // to published in the same call so DB + in-code source never diverge.
  // Stashes the result (SHA + path + promotedTo) in lastDeployResult so
  // the TemplatePreview banner can surface it + offer an Undo.
  const handleDeployTemplate = useCallback(
    async (templateId: string) => {
      setDeployingTemplateId(templateId);
      setDeployTemplateError(null);
      setRevertTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}/deploy-to-code`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setLastDeployResult((m) => ({
          ...m,
          [templateId]: {
            sha: data.commit?.sha ?? null,
            path: data.path ?? "",
            promotedTo: data.promotedTo ?? null,
          },
        }));
        setTemplatesReloadKey((k) => k + 1);
      } catch (e) {
        setDeployTemplateError(
          e instanceof Error ? e.message : "Deploy failed",
        );
      } finally {
        setDeployingTemplateId(null);
      }
    },
    [],
  );

  // Undo the most recent Deploy-to-code commit for this templateId via
  // `git revert` (creates a new revert commit; safe across other commits
  // landed after the deploy). Clears the success banner on success.
  const handleRevertTemplate = useCallback(
    async (templateId: string, sha: string) => {
      setRevertingTemplateId(templateId);
      setRevertTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}/deploy-to-code/revert`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sha }),
          },
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setLastDeployResult((m) => {
          const next = { ...m };
          delete next[templateId];
          return next;
        });
      } catch (e) {
        setRevertTemplateError(
          e instanceof Error ? e.message : "Revert failed",
        );
      } finally {
        setRevertingTemplateId(null);
      }
    },
    [],
  );

  // Persist model_json edits from the workshop preview's JSON textarea.
  // Status stays untouched here — promotion to published goes through
  // handleDeployTemplate. On 200 we bump templatesReloadKey so the
  // sidebar list refreshes (updated_at moves the row in the sort).
  const handleSaveTemplate = useCallback(
    async (templateId: string, model: unknown) => {
      setSavingTemplateId(templateId);
      setSaveTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model }),
          },
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setTemplatesReloadKey((k) => k + 1);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Save failed";
        setSaveTemplateError(msg);
        throw e;
      } finally {
        setSavingTemplateId(null);
      }
    },
    [],
  );
  // Two-level visibility per section. The header Summary/Preview BUTTONS fully
  // show/hide the whole section (`*Visible`); the in-section LIGHTSWITCHES collapse
  // the content when the section is visible (`*Open`). Independent Summary vs Preview.
  const [summaryOpen, setSummaryOpen] = useState(true); // lightswitch: collapse summary body
  const [previewOpen, setPreviewOpen] = useState(true); // lightswitch: collapse the viewport
  const [summaryVisible, setSummaryVisible] = useState(true); // header button: show/hide summary
  const [previewVisible, setPreviewVisible] = useState(true); // header button: show/hide preview
  // Catalog-editor sections (only meaningful when a catalog block is in edit mode):
  const [scopeVisible, setScopeVisible] = useState(true); // header button: show/hide Scope & Deploy
  const [editPanelVisible, setEditPanelVisible] = useState(true); // header button: show/hide Edit content
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeTab, setCodeTab] = useState<"component" | "style">("component");
  const [liveStyle, setLiveStyle] = useState<string | null>(null);
  const [styleLoading, setStyleLoading] = useState(false);
  const [styleDirty, setStyleDirty] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [codeDraft, setCodeDraft] = useState<string>("");
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const sidebar = useResizePanel(SIDEBAR_DEFAULT, SIDEBAR_MIN, "left", bodyRef);
  const codePanel = useResizePanel(CODE_DEFAULT, CODE_MIN, "right", bodyRef);

  // Below ~1100px the right area stacks (Summary → Code → Preview, see the @container rules) and
  // the Files sidebar auto-collapses to its restore-drawer — the component-picker DDM in the edit
  // toolbar replaces it for selection; the user can re-open Files as an overlay drawer. Acts only
  // on threshold crossings so it never fights a manual open while narrow.
  const wasNarrow = useRef(false);
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const apply = (w: number) => {
      const narrow = w < 1100;
      if (narrow && !wasNarrow.current) sidebar.snap();
      else if (!narrow && wasNarrow.current) sidebar.restore();
      wasNarrow.current = narrow;
    };
    apply(el.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => apply(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [sidebar.snap, sidebar.restore]);

  const { newKeys, markSeen } = useNewKeys();

  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCase, setSearchCase] = useState(false);
  const [searchIdx, setSearchIdx] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const codeEditorRef = useRef<HTMLTextAreaElement | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  // Edit affordances require BOTH admin auth AND workshop surface. The
  // Library surface (launched from LibraryModal) is always read-only,
  // even for admins.
  const canEdit = surface === "workshop" && isAdmin;
  const isCatalogEdit = canEdit && activeKey.startsWith("catalog:");
  const [editMode, setEditMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [unsavedCode, setUnsavedCode] = useState<string | null>(null);
  const [projects, setProjects] = useState<{ name: string }[]>([]);
  const [draftPickerOpen, setDraftPickerOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState("");
  const [draftAsc, setDraftAsc] = useState(true);
  const draftSbdmRef = useRef<HTMLDivElement | null>(null);
  const draftPanelRef = useRef<HTMLDivElement | null>(null);
  const [draftMenuPos, setDraftMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [toolbarMenuOpen, setToolbarMenuOpen] = useState(false);
  const toolbarMenuRef = useRef<HTMLDivElement | null>(null);

  const active: SandboxEntry | undefined = useMemo(
    () => REGISTRY.find((e) => e.key === activeKey),
    [activeKey]
  );

  const drafts = useDraftStore(activeKey, active?.code ?? "");

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => setIsAdmin(d?.role === "admin"))
      .catch(() => setIsAdmin(false));
  }, []);

  // Popout ↔ main coordination. See DrawerMenuButton.md cascade step 5.
  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);

    if (mode === "main") {
      let lastSeen = 0;
      const tick = setInterval(() => {
        if (lastSeen && Date.now() - lastSeen > POPOUT_STALE_MS) {
          setPopoutActive(false);
          lastSeen = 0;
        }
      }, 1000);
      bc.onmessage = (e) => {
        const t = e.data?.type;
        if (t === "popout-open") {
          lastSeen = Date.now();
          setPopoutActive(true);
        } else if (t === "popout-close") {
          lastSeen = 0;
          setPopoutActive(false);
        }
      };
      bc.postMessage({ type: "ping" });
      return () => {
        clearInterval(tick);
        bc.close();
      };
    }

    bc.postMessage({ type: "popout-open" });
    bc.onmessage = (e) => {
      const t = e.data?.type;
      if (t === "ping") bc.postMessage({ type: "popout-open" });
      else if (t === "close-request") window.close();
    };
    const beat = setInterval(() => bc.postMessage({ type: "popout-open" }), POPOUT_HEARTBEAT_MS);
    const onUnload = () => bc.postMessage({ type: "popout-close" });
    window.addEventListener("beforeunload", onUnload);
    return () => {
      clearInterval(beat);
      bc.postMessage({ type: "popout-close" });
      window.removeEventListener("beforeunload", onUnload);
      bc.close();
    };
  }, [mode]);

  const requestPopoutClose = useCallback(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);
    bc.postMessage({ type: "close-request" });
    bc.close();
  }, []);

  useEffect(() => {
    if (!editMode) return;
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => setProjects(Array.isArray(d) ? d.map((p: { name: string }) => ({ name: p.name })) : []))
      .catch(() => setProjects([]));
  }, [editMode]);

  useEffect(() => {
    setCodeDraft(active?.code ?? "");
    setUnsavedCode(null);
  }, [active]);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (draftPickerOpen) { setDraftPickerOpen(false); return; }
      if (fullscreen) { setFullscreen(false); return; }
      onClose();
    },
  });

  useEffect(() => {
    if (!draftPickerOpen) return;
    const r = draftSbdmRef.current?.getBoundingClientRect();
    if (r) setDraftMenuPos({ top: r.bottom + 6, left: r.left });
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (draftSbdmRef.current?.contains(t) || draftPanelRef.current?.contains(t)) return;
      setDraftPickerOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [draftPickerOpen]);

  useEffect(() => {
    if (!toolbarMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (toolbarMenuRef.current && !toolbarMenuRef.current.contains(e.target as Node)) setToolbarMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setToolbarMenuOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolbarMenuOpen]);

  const grouped = useMemo(() => {
    const m: Record<string, SandboxEntry[]> = {};
    for (const c of COMPONENT_CATEGORIES) m[c] = [];
    for (const e of COMPONENT_REGISTRY) m[e.category].push(e);
    // Rows sort A-Z inside every group; the groups themselves are already
    // alphabetical (COMPONENT_CATEGORIES).
    for (const c of COMPONENT_CATEGORIES) m[c].sort((a, b) => a.name.localeCompare(b.name));
    return m;
  }, []);

  const Demo = active?.Demo;

  useEffect(() => { setCodeTab("component"); setLiveStyle(null); setStyleDirty(false); }, [activeKey]);

  useEffect(() => {
    if (codeTab !== "style" || !active?.stylePath) return;
    setStyleLoading(true);
    fetch(`/api/sandbox/styles?path=${encodeURIComponent(active.stylePath)}`)
      .then((r) => r.json())
      .then((d: { styles?: string }) => { setLiveStyle(d.styles ?? "// No styled blocks found"); setStyleDirty(false); })
      .catch(() => setLiveStyle("// Failed to load styles"))
      .finally(() => setStyleLoading(false));
  }, [codeTab, active?.stylePath]);

  const [autoSavedFlash, setAutoSavedFlash] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveStyle = useCallback(async () => {
    if (!active?.stylePath || !liveStyle) return;
    const res = await fetch("/api/sandbox/styles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: active.stylePath, styles: liveStyle }),
    });
    const d = await res.json();
    if (d.ok) {
      setStyleDirty(false);
      setAutoSavedFlash(true);
      setTimeout(() => setAutoSavedFlash(false), 1800);
    }
  }, [active?.stylePath, liveStyle]);

  // Debounced auto-save: 1.5s after the user stops typing in the style tab
  useEffect(() => {
    if (codeTab !== "style" || !styleDirty || !liveStyle) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => { saveStyle(); }, 1500);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  }, [liveStyle, styleDirty, codeTab, saveStyle]);

  // Search: find all match positions in the current editor text
  const currentText = codeTab === "style" ? (liveStyle ?? "") : (editMode && drafts.active ? (unsavedCode ?? drafts.active.code) : codeDraft);

  const searchMatches = useMemo(() => {
    if (!searchQuery || !searchOpen) return [];
    const text = searchCase ? currentText : currentText.toLowerCase();
    const q = searchCase ? searchQuery : searchQuery.toLowerCase();
    const positions: number[] = [];
    let pos = 0;
    while ((pos = text.indexOf(q, pos)) !== -1) {
      positions.push(pos);
      pos += 1;
    }
    return positions;
  }, [currentText, searchQuery, searchCase, searchOpen]);

  const safeSearchIdx = searchMatches.length > 0 ? searchIdx % searchMatches.length : 0;

  const jumpToMatch = useCallback((idx: number) => {
    const ta = codeEditorRef.current;
    if (!ta || searchMatches.length === 0) return;
    const pos = searchMatches[idx % searchMatches.length];
    ta.focus();
    ta.setSelectionRange(pos, pos + searchQuery.length);
    // Scroll to match: estimate line position
    const textBefore = currentText.slice(0, pos);
    const lineNum = textBefore.split("\n").length - 1;
    const lineH = 15.4; // ~0.6875rem * 1.55 line-height ≈ 15.4px
    ta.scrollTop = Math.max(0, lineNum * lineH - ta.clientHeight / 3);
  }, [searchMatches, searchQuery, currentText]);

  // Cmd+F / Ctrl+F to open search, Escape to close, Enter to navigate
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!codeOpen || codePanel.snapped) return;
      const mod = e.metaKey || e.ctrlKey;

      // Cmd+F: open search
      if (mod && e.key === "f") {
        e.preventDefault();
        e.stopPropagation();
        setSearchOpen(true);
        setSearchIdx(0);
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      // Cmd+/ or Cmd+\: toggle comment on current line
      if (mod && (e.key === "/" || e.key === "\\")) {
        e.preventDefault();
        e.stopPropagation();
        const ta = codeEditorRef.current;
        if (!ta) return;
        const val = ta.value;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        // Find line boundaries
        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = val.indexOf("\n", end);
        const actualEnd = lineEnd === -1 ? val.length : lineEnd;
        // Get all lines in selection
        const block = val.slice(lineStart, actualEnd);
        const lines = block.split("\n");
        const allCommented = lines.every((l) => l.trimStart().startsWith("// ") || l.trimStart().startsWith("//") && l.trim() === "//");
        const toggled = lines
          .map((l) => {
            if (allCommented) {
              const idx = l.indexOf("// ");
              if (idx !== -1) return l.slice(0, idx) + l.slice(idx + 3);
              const idx2 = l.indexOf("//");
              if (idx2 !== -1) return l.slice(0, idx2) + l.slice(idx2 + 2);
              return l;
            }
            return "// " + l;
          })
          .join("\n");
        const newVal = val.slice(0, lineStart) + toggled + val.slice(actualEnd);
        // Update via the appropriate handler
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
        nativeInputValueSetter?.call(ta, newVal);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        // Restore selection
        const diff = toggled.length - block.length;
        ta.setSelectionRange(start + (allCommented ? -3 : 3), end + diff);
        return;
      }
    };
    document.addEventListener("keydown", handler, { capture: true });
    return () => document.removeEventListener("keydown", handler, { capture: true });
  }, [codeOpen, codePanel.snapped]);

  const editorCode = editMode && drafts.active
    ? (unsavedCode ?? drafts.active.code)
    : codeDraft;

  const handleCodeChange = (next: string) => {
    if (editMode && drafts.active) {
      if (autoSave) {
        drafts.writeCode(next);
        setUnsavedCode(null);
      } else {
        setUnsavedCode(next);
      }
    } else {
      setCodeDraft(next);
    }
  };

  const handleManualSave = () => {
    if (!editMode || !drafts.active || unsavedCode == null) return;
    drafts.writeCode(unsavedCode);
    setUnsavedCode(null);
  };

  const isSaved = editMode && drafts.active ? unsavedCode == null : true;

  const handleEnterEditMode = () => {
    setEditMode(true);
    if (!drafts.active) drafts.startNewDraft();
    setCodeOpen(true);
  };

  const handleDeploy = async ({ targets, preview }: { targets?: string[]; preview?: boolean }) => {
    const res = await fetch("/api/sandbox/deploy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ components: ["@tgv/module-ui"], targets, preview }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? `HTTP ${res.status}`);
    }
  };

  const filteredDrafts = drafts.drafts
    .filter((d) => `Draft #${d.number}`.toLowerCase().includes(draftSearch.toLowerCase()))
    .slice()
    .sort((a, b) => draftAsc ? a.number - b.number : b.number - a.number);

  return (
    <>
      <Backdrop onClick={onClose} />

      <Modal
        $edit={editMode}
        $accent={editMode ? "gold" : "pink"}
        $fs={fullscreen}
      >
        <Header $edit={editMode}>
          {/* Collapsing the files column leaves the header alone (Gio 2026-08-02):
              the title + pills keep their column, the body swaps the panel for a
              rail — same as the Atom Library. */}
          <HeaderLeft $w={sidebar.width || SIDEBAR_DEFAULT} $edit={editMode}>
            <TitleCluster>
              <SandboxIcon size={22} color={editMode ? GOLD : PINK} />
              <Title $edit={editMode}>{title}{editMode ? " · Editing" : ""}</Title>
            </TitleCluster>

            {/* Sandbox view switcher — Templates | Components | Atoms | SVGs (Gio 2026-08-02). */}
            <PillBarWrap>
              <PillBar
                segments={[
                  { key: "templates", label: "Templates" },
                  { key: "components", label: "Components" },
                  { key: "atoms", label: "Atoms" },
                  { key: "svg", label: "SVGs" },
                ]}
                active={labView}
                onChange={(k) => setLabView(k as typeof labView)}
                accent={PINK_RGB}
                ariaLabel="Sandbox view"
                fill
              />
            </PillBarWrap>
            {/* Atom Lab portals its atom DDM here when its menu drawer is collapsed. */}
            {(labView === "atoms" || labView === "templates") && <AtomDdmSlot ref={setAtomHeaderSlot} />}

            {labView === "components" && (<>
            {/* Pills wrap BELOW the heading as ONE group: they share a row with the title
                only when everything fits; if either would clip, both stack under it. */}
            <PillGroup>
            {canEdit && drafts.drafts.length > 0 && (
              <DraftSbdmWrap ref={draftSbdmRef}>
                <Tooltip label="Pick a draft or live" accent={TT_ACCENT}>
                  <DraftTrigger onClick={() => setDraftPickerOpen((v) => !v)}>
                    {drafts.active ? `Draft #${drafts.active.number}` : "Live"}
                    <DraftArrow>▾</DraftArrow>
                  </DraftTrigger>
                </Tooltip>
                {draftPickerOpen && draftMenuPos && createPortal(
                  <DraftPanel ref={draftPanelRef} style={{ top: draftMenuPos.top, left: draftMenuPos.left }}>
                    <DraftSearchBar>
                      <DraftSearchInput
                        autoFocus
                        value={draftSearch}
                        onChange={(e) => setDraftSearch(e.target.value)}
                        placeholder="Search drafts…"
                      />
                      <DraftSortBtn onClick={() => setDraftAsc((v) => !v)}>
                        {draftAsc ? "Z-A" : "A-Z"}
                      </DraftSortBtn>
                    </DraftSearchBar>
                    <DraftList>
                      <LiveBtn onClick={() => { drafts.closeDraft(); setEditMode(false); setDraftPickerOpen(false); }}>
                        <LiveDot />
                        <span>Live (deployed)</span>
                      </LiveBtn>
                      {filteredDrafts.map((d) => (
                        <DraftItem key={d.id}>
                          <DraftItemBtn onClick={() => { drafts.openDraft(d.id); setEditMode(true); setDraftPickerOpen(false); }}>
                            <DraftNumber>Draft #{d.number}</DraftNumber>
                            <DraftDate>{new Date(d.updatedAt).toLocaleString()}</DraftDate>
                          </DraftItemBtn>
                          <Tooltip label="Delete draft" accent="#ef4444">
                            <DraftItemDel onClick={() => drafts.deleteDraft(d.id)}>✕</DraftItemDel>
                          </Tooltip>
                        </DraftItem>
                      ))}
                    </DraftList>
                  </DraftPanel>,
                  document.body,
                )}
              </DraftSbdmWrap>
            )}

            {/* Files SBDM — searchable component picker, always available (both modes),
                styled like the files side menu (pink). */}
            <ComponentPicker
              activeKey={activeKey}
              onSelect={(k) => { setActiveTemplateId(null); setActiveKey(k); }}
              accent="pink"
              minTriggerWidth={0}
            />
            </PillGroup>
            <HeaderTotal $edit={editMode}>{COMPONENT_REGISTRY.length}</HeaderTotal>
            <Tooltip label={allCatsOpen ? "Collapse all groups" : "Expand all groups"} accent={TT_ACCENT}>
              <CollapseAllBtn
                $on={allCatsOpen}
                onClick={toggleAllCats}
                aria-pressed={allCatsOpen}
                aria-label={allCatsOpen ? "Collapse all groups" : "Expand all groups"}
              >
                <CollapseAllThumb $on={allCatsOpen} />
              </CollapseAllBtn>
            </Tooltip>
            </>)}
          </HeaderLeft>

          <Rsd $edit={editMode} />

          <HeaderRight>
            <WideControls>
              {labView === "components" && (<>
              {canEdit && (
                <ToggleBtn
                  $active={editMode}
                  $color={GOLD_RGB}
                  onClick={() => editMode ? (setEditMode(false), drafts.closeDraft()) : handleEnterEditMode()}
                  aria-label={editMode ? "Exit edit mode" : "Enter edit mode"}
                >
                  <PencilIcon />
                  <BtnLabel>{editMode ? "Exit Edit" : "Edit Mode"}</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={fsOpen && !sidebar.snapped}
                onClick={() => { if (sidebar.snapped) { sidebar.restore(); } else { setFsOpen((p) => !p); } }}
                aria-label="Toggle files panel"
              >
                <FolderIcon />
                <BtnLabel>Files</BtnLabel>
              </ToggleBtn>

              <ToggleBtn
                $active={summaryVisible}
                onClick={() => setSummaryVisible((p) => !p)}
                aria-label="Show/hide summary"
              >
                <SummaryIcon />
                <BtnLabel>Summary</BtnLabel>
              </ToggleBtn>

              {isCatalogEdit && editMode && (
                <ToggleBtn
                  $active={scopeVisible}
                  onClick={() => setScopeVisible((p) => !p)}
                  aria-label="Show/hide scope & deploy"
                >
                  <DeployIcon size={14} />
                  <BtnLabel>Scope</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={previewVisible}
                onClick={() => setPreviewVisible((p) => !p)}
                aria-label="Show/hide preview"
              >
                <PreviewIcon />
                <BtnLabel>Preview</BtnLabel>
              </ToggleBtn>

              {isCatalogEdit && editMode && (
                <ToggleBtn
                  $active={editPanelVisible}
                  onClick={() => setEditPanelVisible((p) => !p)}
                  aria-label="Show/hide edit content"
                >
                  <EditIcon size={14} />
                  <BtnLabel>Content</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={codeOpen && !codePanel.snapped}
                onClick={() => { if (codePanel.snapped) { codePanel.restore(); } else { setCodeOpen((p) => !p); } }}
                aria-label="Toggle code panel"
              >
                <CodeBracketsIcon />
                <BtnLabel>Code</BtnLabel>
              </ToggleBtn>
              </>)}

              <Spacer />

              {mode === "main" ? (
                <Tooltip label="Open in new window" accent={TT_ACCENT}>
                  <SandboxCtrlBtn
                    onClick={() => {
                      const w = window.screen.width * 0.8;
                      const h = window.screen.height * 0.85;
                      const left = (window.screen.width - w) / 2;
                      const top = (window.screen.height - h) / 2;
                      window.open("/dashboard/sandbox?popout=1", "tgv-sandbox-popout", `width=${w},height=${h},left=${left},top=${top}`);
                    }}
                  >
                    ⧉
                  </SandboxCtrlBtn>
                </Tooltip>
              ) : (
                <Tooltip label="Return to main window" accent={TT_ACCENT}>
                  <SandboxCtrlBtn onClick={() => window.close()}>
                    <ReturnToMainGlyph />
                  </SandboxCtrlBtn>
                </Tooltip>
              )}
              <Tooltip label={fullscreen ? "Exit fullscreen" : "Fullscreen"} accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={() => setFullscreen((p) => !p)}>
                  {fullscreen ? "⊡" : "⊞"}
                </SandboxCtrlBtn>
              </Tooltip>
              <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={onClose}>✕</SandboxCtrlBtn>
              </Tooltip>
            </WideControls>

            <NarrowControls>
              {labView === "components" && (
              <MenuDdmWrap ref={toolbarMenuRef}>
                <Tooltip label="Toolbar menu" accent={TT_ACCENT}>
                  <SandboxCtrlBtn
                    onClick={() => setToolbarMenuOpen((v) => !v)}
                    aria-expanded={toolbarMenuOpen}
                    aria-haspopup="menu"
                  >
                    <MenuIcon />
                  </SandboxCtrlBtn>
                </Tooltip>
                {toolbarMenuOpen && (
                  <MenuDdmPanel role="menu">
                    {canEdit && (
                      <MenuDdmItem
                        $active={editMode}
                        $color={GOLD_RGB}
                        onClick={() => {
                          if (editMode) { setEditMode(false); drafts.closeDraft(); }
                          else { handleEnterEditMode(); }
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <PencilIcon />
                        <span>{editMode ? "Exit Edit" : "Edit Mode"}</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={fsOpen && !sidebar.snapped}
                      onClick={() => {
                        if (sidebar.snapped) { sidebar.restore(); } else { setFsOpen((p) => !p); }
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <FolderIcon />
                      <span>Files</span>
                    </MenuDdmItem>
                    <MenuDdmItem
                      $active={summaryVisible}
                      onClick={() => {
                        setSummaryVisible((p) => !p);
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <SummaryIcon />
                      <span>Summary</span>
                    </MenuDdmItem>
                    {isCatalogEdit && editMode && (
                      <MenuDdmItem
                        $active={scopeVisible}
                        onClick={() => {
                          setScopeVisible((p) => !p);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <DeployIcon size={14} />
                        <span>Scope &amp; Deploy</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={previewVisible}
                      onClick={() => {
                        setPreviewVisible((p) => !p);
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <PreviewIcon />
                      <span>Preview</span>
                    </MenuDdmItem>
                    {isCatalogEdit && editMode && (
                      <MenuDdmItem
                        $active={editPanelVisible}
                        onClick={() => {
                          setEditPanelVisible((p) => !p);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <EditIcon size={14} />
                        <span>Edit content</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={codeOpen && !codePanel.snapped}
                      onClick={() => {
                        if (codePanel.snapped) { codePanel.restore(); } else { setCodeOpen((p) => !p); }
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <CodeBracketsIcon />
                      <span>Code</span>
                    </MenuDdmItem>
                    {mode === "main" ? (
                      <MenuDdmItem
                        onClick={() => {
                          const w = window.screen.width * 0.8;
                          const h = window.screen.height * 0.85;
                          const left = (window.screen.width - w) / 2;
                          const top = (window.screen.height - h) / 2;
                          window.open("/dashboard/sandbox?popout=1", "tgv-sandbox-popout", `width=${w},height=${h},left=${left},top=${top}`);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <span aria-hidden="true">⧉</span>
                        <span>Open in new window</span>
                      </MenuDdmItem>
                    ) : (
                      <MenuDdmItem onClick={() => { window.close(); setToolbarMenuOpen(false); }}>
                        <ReturnToMainGlyph />
                        <span>Return to main</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={fullscreen}
                      onClick={() => { setFullscreen((p) => !p); setToolbarMenuOpen(false); }}
                    >
                      <span aria-hidden="true">{fullscreen ? "⊡" : "⊞"}</span>
                      <span>{fullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
                    </MenuDdmItem>
                  </MenuDdmPanel>
                )}
              </MenuDdmWrap>
              )}

              <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={onClose}>✕</SandboxCtrlBtn>
              </Tooltip>
            </NarrowControls>
          </HeaderRight>
        </Header>

        {/* Edit-mode toolbar moved into the center column (below the header, right of
            the files panel, above Summary/Preview) — see CenterPane below. */}

        <Body ref={bodyRef}>
          {labView === "templates" && (
            <TemplateDrawer
              templates={pageTemplates.map((t) => ({
                templateId: t.templateId,
                label: t.label,
                category: t.category,
                status: t.status,
              }))}
              loading={pageTemplatesLoading}
              error={pageTemplatesError}
              activeId={activeTemplateId}
              onSelect={(id) => {
                setActiveKey("");
                setComposerId(null);
                setActiveTemplateId(id);
                setDeployTemplateError(null);
              }}
              onCategoryChanged={() => setTemplatesReloadKey((k) => k + 1)}
              headerSlot={atomHeaderSlot}
            />
          )}
          {labView === "atoms" && (
            <AtomLabView headerSlot={atomHeaderSlot} initialKey={pendingAtomKey} />
          )}
          {/* SVG Lab, embedded: same component as the standalone modal, minus
              its overlay/header chrome (the Sandbox header owns those).
              "Apply to atom" saves the SVG as a variant, writes it onto that
              atom's spec, then flips to the Atom Library on that atom — the
              lab remounts and hydrates the new spec from the server. */}
          {labView === "svg" && (
            <SvgLabEmbedded
              onClose={onClose}
              embedded
              atomTargets={ATOMS.map((a) => ({ key: a.key, label: a.name, group: a.group }))}
              onApplyToAtom={async (atomKey, variantId) => {
                await applyVariantToAtom(atomKey, variantId);
                setPendingAtomKey(atomKey);
                setLabView("atoms");
              }}
            />
          )}
          {labView === "components" && fsOpen && !sidebar.snapped && (
            <FileSidebar $w={sidebar.width}>
              {COMPONENT_CATEGORIES.map((cat) => {
                const open = catOpen[cat] ?? true;
                const items = grouped[cat];
                return (
                  <FileGroup key={cat}>
                    <AddmHeader
                      $open={open}
                      aria-expanded={open}
                      onClick={() => setCatOpen((prev) => ({ ...prev, [cat]: !open }))}
                    >
                      <AddmLabel>{cat}</AddmLabel>
                      <AddmCount>{items.length}</AddmCount>
                      <AddmToggle open={open} />
                    </AddmHeader>
                    <AddmBody $open={open}>
                      <FileItemsWrap>
                        {items.map((e) => (
                          <FileEntry
                            key={e.key}
                            entry={e}
                            active={activeKey === e.key}
                            isNew={newKeys.has(e.key)}
                            onClick={() => {
                              setActiveTemplateId(null);
                              setComposerId(null);
                              setActiveKey(e.key);
                            }}
                            onSeen={markSeen}
                          />
                        ))}
                      </FileItemsWrap>
                    </AddmBody>
                  </FileGroup>
                );
              })}
              {/* Composed components — groups of atoms built in the Composer.
                  The composition law's payoff: components you assemble, not files
                  you write. Canon: ~/.claude/vocabulary/ComponentComposer.md */}
              <FileGroup>
                <AddmHeader
                  $open={savedOpen}
                  aria-expanded={savedOpen}
                  onClick={() => setSavedOpen((v) => !v)}
                >
                  <AddmLabel>Composed</AddmLabel>
                  <AddmCount>{savedComponents.length}</AddmCount>
                  <AddmToggle open={savedOpen} />
                </AddmHeader>
                <AddmBody $open={savedOpen}>
                  <FileItemsWrap>
                    {savedComponents.map((c) => (
                      <FileItem
                        key={c.id}
                        $active={composerId === c.id}
                        onClick={() => {
                          setActiveKey("");
                          setActiveTemplateId(null);
                          setComposerId(c.id);
                        }}
                      >
                        <FileItemRow>
                          <FileItemLabel>{c.name}</FileItemLabel>
                          <FileItemSub $active={composerId === c.id}>
                            {c.nodes.length} atom{c.nodes.length === 1 ? "" : "s"}
                          </FileItemSub>
                        </FileItemRow>
                      </FileItem>
                    ))}
                    <NewComponentBtn
                      onClick={() => {
                        setActiveKey("");
                        setActiveTemplateId(null);
                        setComposerId("");
                      }}
                    >
                      + New component
                    </NewComponentBtn>
                  </FileItemsWrap>
                </AddmBody>
              </FileGroup>
              {/* Page Templates moved OUT of this column (Gio 2026-08-02) — templates
                  are their own pill now, with their own category drawer. */}
            </FileSidebar>
          )}
          {labView === "components" && fsOpen && !sidebar.snapped && (
            <ResizeHandle
              $dragging={sidebar.dragging}
              $edit={editMode}
              $pairedSide="right"
              onPointerDown={sidebar.onPointerDown}
            >
              <DTogGrip />
            </ResizeHandle>
          )}
          {labView === "components" && fsOpen && sidebar.snapped && (
            <Tooltip label="Expand files panel" accent={TT_ACCENT}>
              <FilesRail onClick={sidebar.restore} aria-label="Expand files panel">
                <FilesRailGlyph>›</FilesRailGlyph>
                <FilesRailLabel>Files</FilesRailLabel>
              </FilesRail>
            </Tooltip>
          )}

          {labView === "components" && composerId !== null && (
            <ComponentComposer
              docId={composerId || null}
              onSaved={(d) => {
                loadSavedComponents();
                setComposerId(d.id);
              }}
              onClose={() => setComposerId(null)}
            />
          )}
          {((labView === "components" && composerId === null &&
            (active || activeTemplate || (canEdit && editMode))) ||
            (labView === "templates" && activeTemplate)) && (
          <CenterPane>
            {canEdit && editMode && (
              <SandboxEditToolbar
                active={drafts.active}
                autoSave={autoSave}
                setAutoSave={setAutoSave}
                onSave={handleManualSave}
                onUndo={drafts.undo}
                onRedo={drafts.redo}
                canUndo={drafts.canUndo}
                canRedo={drafts.canRedo}
                onResetToDeployed={drafts.resetToDeployed}
                isSaved={isSaved}
                componentKey={activeKey}
                onSelectKey={(k) => { setActiveTemplateId(null); setActiveKey(k); }}
                projects={projects}
                onDeploy={handleDeploy}
              />
            )}
            {activeTemplate ? (
              <TemplatePreview
                template={activeTemplate}
                onDeploy={surface === "workshop" ? handleDeployTemplate : undefined}
                deploying={deployingTemplateId === activeTemplate.templateId}
                deployError={
                  deployingTemplateId === activeTemplate.templateId
                    ? null
                    : deployTemplateError
                }
                onSave={surface === "workshop" ? handleSaveTemplate : undefined}
                saving={savingTemplateId === activeTemplate.templateId}
                saveError={
                  savingTemplateId === activeTemplate.templateId
                    ? null
                    : saveTemplateError &&
                      activeTemplate.templateId === activeTemplateId
                    ? saveTemplateError
                    : null
                }
                deployResult={lastDeployResult[activeTemplate.templateId]}
                onRevert={surface === "workshop" ? handleRevertTemplate : undefined}
                reverting={revertingTemplateId === activeTemplate.templateId}
                revertError={
                  revertingTemplateId === activeTemplate.templateId
                    ? null
                    : revertTemplateError
                }
              />
            ) : active ? (
              <>
                {summaryVisible && (
                <SummaryBar>
                  <SummaryToggle
                    onClick={() => setSummaryOpen((p) => !p)}
                    aria-pressed={summaryOpen}
                    aria-label={summaryOpen ? "Collapse summary" : "Expand summary"}
                  >
                    <SummaryTopRow>
                      <SectionIcon><SummaryIcon /></SectionIcon>
                      <SummaryLabel>Summary</SummaryLabel>
                      <Spacer />
                      <AddmToggle open={summaryOpen} />
                    </SummaryTopRow>
                    <SummaryKeyRow>
                      <SummaryKey>
                        {active.key.length > 5 ? (
                          active.name
                        ) : (
                          <>
                            <SummaryKeyAcronym>{active.key}</SummaryKeyAcronym>
                            {active.name}
                          </>
                        )}
                      </SummaryKey>
                    </SummaryKeyRow>
                  </SummaryToggle>
                  {summaryOpen && (
                    <SummaryBody>
                      <SummaryText>{active.summary}</SummaryText>
                      <div>
                        <UsageLabel>Usage</UsageLabel>
                        <UsageText>{active.usage}</UsageText>
                      </div>
                    </SummaryBody>
                  )}
                </SummaryBar>
                )}

                {activeKey.startsWith("catalog:") && canEdit && editMode ? (
                  // Catalog block in edit mode → the DATA editor. Mounted FLAT at the
                  // CenterPane level so its sections (Scope & Deploy / Preview / Edit)
                  // are top-level toggleable siblings of Summary — never nested inside
                  // the Preview section. The header Preview button shows/hides the
                  // editor's own Preview section (showPreview).
                  <CatalogEditorMount>
                    <CatalogBlockEditor
                      catalogId={activeKey.slice("catalog:".length)}
                      showPreview={previewVisible}
                      showScope={scopeVisible}
                      showEdit={editPanelVisible}
                    />
                  </CatalogEditorMount>
                ) : (
                previewVisible && (
                <PreviewSection $open={previewOpen}>
                  <SectionHeaderBtn
                    onClick={() => setPreviewOpen((p) => !p)}
                    aria-pressed={previewOpen}
                    aria-label={previewOpen ? "Collapse preview" : "Expand preview"}
                  >
                    <SectionIcon><PreviewIcon /></SectionIcon>
                    <SectionLabel>Preview</SectionLabel>
                    <Spacer />
                    <AddmToggle open={previewOpen} />
                  </SectionHeaderBtn>
                  {previewOpen && (
                    <Viewport>
                      <DemoArea>
                        <DemoWrap>
                          {Demo && <Demo />}
                        </DemoWrap>
                      </DemoArea>
                      {canEdit && editMode && active && (
                        <ClaudeWrap>
                          <SandboxClaudeDrawer
                            componentKey={activeKey}
                            currentCode={editorCode}
                            onCodeUpdate={(code) => handleCodeChange(code)}
                            onDeploy={(targets) => handleDeploy({ targets: targets[0] === "all" ? undefined : targets })}
                          />
                        </ClaudeWrap>
                      )}
                    </Viewport>
                  )}
                </PreviewSection>
                )
                )}
              </>
            ) : (
              <EmptyCenter>Select a component.</EmptyCenter>
            )}
          </CenterPane>
          )}

          {labView === "components" && codeOpen && active && !codePanel.snapped && (
            <ResizeHandle
              $dragging={codePanel.dragging}
              $edit={editMode}
              onPointerDown={codePanel.onPointerDown}
            >
              <DTogGrip />
            </ResizeHandle>
          )}
          {labView === "components" && codeOpen && codePanel.snapped && (
            <Tooltip label="Restore code panel" accent={TT_ACCENT}>
              <DrawerTab $side="right" onClick={codePanel.restore}>
                <ExpandIcon side="right" />
              </DrawerTab>
            </Tooltip>
          )}
          {labView === "components" && codeOpen && active && !codePanel.snapped && (
            <CodePane $w={codePanel.width}>
              <CodeHeader>
                <CodeLabel $edit={editMode}>Code</CodeLabel>
                <CodeTag>{active.key}{codeTab === "style" ? ".styled.ts" : ".tsx"}</CodeTag>
                <Spacer />
                {codeTab === "style" && <AutoSavedFlash $visible={autoSavedFlash}>auto-saved</AutoSavedFlash>}
                <Tooltip label="Restore canonical / deployed code" accent={TT_ACCENT}>
                  <PanelActionBtn
                    $variant="ghost"
                    onClick={() => { if (codeTab === "style") { setLiveStyle(null); setStyleLoading(true); fetch(`/api/sandbox/styles?path=${encodeURIComponent(active.stylePath ?? "")}`).then(r => r.json()).then(d => { setLiveStyle(d.styles ?? ""); setStyleDirty(false); }).finally(() => setStyleLoading(false)); } else if (editMode) { drafts.resetToDeployed(); } else { setCodeDraft(active.code); } }}
                  >
                    Reset
                  </PanelActionBtn>
                </Tooltip>
              </CodeHeader>
              {active.stylePath && (
                <CodeTabBar>
                  <CodeTabBtn $active={codeTab === "component"} onClick={() => setCodeTab("component")}>
                    Component
                  </CodeTabBtn>
                  <CodeTabBtn $active={codeTab === "style"} onClick={() => setCodeTab("style")}>
                    Styles
                  </CodeTabBtn>
                </CodeTabBar>
              )}
              <CodeEditorWrap>
                {searchOpen && (
                  <SearchBar>
                    <SearchInput
                      ref={searchInputRef}
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setSearchIdx(0); }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") { e.stopPropagation(); setSearchOpen(false); setSearchQuery(""); codeEditorRef.current?.focus(); }
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (searchMatches.length === 0) return;
                          const next = e.shiftKey
                            ? (safeSearchIdx - 1 + searchMatches.length) % searchMatches.length
                            : (safeSearchIdx + 1) % searchMatches.length;
                          setSearchIdx(next);
                          jumpToMatch(next);
                        }
                      }}
                      placeholder="Find…"
                      spellCheck={false}
                    />
                    <Tooltip label="Match case" accent={TT_ACCENT}>
                      <SearchCaseBtn
                        $active={searchCase}
                        onClick={() => setSearchCase((v) => !v)}
                      >Aa</SearchCaseBtn>
                    </Tooltip>
                    <SearchCount>
                      {searchMatches.length > 0 ? `${safeSearchIdx + 1}/${searchMatches.length}` : searchQuery ? "0" : ""}
                    </SearchCount>
                    <Tooltip label="Previous (Shift+Enter)" accent={TT_ACCENT}>
                      <SearchNavBtn
                        disabled={searchMatches.length === 0}
                        onClick={() => { const p = (safeSearchIdx - 1 + searchMatches.length) % searchMatches.length; setSearchIdx(p); jumpToMatch(p); }}
                      >▲</SearchNavBtn>
                    </Tooltip>
                    <Tooltip label="Next (Enter)" accent={TT_ACCENT}>
                      <SearchNavBtn
                        disabled={searchMatches.length === 0}
                        onClick={() => { const n = (safeSearchIdx + 1) % searchMatches.length; setSearchIdx(n); jumpToMatch(n); }}
                      >▼</SearchNavBtn>
                    </Tooltip>
                    <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                      <SearchCloseBtn onClick={() => { setSearchOpen(false); setSearchQuery(""); codeEditorRef.current?.focus(); }}>✕</SearchCloseBtn>
                    </Tooltip>
                  </SearchBar>
                )}
                <CodeEditor
                  ref={codeEditorRef}
                  value={codeTab === "style" ? (liveStyle ?? "// Loading...") : editorCode}
                  onChange={(e) => { if (codeTab === "style") { setLiveStyle(e.target.value); setStyleDirty(true); } else { handleCodeChange(e.target.value); } }}
                  spellCheck={false}
                />
              </CodeEditorWrap>
              <CodeFooter>
                {codeTab === "style" ? (
                  <StyleFooterRow>
                    <span>{active.stylePath}</span>
                    <Spacer />
                    <span>{styleLoading ? "loading…" : "synced"}</span>
                  </StyleFooterRow>
                ) : editMode && drafts.active
                  ? `Draft #${drafts.active.number} · ${isSaved ? "saved" : "unsaved"} · auto-save ${autoSave ? "on" : "off"}`
                  : "Edits reset on file switch · not saved"}
              </CodeFooter>
            </CodePane>
          )}
          {mode === "main" && popoutActive && (
            <Blackout>
              <BlackoutMsg>Currently working in pop-out window</BlackoutMsg>
              <BlackoutSub>
                Your work is live in the other window. Close the pop-out to
                continue here.
              </BlackoutSub>
              <BlackoutCloseBtn type="button" onClick={requestPopoutClose}>
                Close pop-out
              </BlackoutCloseBtn>
            </Blackout>
          )}
        </Body>
      </Modal>
    </>
  );
}
