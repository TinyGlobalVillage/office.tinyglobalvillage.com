// SandboxModal's styles — moved out of SandboxModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../../theme";
import { PanelBackdrop, Panel, PanelHeader, PanelIconBtn, PanelSidebar, PanelSidebarItem, DrawerTitle } from "../../styled";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;
export const GOLD = colors.gold;
export const GOLD_RGB = rgb.gold;

// Sandbox-themed scrollbar (pink accent). Dark = default; light mode swaps the
// track to sit on a lighter surface. Apply via `${sandboxScrollbar}` on any
// styled component whose content scrolls inside the Sandbox modal/popout.
export const sandboxScrollbar = css`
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

export const Backdrop = styled(PanelBackdrop)``;

export const SandboxCtrlBtn = styled(PanelIconBtn)`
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

export const Modal = styled(Panel)<{ $edit?: boolean }>`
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
export const Header = styled(PanelHeader)<{ $edit?: boolean }>`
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
export const HeaderLeft = styled.div<{ $w: number; $edit?: boolean }>`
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
export const TitleCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  white-space: nowrap;
`;

// The draft pill + Files SBDM as ONE wrap unit: either both sit beside the heading
// (when they fully fit) or both stack under it. max-width keeps the SBDM trigger
// ellipsizing inside the files column instead of cropping.
export const PillGroup = styled.div`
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
export const PillBarWrap = styled.div`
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

export const AtomDdmSlot = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
`;

export const Rsd = styled.div<{ $edit?: boolean }>`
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
export const HeaderRight = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem 0.75rem 1rem;
  container-type: inline-size;
  container-name: sandboxhdr;
`;

export const Title = styled(DrawerTitle)<{ $edit?: boolean }>`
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
export const HeaderTotal = styled.span<{ $edit?: boolean }>`
  margin-left: auto;
  font-size: 0.6rem;
  font-weight: 600;
  color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.55);

  [data-theme="light"] & {
    color: rgba(${(p) => (p.$edit ? GOLD_RGB : PINK_RGB)}, 0.7);
  }
`;

export const CollapseAllBtn = styled.button<{ $on: boolean }>`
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

export const CollapseAllThumb = styled.span<{ $on: boolean }>`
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
export const ToggleBtn = styled.button<{ $active?: boolean; $color?: string }>`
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

export const BtnLabel = styled.span.attrs({ className: "label" })``;

// Mobile-only DDM for the drawer controls. Below the mobile breakpoint the
// Edit/Files/Code + popout/fullscreen buttons collapse into this single
// hamburger menu. The X stays outside the DDM, as a sibling, always
// reachable. Above mobile, all icons remain individually visible.
// Threshold calibrated against HeaderRight's width (not the modal's) so
// both window-shrink AND Files-DTog drag collapse into the DDM identically.
export const WideControls = styled.div`
  display: contents;

  @container sandboxhdr (max-width: 320px) {
    display: none;
  }
`;

export const NarrowControls = styled.div`
  display: none;

  @container sandboxhdr (max-width: 320px) {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-left: auto;
  }
`;

export const MenuDdmWrap = styled.div`
  position: relative;
`;

export const MenuDdmPanel = styled.div`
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

export const MenuDdmItem = styled.button<{ $active?: boolean; $color?: string }>`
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

export const DraftTrigger = styled.button`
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

export const DraftPanel = styled.div`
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

export const DraftSearchBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;

export const DraftSearchInput = styled.input`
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

export const DraftSortBtn = styled.button`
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

export const DraftList = styled.div`
  max-height: 256px;
  overflow-y: auto;
  ${sandboxScrollbar}
`;

export const DraftItem = styled.div`
  display: flex;
  align-items: center;

  &:hover {
    background: var(--t-inputBg);
  }
`;

export const DraftItemBtn = styled.button`
  flex: 1;
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  background: none;
  border: none;
  cursor: pointer;
`;

export const DraftItemDel = styled.button`
  padding: 0.5rem;
  font-size: 0.75rem;
  background: none;
  border: none;
  color: var(--t-textGhost);
  cursor: pointer;

  &:hover { color: #f87171; }
`;

export const LiveBtn = styled.button`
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

export const LiveDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4ade80;
`;

export const Body = styled.div`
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

export const Blackout = styled.div`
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

export const BlackoutMsg = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.75);
  text-align: center;
`;

export const BlackoutSub = styled.p`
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

export const BlackoutCloseBtn = styled.button`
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

// Explicitly clear PanelSidebar's inherited border-right — the DTog
// (ResizeHandle) below owns both edge hairlines of the column divider;
// HeaderLeft's border-right above lines up with the DTog's LEFT hairline
// for visual continuity top-to-bottom. Without this override we got a
// doubled line AND a 1px math-offset that broke ECL/ADDM-toggle alignment.
export const FileSidebar = styled(PanelSidebar)<{ $w: number }>`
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
export const ResizeHandle = styled.div<{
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

export const DrawerTab = styled.button<{ $side: "left" | "right" }>`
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
export const FilesRail = styled.button`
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

export const FilesRailGlyph = styled.span`
  font-size: 14px;
  font-weight: 800;
`;

export const FilesRailLabel = styled.span`
  writing-mode: vertical-rl;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.65);
`;

export const FileGroup = styled.div`
  margin-bottom: 0.75rem;
`;

// ADDM — Accordion Dropdown.
// Uniform rule: every ADDM header is the same height and spans the full parent
// container width regardless of title length. box-sizing: border-box so width
// 100% + padding/border collapses to the parent's exact width. Right padding
// is bumped so the mini-switch sits in the same vertical line as the header
// row's ECL (CollapseAllBtn) — ~21px clear of the column divider.
export const AddmHeader = styled.button<{ $open: boolean }>`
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

export const AddmLabel = styled.span`
  flex: 1;
`;

export const AddmCount = styled.span`
  font-size: 0.6rem;
  color: rgba(${PINK_RGB}, 0.55);
  font-weight: 600;
`;

export const AddmBody = styled.div<{ $open: boolean }>`
  display: ${(p) => (p.$open ? "block" : "none")};
`;

export const FileItem = styled(PanelSidebarItem).attrs({ $accent: "pink" })`
  font-family: var(--font-geist-mono), monospace;
`;

export const FileItemLabel = styled.span`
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
export const NewComponentBtn = styled.button`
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

export const NewTag = styled.span`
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

export const FileItemSub = styled.span<{ $active?: boolean }>`
  font-size: 0.625rem;
  color: ${(p) => (p.$active ? `rgba(${PINK_RGB}, 0.85)` : `rgba(${PINK_RGB}, 0.55)`)};
  white-space: nowrap;

  [data-theme="light"] & {
    color: ${(p) => (p.$active ? PINK : `rgba(${PINK_RGB}, 0.75)`)};
  }
`;

export const CenterPane = styled.div`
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
export const CatalogEditorMount = styled.div`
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

export const SummaryBar = styled.div`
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

export const SummaryToggle = styled.button`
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

export const SummaryTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const SummaryKeyRow = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
`;

export const SummaryLabel = styled.span`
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

export const SummaryKey = styled.span`
  font-size: 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-text);
  opacity: 0.85;
  overflow-wrap: anywhere;
  min-width: 0;
`;

export const SummaryKeyAcronym = styled.span`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${PINK};
  margin-right: 0.4rem;
`;

export const SummaryBody = styled.div`
  padding: 0 1.25rem 1rem;
  max-width: 56rem;
`;

export const SummaryText = styled.p`
  font-size: 0.75rem;
  color: var(--t-text);
  opacity: 0.75;
  line-height: 1.6;
  margin: 0 0 0.5rem;
`;

export const UsageLabel = styled.span`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${PINK};
  margin-right: 0.5rem;
`;

export const UsageText = styled.span`
  font-size: 0.6875rem;
  color: rgba(${PINK_RGB}, 0.75);
  line-height: 1.6;

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.9);
  }
`;

export const Viewport = styled.div`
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
export const PreviewSection = styled.div<{ $open: boolean }>`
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

export const SectionHeaderBtn = styled.button`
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

export const SectionIcon = styled.span`
  display: inline-flex;
  align-items: center;
  color: ${PINK};
  line-height: 0;
  > svg { filter: drop-shadow(0 0 4px rgba(${PINK_RGB}, 0.5)); }
  [data-theme="light"] & > svg { filter: none; }
`;

// Section label that collapses to its icon when the center column is tight.
export const SectionLabel = styled.span`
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

export const DemoArea = styled.div`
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

export const DemoWrap = styled.div`
  width: 100%;
  max-width: 42rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
`;

export const ClaudeWrap = styled.div`
  flex-shrink: 0;
`;

export const EmptyCenter = styled.div`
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

export const TemplatePreviewWrap = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 1.5rem 1.75rem;
  gap: 1rem;
  ${sandboxScrollbar}
`;

export const TemplatePreviewHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--t-border);
`;

export const TemplatePreviewLabel = styled.h2`
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: ${PINK};
`;

export const TemplatePreviewId = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;

export const TemplateMetaRow = styled.div`
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 0.5rem 1rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
`;

export const TemplateMetaKey = styled.span`
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.625rem;
  font-weight: 700;
  color: var(--t-textFaint);
`;

export const TemplateMetaVal = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-text);
  word-break: break-word;
`;

export const TemplateDescription = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--t-text);
`;

export const TemplateThumb = styled.img`
  max-width: 100%;
  max-height: 280px;
  align-self: flex-start;
  border-radius: 6px;
  border: 1px solid var(--t-border);
`;

export const TemplateStatusPill = styled.span<{ $published: boolean }>`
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

export const TemplateLoading = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--t-textFaint);
  font-size: 0.8125rem;
`;

export const TemplateHeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const DeployTemplateBtn = styled.button`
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

export const TemplateDeployError = styled.div`
  font-size: 0.6875rem;
  color: #ef4444;
  font-weight: 600;
`;

export const EditTemplateBtn = styled(DeployTemplateBtn)`
  border-color: rgba(255, 255, 255, 0.4);
  background: rgba(255, 255, 255, 0.08);
  color: var(--t-text);
  text-shadow: none;
  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 0 0 8px rgba(255, 255, 255, 0.25);
  }
`;

export const SaveTemplateBtn = styled(DeployTemplateBtn)`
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

export const CancelTemplateBtn = styled(DeployTemplateBtn)`
  border-color: rgba(255, 255, 255, 0.25);
  background: transparent;
  color: var(--t-textFaint);
  text-shadow: none;
  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.08);
    box-shadow: none;
  }
`;

export const TemplateDeploySuccess = styled.div`
  margin-top: 0.375rem;
  padding: 0.4375rem 0.625rem;
  background: rgba(74, 222, 128, 0.1);
  border: 1px solid rgba(74, 222, 128, 0.35);
  border-radius: 0.375rem;
  font-size: 0.6875rem;
  color: rgb(187, 247, 208);
  [data-theme="light"] & { color: rgb(22, 101, 52); }
`;

export const TemplateDeploySuccessRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

export const TemplateDeploySuccessLabel = styled.span`
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.625rem;
  opacity: 0.85;
`;

export const TemplateDeploySuccessPath = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.6875rem;
  opacity: 0.95;
`;

export const TemplateDeploySuccessSha = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.6875rem;
  padding: 0.0625rem 0.375rem;
  border-radius: 0.1875rem;
  background: rgba(0, 0, 0, 0.25);
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.06); }
`;

export const TemplateDeploySuccessTag = styled.span`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.8;
`;

export const RevertTemplateBtn = styled(DeployTemplateBtn)`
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

export const TemplateLivePreviewFrame = styled.div`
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

export const TemplateLivePreviewLabel = styled.div`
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

export const TemplateLivePreviewIframe = styled.iframe`
  width: 100%;
  height: 36rem;
  border: 0;
  background: white;
  display: block;
`;

export const TemplateLivePreviewNote = styled.div`
  padding: 0.375rem 0.75rem;
  font-size: 0.625rem;
  color: var(--t-textFaint);
  font-style: italic;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

export const TemplateSectionsList = styled.div`
  margin: 0 1.25rem 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.375rem;
  background: rgba(0, 0, 0, 0.2);
  overflow: hidden;
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.03); border-color: rgba(0, 0, 0, 0.08); }
`;

export const TemplateSectionsListHeader = styled.div`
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

export const TemplateSectionRow = styled.div`
  display: grid;
  grid-template-columns: 1.5rem 9rem 1fr auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 0.6875rem;
  &:last-of-type { border-bottom: none; }
`;

export const TemplateSectionIdx = styled.span`
  color: var(--t-textFaint);
  text-align: right;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
`;

export const TemplateSectionType = styled.span`
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--t-text);
  font-weight: 600;
`;

export const TemplateSectionPreview = styled.span`
  color: var(--t-textFaint);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.625rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: help;
`;

export const TemplateSectionBtnGroup = styled.div`
  display: flex;
  gap: 0.25rem;
`;

export const TemplateSectionBtn = styled.button`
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

export const TemplateSectionBtnDanger = styled(TemplateSectionBtn)`
  border-color: rgba(248, 113, 113, 0.35);
  color: rgb(252, 165, 165);
  &:hover:not(:disabled) {
    background: rgba(248, 113, 113, 0.15);
    border-color: rgba(248, 113, 113, 0.55);
  }
  [data-theme="light"] & { color: rgb(153, 27, 27); }
`;

export const TemplateAddSectionRow = styled.div`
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

export const TemplateSectionsHint = styled.div`
  margin: 0 1.25rem 0.5rem;
  padding: 0.4375rem 0.625rem;
  font-size: 0.625rem;
  color: rgb(252, 165, 165);
  background: rgba(248, 113, 113, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.25);
  border-radius: 0.25rem;
  font-style: italic;
`;

export const TemplateEditTextarea = styled.textarea`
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


export const CodePane = styled.div<{ $w: number }>`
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

export const CodeHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const CodeLabel = styled.span<{ $edit?: boolean }>`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => (p.$edit ? GOLD : PINK)};
`;

export const CodeTag = styled.span`
  font-size: 0.5625rem;
  font-family: var(--font-geist-mono), monospace;
  color: rgba(${PINK_RGB}, 0.7);

  [data-theme="light"] & {
    color: rgba(${PINK_RGB}, 0.85);
  }
`;

export const CodeEditorWrap = styled.div`
  flex: 1;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

export const CodeEditor = styled.textarea`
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

export const SearchBar = styled.div`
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

export const SearchInput = styled.input`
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

export const SearchCount = styled.span`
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

export const SearchNavBtn = styled.button`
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

export const SearchCloseBtn = styled.button`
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

export const SearchCaseBtn = styled.button<{ $active?: boolean }>`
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

export const CodeTabBar = styled.div`
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const CodeTabBtn = styled.button<{ $active?: boolean }>`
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

export const CodeFooter = styled.div`
  padding: 0.5rem 1rem;
  font-size: 0.5625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  flex-shrink: 0;
  border-top: 1px solid var(--t-border);
  color: var(--t-textFaint);
`;

export const DraftSbdmWrap = styled.div`
  position: relative;
`;

export const DraftArrow = styled.span`
  font-size: 8px;
`;

export const DraftNumber = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${GOLD};
`;

export const DraftDate = styled.span`
  margin-left: 0.5rem;
  font-size: 0.625rem;
  color: rgba(${GOLD_RGB}, 0.7);

  [data-theme="light"] & {
    color: rgba(${GOLD_RGB}, 0.85);
  }
`;

export const FileItemsWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

export const FileItemRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.375rem;
`;

export const StyleFooterRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
`;

export const AutoSavedFlash = styled.span<{ $visible: boolean }>`
  font-size: 0.5625rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.7);
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  transition: opacity ${(p) => (p.$visible ? "0.15s" : "1.5s")} ease;
  pointer-events: none;
  white-space: nowrap;
`;
