// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../../theme";
import type { SectionAccent } from "./page";

/* ── Styled Components ─────────────────────────────────────────── */

export const PageMain = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 7rem 1rem 8rem;
  max-width: 72rem;
  margin: 0 auto;
  width: 100%;
  gap: 1.25rem;
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
`;

export const PageSubtitle = styled.p`
  font-size: 0.875rem;
  color: var(--t-textGhost);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const TerminalShortcut = styled.button<{ $running: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-family: monospace;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => (p.$running ? `${colors.gold}` : `rgba(${rgb.pink}, 0.3)`)};
  color: ${(p) => (p.$running ? colors.gold : colors.pink)};

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.6rem;
`;

export const CockpitPill = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1.1rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  color: ${colors.cyan};
  background: rgba(${rgb.cyan}, 0.1);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  box-shadow: 0 0 16px rgba(${rgb.cyan}, 0.25);
  transition: box-shadow 0.15s, background 0.15s;
  &:hover { background: rgba(${rgb.cyan}, 0.18); box-shadow: 0 0 22px rgba(${rgb.cyan}, 0.45); }
`;

export const CockpitPillSub = styled.span`
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--t-textFaint);
`;

export const TerminalLineCount = styled.span`
  color: var(--t-textGhost);
`;

export const GroupsColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const GroupWrap = styled.div<{ $color: string }>`
  border-radius: 1rem;
  overflow: hidden;
  background: linear-gradient(44deg, hsla(190, 100%, 12%, 0.4), rgba(0, 0, 0, 0.8));
  border: 1px solid ${(p) => p.$color}22;

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: ${(p) => p.$color}33;
  }
`;

export const GroupHeader = styled.button<{ $color: string }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  text-align: left;
  background: transparent;
  border: none;
  cursor: pointer;
`;

export const GroupIcon = styled.span`
  font-size: 1.5rem;
`;

export const GroupTitle = styled.div<{ $color: string }>`
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) => p.$color};
`;

export const GroupSubtitle = styled.div`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  margin-top: 0.125rem;
`;


export const GroupBody = styled.div<{ $color: string }>`
  padding: 0 1rem 1rem;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  border-top: 1px solid ${(p) => p.$color}18;
`;

export const ActionCardWrap = styled.div<{ $danger?: boolean; $color: string }>`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  border-radius: 0.75rem;
  padding: 1rem;
  margin-top: 0.75rem;
  transition: all 0.2s;
  background: ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.06)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$danger ? `${colors.red}22` : `${p.$color}22`)};

  [data-theme="light"] & {
    background: ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.04)` : "var(--t-surface)")};
  }
`;

export const ActionLabel = styled.div<{ $danger?: boolean; $color: string }>`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
  color: ${(p) => (p.$danger ? colors.red : p.$color)};
`;

export const ActionDesc = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  line-height: 1.625;
`;

export const ActionTriggerBtn = styled.button<{ $danger?: boolean; $color: string }>`
  align-self: flex-start;
  padding: 0.375rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
  background: ${(p) =>
    p.$danger
      ? `linear-gradient(to right, ${colors.red}, #cc0000)`
      : `linear-gradient(to right, ${p.$color}cc, ${p.$color}88)`};
  color: ${(p) => (p.$danger ? "#fff" : "#0a0a0a")};
  box-shadow: ${(p) => `0 0 10px ${p.$color}44`};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    box-shadow: none;
  }
`;

/* Form modal */

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: var(--t-overlay, rgba(0, 0, 0, 0.75));
`;

export const ModalContent = styled.div<{ $color: string }>`
  width: 100%;
  max-width: 28rem;
  max-height: calc(100vh - 2rem);
  border-radius: 1rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: linear-gradient(44deg, hsl(190, 100%, 10%), #0a0a0a);
  border: 1px solid ${(p) => p.$color}44;
  box-shadow: 0 0 40px ${(p) => p.$color}22;

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 24px 48px rgba(0, 0, 0, 0.15);
  }
`;

export const ModalScrollBody = styled.div<{ $color: string }>`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  margin: 0 -0.5rem;
  padding: 0 0.5rem;

  /* themed thin scrollbar — accent on transparent track */
  scrollbar-width: thin;
  scrollbar-color: ${(p) => p.$color}66 transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${(p) => p.$color}44;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: ${(p) => p.$color}88;
  }
`;

export const ModalTitle = styled.h3<{ $color: string }>`
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.25rem;
  color: ${(p) => p.$color};
`;

export const ModalDesc = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted);
`;

export const FieldLabel = styled.label`
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--t-textMuted);
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const StyledInput = styled.input<{ $color: string }>`
  width: 100%;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  outline: none;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => p.$color}33;
  color: var(--t-text);

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const StyledSelect = styled.select<{ $color: string }>`
  width: 100%;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  outline: none;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => p.$color}33;
  color: var(--t-text);
`;

export const ConfirmLabel = styled.label`
  font-size: 0.75rem;
  color: ${colors.red};
`;

export const ConfirmInput = styled.input`
  width: 100%;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  font-family: monospace;
  outline: none;
  background: rgba(${rgb.red}, 0.08);
  border: 1px solid rgba(${rgb.red}, 0.3);
  color: var(--t-text);

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const ModalButtons = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 0.25rem;
`;

export const CancelBtn = styled.button`
  flex: 1;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--t-textMuted);
  border: 1px solid var(--t-borderStrong);
  background: transparent;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--t-text);
  }
`;

export const RunBtn = styled.button<{ $danger?: boolean; $color: string }>`
  flex: 1;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) =>
    p.$danger
      ? `linear-gradient(to right, ${colors.red}, #cc0000)`
      : `linear-gradient(to right, ${p.$color}dd, ${p.$color}99)`};
  color: ${(p) => (p.$danger ? "#fff" : "#0a0a0a")};
  box-shadow: ${(p) => `0 0 12px ${p.$color}44`};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
    box-shadow: none;
  }
`;

/* ── Chips input + Lightswitch (custom field types) ───────────── */

export const ChipsRoot = styled.div<{ $color: string }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  width: 100%;
  border-radius: 0.5rem;
  padding: 0.4rem 0.5rem;
  outline: none;
  cursor: text;
  min-height: 2.25rem;
  transition: border-color 0.15s;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => p.$color}33;

  &:focus-within {
    border-color: ${(p) => p.$color}77;
  }
`;

export const Chip = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem;
  border-radius: 0.5rem;
  font-size: 0.7rem;
  font-family: monospace;
  background: ${(p) => p.$color}22;
  border: 1px solid ${(p) => p.$color}55;
  color: ${(p) => p.$color};
`;

export const ChipX = styled.button<{ $color: string }>`
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0 0.125rem;
  font-size: 0.85rem;
  line-height: 1;
  color: ${(p) => p.$color};

  &:hover {
    color: var(--t-text);
  }
`;

export const ChipsInputField = styled.input`
  flex: 1;
  min-width: 6rem;
  background: transparent;
  border: none;
  outline: none;
  padding: 0.125rem 0.25rem;
  font-size: 0.75rem;
  color: var(--t-text);

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const LSTrack = styled.button<{ $on: boolean; $color: string }>`
  appearance: none;
  border: none;
  cursor: pointer;
  position: relative;
  width: 38px;
  height: 20px;
  border-radius: 10px;
  flex-shrink: 0;
  transition: all 0.25s ease;
  background: ${(p) =>
    p.$on
      ? `linear-gradient(90deg, ${p.$color}55, ${p.$color}22)`
      : "rgba(120,120,120,0.2)"};
  box-shadow: ${(p) =>
    p.$on
      ? `inset 0 0 6px ${p.$color}33, 0 0 8px ${p.$color}22`
      : "inset 0 1px 3px rgba(0,0,0,0.2)"};

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px ${(p) => p.$color}44;
  }
`;

export const LSKnob = styled.div<{ $on: boolean; $color: string }>`
  position: absolute;
  top: 2px;
  left: ${(p) => (p.$on ? "20px" : "2px")};
  width: 16px;
  height: 16px;
  border-radius: 50%;
  transition: all 0.25s ease;
  background: ${(p) =>
    p.$on
      ? `radial-gradient(circle at 40% 35%, ${p.$color}ee, ${p.$color}, ${p.$color}88)`
      : "radial-gradient(circle at 40% 35%, #888, #555)"};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px ${p.$color}80, 0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)`
      : "0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)"};
`;

export const ToggleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.25rem 0;
`;

export const ToggleLabelCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  flex: 1;
`;

export const FieldHelp = styled.div`
  font-size: 0.65rem;
  color: var(--t-textGhost);
  line-height: 1.4;
`;

export const GearBtn = styled.button<{ $color: string }>`
  background: transparent;
  border: 1px solid ${(p) => p.$color}33;
  color: ${(p) => p.$color}cc;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    border-color: ${(p) => p.$color}77;
    color: ${(p) => p.$color};
    box-shadow: 0 0 8px ${(p) => p.$color}33;
  }
`;

export const ActionTopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
`;

/* ── ADDM styled-components ─────────────────────────────────────────────
 * Pattern: ~/.claude/vocabulary/ADDM.md. Each section is its own tile, its
 * accent matching the dominant color of the content within (gold for
 * Hardening + Backups, cyan for Link Tools + Domains, etc.).
 */

export const AddmSectionTile = styled.div<{ $accent: SectionAccent; $open: boolean }>`
  width: 100%;
  border: 1px solid ${(p) => (p.$open
    ? `rgba(${rgb[p.$accent]}, 0.28)`
    : `rgba(${rgb[p.$accent]}, 0.12)`)};
  border-radius: 0.625rem;
  background: ${(p) => (p.$open
    ? `rgba(${rgb[p.$accent]}, 0.04)`
    : "rgba(0,0,0,0.18)")};
  transition: border-color 0.15s, background 0.15s;
  overflow: hidden;
`;

export const AddmHeader = styled.button<{ $open: boolean; $accent: SectionAccent }>`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  box-sizing: border-box;
  min-height: 2.6rem;
  padding: 0.55rem 0.875rem;
  margin: 0;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: ${(p) => (p.$open
    ? colors[p.$accent]
    : `rgba(${rgb[p.$accent]}, 0.7)`)};
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: rgba(${(p) => rgb[p.$accent]}, 0.08);
    color: ${(p) => colors[p.$accent]};
  }
`;

export const AddmLabel = styled.span`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  text-align: left;
`;

export const AddmLabelMain = styled.span``;

export const AddmLabelSub = styled.span`
  font-size: 0.625rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: none;
  color: var(--t-textFaint);
`;

export const AddmCount = styled.span<{ $accent: SectionAccent }>`
  font-size: 0.625rem;
  color: rgba(${(p) => rgb[p.$accent]}, 0.55);
  font-weight: 600;
  letter-spacing: 0.06em;
`;

export const AddmCountSoon = styled.span<{ $accent: SectionAccent }>`
  font-size: 0.55rem;
  color: rgba(${(p) => rgb[p.$accent]}, 0.45);
  font-style: italic;
  font-weight: 500;
  text-transform: lowercase;
  letter-spacing: 0.04em;
`;

export const CollapseAllTrack = styled.span<{ $on: boolean; $accent?: SectionAccent }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on
    ? `rgba(${rgb[p.$accent || "pink"]}, 0.7)`
    : "rgba(255,255,255,0.2)")};
  background: ${(p) => (p.$on
    ? `rgba(${rgb[p.$accent || "pink"]}, 0.2)`
    : "rgba(255,255,255,0.05)")};
  box-shadow: ${(p) => (p.$on
    ? `0 0 8px rgba(${rgb[p.$accent || "pink"]}, 0.45)`
    : "none")};
  transition: all 0.18s;
  flex-shrink: 0;
`;

export const CollapseAllThumb = styled.span<{ $on: boolean; $accent?: SectionAccent }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "15px" : "1px")};
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(p) => (p.$on
    ? colors[p.$accent || "pink"]
    : "rgba(255,255,255,0.35)")};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px rgba(${rgb[p.$accent || "pink"]}, 0.85), 0 0 2px rgba(${rgb[p.$accent || "pink"]}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.18s;
`;

export const AddmBody = styled.div<{ $open: boolean; $accent: SectionAccent }>`
  display: ${(p) => (p.$open ? "block" : "none")};
  padding: 0.5rem 0.875rem 1rem;
  border-top: 1px solid rgba(${(p) => rgb[p.$accent]}, 0.12);
`;

export const PlaceholderBody = styled.div<{ $accent: SectionAccent }>`
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--t-textFaint);
  font-style: italic;
  padding: 0.5rem 0.75rem;
  border-left: 2px solid rgba(${(p) => rgb[p.$accent]}, 0.25);
`;

/* Outer parent tile — wraps all sections + houses the master Collapse-All.
 * Cyan accent matches the UTILS surface (one accent per surface rule). */

export const ParentTile = styled.div`
  width: 100%;
  border: 1px solid rgba(${rgb.cyan}, 0.22);
  border-radius: 0.875rem;
  background: linear-gradient(180deg, rgba(${rgb.cyan}, 0.03), rgba(0,0,0,0.2));
  padding: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

export const ParentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0.625rem;
  border: 1px dashed rgba(${rgb.cyan}, 0.25);
  border-radius: 0.5rem;
  background: rgba(${rgb.cyan}, 0.04);
  cursor: pointer;
  user-select: none;
  &:hover {
    background: rgba(${rgb.cyan}, 0.08);
    border-color: rgba(${rgb.cyan}, 0.4);
  }
`;

export const ParentTitle = styled.span<{ $allOpen: boolean }>`
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${(p) => (p.$allOpen ? colors.cyan : `rgba(${rgb.cyan}, 0.6)`)};
`;

export const ParentHint = styled.span`
  font-size: 0.6rem;
  color: var(--t-textGhost);
  margin-left: auto;
  font-style: italic;
`;

export const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 0.75rem;
`;

export const LinkToolsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.25rem;
`;

export const transcribingPulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 12px rgba(185, 124, 255, 0.35),
                inset 0 0 12px rgba(185, 124, 255, 0.06);
    border-color: rgba(185, 124, 255, 0.55);
  }
  50% {
    box-shadow: 0 0 28px rgba(185, 124, 255, 0.7),
                inset 0 0 18px rgba(185, 124, 255, 0.12);
    border-color: rgba(185, 124, 255, 0.95);
  }
`;

export const LinkToolsTile = styled.button<{ $transcribing?: boolean }>`
  display: flex; flex-direction: column; gap: 0.4rem;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.04);
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  border-radius: 0.625rem;
  color: var(--t-text);
  transition: all 0.15s;
  &:hover {
    background: rgba(${rgb.cyan}, 0.1);
    border-color: rgba(${rgb.cyan}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.cyan}, 0.15);
  }

  ${(p) => p.$transcribing && `
    border: 2px dashed rgba(185, 124, 255, 0.7);
    background: rgba(185, 124, 255, 0.06);
    animation: ${transcribingPulse.getName()} 2s ease-in-out infinite;
    &:hover {
      background: rgba(185, 124, 255, 0.1);
      border-color: rgba(185, 124, 255, 0.95);
    }
  `}
`;

export const TileBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.4rem;
  border-radius: 999px;
  background: rgba(185, 124, 255, 0.25);
  border: 1px solid rgba(185, 124, 255, 0.6);
  color: rgba(220, 200, 255, 0.95);
  font-size: 0.7rem;
  font-weight: 700;
  margin-left: 0.5rem;
`;

export const LinkToolsTileTop = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: ${colors.cyan};
  letter-spacing: 0.04em;
`;

export const LinkToolsTileSub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

export const LinkToolsGroupHeader = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.cyan};
  margin: 0.25rem 0 0.625rem;
`;

export const LinkToolsGroupSub = styled.span`
  font-size: 0.6875rem;
  font-weight: 500;
  color: var(--t-textFaint);
  text-transform: none;
  letter-spacing: 0.04em;
`;

export const HardeningGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.25rem;
`;

export const HardeningTile = styled.button`
  display: flex; flex-direction: column; gap: 0.4rem;
  padding: 1rem;
  text-align: left;
  cursor: pointer;
  background: rgba(${rgb.gold}, 0.04);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.625rem;
  color: var(--t-text);
  transition: all 0.15s;
  &:hover {
    background: rgba(${rgb.gold}, 0.1);
    border-color: rgba(${rgb.gold}, 0.55);
    box-shadow: 0 0 18px rgba(${rgb.gold}, 0.15);
  }
`;

// Folding tile = the tile button + its quick-bar (a button can't nest in a button), framed as one.
export const FoldingTileWrap = styled.div`
  display: flex; flex-direction: column;
  border: 1px solid rgba(${rgb.gold}, 0.3); border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
  & > button { border: none; background: transparent; }
`;

export const HardeningTileTop = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: ${colors.gold};
  letter-spacing: 0.04em;
`;

export const HardeningTileSub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.45;
`;

export const HardeningGroupHeader = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.gold};
  margin: 0.25rem 0 0.625rem;
`;

export const HardeningGroupSub = styled.span`
  font-size: 0.6875rem;
  font-weight: 500;
  color: var(--t-textFaint);
  text-transform: none;
  letter-spacing: 0.04em;
`;
