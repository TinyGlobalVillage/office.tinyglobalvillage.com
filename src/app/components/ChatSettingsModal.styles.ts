// ChatSettingsModal's styles — moved out of ChatSettingsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import { ModalBackdrop } from "@/app/styled";
import { hexToRgb } from "@/app/lib/hexToRgb";
import type { ChatSettings } from "./ChatSettingsModal";

/* ── Styled ────────────────────────────────────────────────────── */

export const Backdrop = styled(ModalBackdrop)`
  z-index: 80;
  padding: 0;
`;

export const Modal = styled.div`
  position: fixed;
  z-index: 81;
  display: flex;
  flex-direction: column;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(96vw, 520px);
  max-height: 85vh;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.pink}, 0.2);
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.85), 0 0 40px rgba(${rgb.pink}, 0.08);

  [data-theme="light"] & {
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.12), 0 0 40px rgba(${rgb.pink}, 0.04);
  }

  @media (max-width: 768px) {
    top: 0;
    left: 0;
    transform: none;
    width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const TabGroup = styled.div`
  display: flex;
  align-items: center;
  border-radius: 9999px;
  padding: 0.125rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
`;

export const TabBtn = styled.button<{ $active?: boolean }>`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.4)` : "transparent")};
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.2)` : "transparent")};
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textFaint)")};
  cursor: pointer;
  transition: all 0.15s;
`;

export const CountBadge = styled.span`
  font-size: 0.5625rem;
  font-weight: 700;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  background: rgba(${rgb.pink}, 0.12);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: ${colors.pink};
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
  scrollbar-width: thin;
`;

export const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const SectionLabel = styled.p`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--t-textFaint);
  margin: 0 0 0.75rem;
`;

export const Divider = styled.div`
  width: 100%;
  height: 1px;
  background: var(--t-border);
`;

export const ToggleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
`;

export const ToggleLabel = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
`;

export const Toggle = styled.button<{ $on?: boolean }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.7)` : "var(--t-borderStrong)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.2)` : "var(--t-inputBg)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb.pink}, 0.45)` : "none")};
  cursor: pointer;
  transition: all 0.18s;
  flex-shrink: 0;
`;

export const ToggleThumb = styled.span<{ $on?: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "15px" : "1px")};
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.pink : "var(--t-textFaint)")};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px rgba(${rgb.pink}, 0.85), 0 0 2px rgba(${rgb.pink}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.18s;
`;

export const RadioBtn = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.6875rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  border: none;
  transition: all 0.15s;
  text-align: left;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.1)` : "transparent")};
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textFaint)")};
`;

export const RadioCircle = styled.span<{ $active?: boolean }>`
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  border: 1px solid ${(p) => (p.$active ? colors.pink : "var(--t-textGhost)")};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const RadioDot = styled.span`
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background: ${colors.pink};
`;

export const OptionGrid = styled.div`
  display: flex;
  gap: 0.25rem;
`;

export const OptionBtn = styled.button<{ $active?: boolean }>`
  flex: 1;
  padding: 0.25rem;
  border-radius: 0.5rem;
  font-size: 0.625rem;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.15)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.pink}, 0.5)` : "var(--t-borderStrong)")};
  color: ${(p) => (p.$active ? colors.pink : "var(--t-textFaint)")};
`;

export const SubLabel = styled.p`
  font-size: 0.625rem;
  color: var(--t-textFaint);
  margin: 0 0 0.25rem;
`;

/* ── Tile card + per-subsetting ECL ────────────────────────────── */

export const TileRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`;

export const Tile = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.5rem 0.625rem;
  border-radius: 8px;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
`;

export const TileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const TileLabel = styled.span`
  flex: 1;
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--t-textFaint);
`;

export const TileBody = styled.div<{ $open: boolean }>`
  display: ${(p) => (p.$open ? "flex" : "none")};
  flex-direction: column;
  gap: 0.25rem;
`;

export const TzSelect = styled.select`
  width: 100%;
  padding: 0.375rem 0.5rem;
  font-size: 0.6875rem;
  border-radius: 0.5rem;
  background: var(--t-surface, rgba(255,255,255,0.03));
  border: 1px solid var(--t-borderStrong);
  color: var(--t-text);
  outline: none;
  cursor: pointer;

  &:focus { border-color: rgba(${rgb.pink}, 0.5); }
`;

export const EclSwitchTrack = styled.span<{ $on: boolean }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.2)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.7)` : "var(--t-borderStrong)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb.pink}, 0.45)` : "none")};
  transition: all 0.18s;
  flex-shrink: 0;
`;

export const EclSwitchThumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "15px" : "1px")};
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.pink : "var(--t-textFaint)")};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px rgba(${rgb.pink}, 0.85), 0 0 2px rgba(${rgb.pink}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.18s;
`;

export const EclLabel = styled.span`
  font-size: 0.5rem;
  color: var(--t-textGhost);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
`;

export const AvatarWrap = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const AvatarOverlay = styled.div`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.15s;

  ${AvatarWrap}:hover & {
    opacity: 1;
  }
`;

export const ProfileInput = styled.input<{ $accent?: string }>`
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: var(--t-text);
  border-radius: 0.5rem;
  padding: 0.375rem 0.75rem;
  width: 100%;
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}44` : "var(--t-borderStrong)")};
`;

export const ProfileTextarea = styled.textarea`
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  border-radius: 0.5rem;
  padding: 0.375rem 0.75rem;
  width: 100%;
  resize: none;
  border: 1px solid var(--t-borderStrong);
`;

export const SaveBtn = styled.button<{ $accent: string; $dirty?: boolean }>`
  font-size: 0.625rem;
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: ${(p) => (p.$dirty ? "pointer" : "default")};
  background: ${(p) => (p.$dirty ? `rgba(${hexToRgb(p.$accent)}, 0.22)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$dirty ? `${p.$accent}88` : "var(--t-border)")};
  color: ${(p) => (p.$dirty ? p.$accent : "var(--t-textFaint)")};
  box-shadow: ${(p) => (p.$dirty ? `0 0 8px ${p.$accent}44` : "none")};

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const StorageBar = styled.div`
  width: 100%;
  height: 0.375rem;
  border-radius: 9999px;
  overflow: hidden;
  margin-bottom: 0.75rem;
  background: var(--t-inputBg);
`;

export const StorageFill = styled.div<{ $pct: number }>`
  height: 100%;
  border-radius: 9999px;
  transition: all 0.3s;
  width: ${(p) => Math.min(100, p.$pct)}%;
  background: ${(p) => (p.$pct > 80 ? colors.red : p.$pct > 60 ? colors.gold : colors.green)};
`;

export const ClearBtn = styled.button`
  width: 100%;
  font-size: 0.625rem;
  font-weight: 700;
  padding: 0.375rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.red}, 0.1);
  border: 1px solid rgba(${rgb.red}, 0.3);
  color: ${colors.red};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
`;

export const SignOutRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.75rem;
  padding-top: 0.875rem;
  border-top: 1px solid var(--t-border);
`;

export const SignOutBtn = styled.button`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.375rem 0.875rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.red}, 0.12);
  border: 1px solid rgba(${rgb.red}, 0.4);
  color: ${colors.red};
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;

  &:hover {
    background: rgba(${rgb.red}, 0.2);
    border-color: rgba(${rgb.red}, 0.55);
  }
`;

export const SearchWrap = styled.div`
  position: relative;
`;

export const SearchIcon = styled.span`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const SearchInput = styled.input`
  width: 100%;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem 0.5rem 2rem;
  border: 1px solid var(--t-borderStrong);
`;

export const SearchClear = styled.button`
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.75rem;
  color: var(--t-textGhost);
  border: none;
  background: none;
  cursor: pointer;

  &:hover {
    color: var(--t-textMuted);
  }
`;

export const MemberCard = styled.div<{ $accent?: string; $self?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  background: ${(p) =>
    p.$self ? `rgba(${hexToRgb(p.$accent || colors.pink)}, 0.08)` : "var(--t-inputBg)"};
  border: 1px solid ${(p) => (p.$self ? `${p.$accent || colors.pink}33` : "var(--t-border)")};
`;

export const MemberName = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--t-text);
  line-height: 1.2;
`;

export const MemberYou = styled.span`
  font-size: 0.5rem;
  color: var(--t-textFaint);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
`;

export const MemberEmail = styled.p`
  font-size: 0.625rem;
  color: var(--t-textFaint);
  overflow: hidden;
  text-overflow: ellipsis;
  margin: 0.125rem 0 0;
`;

export const RoleBadge = styled.span<{ $admin?: boolean }>`
  font-size: 0.5rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.125rem 0.375rem;
  border-radius: 9999px;
  background: ${(p) => (p.$admin ? `rgba(${rgb.gold}, 0.15)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$admin ? `rgba(${rgb.gold}, 0.4)` : "var(--t-borderStrong)")};
  color: ${(p) => (p.$admin ? colors.gold : "var(--t-textFaint)")};
`;

export const RoleSelect = styled.select`
  font-size: 0.625rem;
  border-radius: 0.5rem;
  padding: 0.25rem 0.5rem;
  outline: none;
  cursor: pointer;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  color: var(--t-textMuted);
`;

export const TermAccessRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const TermAccessLabel = styled.span`
  font-size: 0.5625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
  white-space: nowrap;
`;

export const TermAccessHint = styled.span`
  font-size: 0.5625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textGhost);
  white-space: nowrap;
`;

export const PagerRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.25rem;
`;

export const PagerBtn = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.pink}, 0.1);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: ${colors.pink};

  &:disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }
`;

export const PagerInfo = styled.span`
  font-size: 0.625rem;
  color: var(--t-textFaint);
  font-variant-numeric: tabular-nums;
`;

export const ErrorText = styled.p`
  font-size: 0.5625rem;
  color: ${colors.red};
  margin: 0;
`;

export const HintText = styled.p`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  margin: 0;
`;

export const SavingText = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textFaint);
`;

/* ── ADDM section (Accordion Dropdown) ─────────────────────────── */

export const AddmWrap = styled.div`
  display: flex;
  flex-direction: column;
`;

export const MasterEclRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.25rem 0.625rem 0.5rem;
  margin-bottom: -0.5rem;
`;

export const MasterEclLabel = styled.span`
  font-size: 0.5rem;
  color: var(--t-textGhost);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const AddmHeader = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  box-sizing: border-box;
  padding: 0.5rem 0.625rem;
  background: ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.05)` : "transparent")};
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.22)` : "var(--t-border)")};
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  color: ${(p) => (p.$open ? colors.pink : "var(--t-textFaint)")};
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  transition: background 0.15s, border-color 0.15s, color 0.15s;

  &:hover {
    background: rgba(${rgb.pink}, 0.08);
    border-color: rgba(${rgb.pink}, 0.35);
    color: ${colors.pink};
  }
`;

export const AddmLabel = styled.span`
  flex: 1;
`;

export const AddmCount = styled.span`
  font-size: 0.5625rem;
  color: rgba(${rgb.pink}, 0.55);
  font-weight: 600;
`;

export const CollapseAllTrack = styled.span<{ $on: boolean }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.7)` : "var(--t-borderStrong)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.2)` : "var(--t-inputBg)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb.pink}, 0.45)` : "none")};
  transition: all 0.18s;
  flex-shrink: 0;
`;

export const CollapseAllThumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "15px" : "1px")};
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.pink : "var(--t-textFaint)")};
  box-shadow: ${(p) =>
    p.$on
      ? `0 0 8px rgba(${rgb.pink}, 0.85), 0 0 2px rgba(${rgb.pink}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.18s;
`;

export const AddmBody = styled.div<{ $open: boolean }>`
  display: ${(p) => (p.$open ? "block" : "none")};
  padding: 0.75rem 0 0.25rem;
`;

/* ── Color palette ─────────────────────────────────────────────── */

export const PaletteGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

export const PaletteCol = styled.div<{ $bg: "dark" | "light" }>`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.5rem;
  border-radius: 8px;
  background: ${(p) => (p.$bg === "dark" ? "#0a0a12" : "#f8f6f3")};
  border: 1px solid ${(p) => (p.$bg === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)")};
`;

export const PaletteColLabel = styled.span<{ $bg: "dark" | "light" }>`
  font-size: 0.5rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => (p.$bg === "dark" ? "rgba(255,255,255,0.55)" : "rgba(26,26,46,0.55)")};
`;

export const SwatchRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
`;

export const Swatch = styled.button<{ $color: string; $selected: boolean }>`
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.12s, box-shadow 0.12s;
  background: ${(p) => p.$color};
  border: 2px solid
    ${(p) => (p.$selected ? "#ffffff" : "transparent")};
  box-shadow: ${(p) =>
    p.$selected
      ? `0 0 0 1px ${p.$color}, 0 0 8px ${p.$color}`
      : "0 1px 2px rgba(0,0,0,0.4)"};

  &:hover {
    transform: scale(1.12);
  }
`;

export const PreviewGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-top: 0.75rem;
`;

export const PREVIEW_SIZE_PX: Record<ChatSettings["fontSize"], { name: string; bubble: string }> = {
  xs:   { name: "0.5625rem", bubble: "0.5rem"    },
  sm:   { name: "0.625rem",  bubble: "0.5625rem" },
  base: { name: "0.6875rem", bubble: "0.625rem"  },
};

export const FONT_FAMILY_CSS: Record<string, string> = {
  sans: "sans-serif",
  mono: "monospace",
  serif: "serif",
};

export const PreviewCard = styled.div<{ $bg: "dark" | "light"; $accent: string; $font?: string }>`
  padding: 0.625rem;
  border-radius: 8px;
  background: ${(p) => (p.$bg === "dark" ? "#0a0a12" : "#f8f6f3")};
  border: 1px solid ${(p) => p.$accent}44;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-family: ${(p) => FONT_FAMILY_CSS[p.$font ?? "sans"] ?? "sans-serif"};
`;

export const PreviewName = styled.span<{ $accent: string; $size?: ChatSettings["fontSize"] }>`
  font-size: ${(p) => PREVIEW_SIZE_PX[p.$size ?? "sm"].name};
  font-weight: 700;
  color: ${(p) => p.$accent};
`;

export const PreviewBubble = styled.div<{ $bg: "dark" | "light"; $accent: string; $size?: ChatSettings["fontSize"] }>`
  align-self: flex-end;
  max-width: 80%;
  padding: 0.25rem 0.5rem;
  font-size: ${(p) => PREVIEW_SIZE_PX[p.$size ?? "sm"].bubble};
  border-radius: 10px 10px 2px 10px;
  background: ${(p) => `${p.$accent}22`};
  border: 1px solid ${(p) => `${p.$accent}55`};
  color: ${(p) => (p.$bg === "dark" ? "rgba(255,255,255,0.85)" : "rgba(26,26,46,0.85)")};
`;

export const PreviewSaved = styled.span`
  font-size: 0.5rem;
  color: rgba(74, 222, 128, 0.8);
  opacity: 0;
  transition: opacity 0.2s;

  &[data-visible="true"] {
    opacity: 1;
  }
`;
