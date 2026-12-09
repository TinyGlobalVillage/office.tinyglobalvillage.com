// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, type GlowColor } from "@/app/theme";

export const TYPE_COLOR: Record<string, string> = {
  pm2: colors.gold,
  git: colors.pink,
  system: colors.green,
};

/* ── Styled ────────────────────────────────────────────────────── */

export const Main = styled.main`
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

export const Hero = styled.section`
  margin-bottom: 1.5rem;
  text-align: center;
`;

export const HeroTitle = styled.h1`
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

export const HeroSub = styled.p`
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

export const SBDMWrap = styled.section`
  position: relative;
  margin-bottom: 0.75rem;
`;

export const SBDMBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.22);
`;

export const SBDMIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${colors.orange};
  filter: drop-shadow(0 0 4px rgba(${rgb.orange}, 0.7)) drop-shadow(0 0 10px rgba(${rgb.orange}, 0.35));
`;

export const SBDMInput = styled.input`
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

export const SBDMArrow = styled.button`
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

export const SBDMPanel = styled.div`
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

export const SBDMInnerBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;

export const SBDMInnerInput = styled.input`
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

export const SBDMSortBtn = styled.button`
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

export const SBDMList = styled.div`
  max-height: 18rem;
  overflow-y: auto;
`;

export const SBDMItem = styled.button`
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

export const SBDMDot = styled.span<{ $glow: GlowColor }>`
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${(p) => colors[p.$glow]};
`;

export const SBDMSub = styled.span`
  margin-left: auto;
  font-size: 0.625rem;
  color: ${colors.pink};
`;

export const SectionTile = styled.section<{ $accent: GlowColor }>`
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

export const TilesTile = styled(SectionTile)``;

export const MasterAdl = styled(SectionTile)`
  padding: 0.75rem;
  margin-bottom: 1rem;

  @media (max-width: 767px) {
    padding-left: 0.25rem;
    padding-right: 0.25rem;
  }
`;

export const MasterBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 0.5rem;
`;

export const SectionHeader = styled.button`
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

export const SectionTitle = styled.h2<{ $accent: GlowColor }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => colors[p.$accent]};
  margin: 0;
`;

export const TilesTitle = styled(SectionTitle)``;

/* ── Tile categories (Gio 2026-08-02) ──────────────────────────────
   The grid is split into one sub-grid per category. The header row is a
   quiet accent label + count + a hairline rule that eats the remaining
   width, so the categories read as dividers rather than as competing
   headings against the section titles above them. */
export const TileCategory = styled.div`
  & + & {
    margin-top: 1.25rem;
  }
`;

/* The header row was itself the collapse <button> until the sort control moved
   in (2026-08-06). It can't stay one: a button inside a button is invalid HTML
   and one of the two silently stops working — the same trap the tile's
   copy-link control documents further down. So the row is a plain flex
   container now, and the collapse click lives on TileCategoryToggle. */
export const TileCategoryHeader = styled.div`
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
export const TileCategoryToggle = styled.button`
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
export const TileCategoryAddm = styled.span`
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
export const TileCategorySort = styled.button<{ $accent: GlowColor; $on: boolean }>`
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

export const TileCategoryTitle = styled.span<{ $accent: GlowColor }>`
  font-size: 0.625rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: rgba(${(p) => rgb[p.$accent]}, 0.75);
  white-space: nowrap;
`;

export const TileCategoryCount = styled.span<{ $accent: GlowColor }>`
  font-size: 0.625rem;
  font-weight: 700;
  color: rgba(${(p) => rgb[p.$accent]}, 0.45);
`;

export const TileCategoryRule = styled.span<{ $accent: GlowColor }>`
  flex: 1;
  height: 1px;
  background: linear-gradient(
    to right,
    rgba(${(p) => rgb[p.$accent]}, 0.25),
    rgba(${(p) => rgb[p.$accent]}, 0)
  );
`;

export const EclRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const EclLabel = styled.span`
  font-size: 0.5rem;
  color: var(--t-textGhost);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const EclSwitch = styled.button<{ $on: boolean; $accent: GlowColor }>`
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

export const TileGrid = styled.section`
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
export const TileSlot = styled.div`
  position: relative;

  &:hover > span,
  &:focus-within > span {
    opacity: 1;
  }
`;

export const TileCopy = styled.span`
  position: absolute;
  top: 0.3rem;
  right: 0.3rem;
  opacity: 0;
  transition: opacity 0.15s ease;
  z-index: 2;
`;

export const TileOuter = styled.div<{ $glow: GlowColor; $isSuggest?: boolean }>`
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

export const TileLabel = styled.span<{ $glow: GlowColor }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => colors[p.$glow]};
`;

export const TileSub = styled.span`
  font-size: 0.625rem;
  color: var(--t-textFaint);
`;

export const EmptyTiles = styled.div`
  grid-column: 1 / -1;
  text-align: center;
  font-size: 0.75rem;
  color: var(--t-textFaint);
  padding: 2rem 0;
`;

export const ActivitySub = styled.p`
  font-size: 0.75rem;
  color: rgba(${rgb.cyan}, 0.65);
  margin: 0 0 0.75rem;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.8);
  }
`;

export const ActivityDivider = styled.div`
  display: flex;
  flex-direction: column;
  border-color: var(--t-border);
`;

export const ActivityRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.375rem 0;
`;

export const ActivityTime = styled.span`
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

export const ActivityType = styled.span<{ $type: string }>`
  font-size: 0.625rem;
  font-weight: 700;
  flex-shrink: 0;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  width: 2rem;
  color: ${(p) => TYPE_COLOR[p.$type] ?? "var(--t-text)"};
`;

export const ActivityText = styled.span`
  font-size: 0.75rem;
  color: rgba(${rgb.cyan}, 0.75);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.9);
  }
`;

export const MoreLabel = styled.p`
  font-size: 0.625rem;
  color: rgba(${rgb.cyan}, 0.55);
  margin: 0.5rem 0 0;

  [data-theme="light"] & {
    color: rgba(${rgb.cyan}, 0.7);
  }
`;
