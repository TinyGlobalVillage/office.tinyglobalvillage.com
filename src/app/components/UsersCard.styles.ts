// UsersCard's styles — moved out of UsersCard.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";
import { hexToRgb } from "@/app/lib/hexToRgb";

/* ── Styled ────────────────────────────────────────────────── */

export const Card = styled.div<{ $embedded?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-width: 0;
  overflow: hidden;
  background: ${(p) => (p.$embedded ? "transparent" : "var(--t-surface)")};
  border: ${(p) => (p.$embedded ? "none" : `1px solid rgba(${rgb.violet}, 0.25)`)};
  border-radius: ${(p) => (p.$embedded ? "0" : "16px")};
  padding: ${(p) => (p.$embedded ? "0" : "20px")};
  box-shadow: ${(p) => (p.$embedded ? "none" : `0 0 24px rgba(${rgb.violet}, 0.06)`)};

  [data-theme="light"] & {
    background: ${(p) => (p.$embedded ? "transparent" : "var(--t-surface)")};
    border-color: ${(p) => (p.$embedded ? "transparent" : `rgba(${rgb.violet}, 0.3)`)};
    box-shadow: ${(p) => (p.$embedded ? "none" : `0 0 16px rgba(${rgb.violet}, 0.04)`)};
  }
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Title = styled.h3`
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.violet};
`;

export const PingBadge = styled.span`
  font-size: 9px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 9999px;
  background: rgba(${rgb.violet}, 0.18);
  border: 1px solid rgba(${rgb.violet}, 0.45);
  color: ${colors.violet};
`;

export const UserList = styled.div<{ $cols: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$cols}, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
`;

export const TpgRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 6px;

  @media (max-width: 599px) {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
`;

export const TpgInfo = styled.span`
  font-size: 11px;
  font-family: var(--font-geist-mono), monospace;
  font-variant-numeric: tabular-nums;
  color: ${colors.violet};
  text-shadow: 0 0 5px rgba(${rgb.violet}, 0.45);
`;

export const TpgControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 599px) {
    justify-content: center;
    flex-wrap: wrap;
  }
`;

export const TpgDropWrap = styled.div`
  position: relative;
`;

export const TpgDropTrigger = styled.button<{ $open?: boolean }>`
  appearance: none;
  background: rgba(${rgb.violet}, ${(p) => (p.$open ? 0.18 : 0.08)});
  border: 1px solid rgba(${rgb.violet}, ${(p) => (p.$open ? 0.75 : 0.5)});
  border-radius: 9999px;
  color: ${colors.violet};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 4px 22px 4px 10px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  filter: drop-shadow(0 0 4px rgba(${rgb.violet}, 0.45));
  position: relative;

  &::after {
    content: "";
    position: absolute;
    right: 8px;
    top: 50%;
    width: 0;
    height: 0;
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid ${colors.violet};
    transform: translateY(-50%) ${(p) => (p.$open ? "rotate(180deg)" : "rotate(0deg)")};
    transition: transform 0.15s;
  }

  &:hover {
    background-color: rgba(${rgb.violet}, 0.15);
  }

  [data-theme="light"] & {
    background-color: rgba(${rgb.violet}, 0.06);
  }
`;

export const TpgDropMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 4px;
  min-width: 96px;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.5);
  border-radius: 12px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55), 0 0 16px rgba(${rgb.violet}, 0.35);
  overflow: hidden;
  z-index: 20;
  backdrop-filter: blur(8px);

  [data-theme="light"] & {
    background: rgba(${rgb.violet}, 0.08);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18), 0 0 12px rgba(${rgb.violet}, 0.25);
  }
`;

export const TpgDropItem = styled.button<{ $active?: boolean }>`
  width: 100%;
  text-align: left;
  padding: 6px 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  border: none;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.violet}, 0.24)` : "transparent")};
  color: ${(p) => (p.$active ? colors.violet : "var(--t-text)")};
  transition: background 0.12s, color 0.12s;
  text-shadow: ${(p) => (p.$active ? `0 0 6px rgba(${rgb.violet}, 0.6)` : "none")};

  &:hover {
    background: rgba(${rgb.violet}, 0.22);
    color: ${colors.violet};
    text-shadow: 0 0 6px rgba(${rgb.violet}, 0.55);
  }

  & + & {
    border-top: 1px solid rgba(${rgb.violet}, 0.18);
  }
`;

export const TpgCustomInput = styled.input`
  width: 56px;
  padding: 4px 8px;
  border-radius: 9999px;
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.5);
  color: ${colors.violet};
  font-size: 11px;
  font-weight: 700;
  text-align: center;
  outline: none;
  font-variant-numeric: tabular-nums;

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

export const ResetBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.1);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  color: ${colors.cyan};
  filter: drop-shadow(0 0 3px rgba(${rgb.cyan}, 0.45));

  &:hover {
    background: rgba(${rgb.cyan}, 0.2);
  }
`;

export const TpgBtn = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  color: ${colors.violet};
  background: rgba(${rgb.violet}, 0.08);
  border: 1px solid rgba(${rgb.violet}, 0.5);
  transition: all 0.15s;

  [data-theme="light"] & {
    background: rgba(${rgb.violet}, 0.06);
    border-color: rgba(${rgb.violet}, 0.45);
  }

  &:not(:disabled):hover {
    color: ${colors.violet};
    border-color: ${colors.violet};
    background: rgba(${rgb.violet}, 0.15);
    box-shadow: 0 0 10px rgba(${rgb.violet}, 0.7);
    text-shadow: 0 0 6px rgba(${rgb.violet}, 0.8);
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
`;

export const UserBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 12px;
  padding: 8px;
  transition: all 0.15s;
  text-align: left;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.03);
  border: none;
  cursor: pointer;

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.02);
  }
`;

export const AvatarWrap = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const StatusDot = styled.span<{ $online: boolean }>`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  border: 2px solid var(--t-bg);
  background: ${({ $online }) => ($online ? "#4ade80" : "#374151")};
  box-shadow: ${({ $online }) => ($online ? "0 0 5px #4ade80" : "none")};
`;

export const InfoCol = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

export const DisplayName = styled.span<{ $accent: string }>`
  font-size: 14px;
  font-weight: 600;
  color: ${({ $accent }) => $accent};
  text-shadow: ${({ $accent }) => `0 0 6px rgba(${hexToRgb($accent)}, 0.45)`};
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const SubText = styled.span<{ $accent: string }>`
  font-size: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${({ $accent }) => `rgba(${hexToRgb($accent)}, 0.75)`};
`;

export const UnreadBadge = styled.span<{ $accent: string }>`
  flex-shrink: 0;
  font-size: 9px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 9999px;
  background: ${({ $accent }) => `rgba(${hexToRgb($accent)}, 0.2)`};
  border: ${({ $accent }) => `1px solid ${$accent}66`};
  color: ${({ $accent }) => $accent};
`;

export const ArrowHint = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${colors.violet};
  flex-shrink: 0;
  filter: drop-shadow(0 0 4px rgba(${rgb.violet}, 0.55));
  transition: transform 0.15s, filter 0.15s;

  ${UserBtn}:hover & {
    filter: drop-shadow(0 0 10px rgba(${rgb.violet}, 0.85));
    transform: translateX(2px);
  }
`;

export const MemoDivider = styled.div`
  border-top: 1px solid var(--t-border);
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const MemoLabel = styled.p`
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${colors.violet};
  text-shadow: 0 0 6px rgba(${rgb.violet}, 0.5);
`;

export const MemoSearch = styled.input`
  width: 100%;
  padding: 6px 8px;
  border-radius: 6px;
  background: rgba(${rgb.violet}, 0.06);
  border: 1px solid rgba(${rgb.violet}, 0.25);
  color: var(--t-text);
  font-size: 11px;
  outline: none;

  &::placeholder { color: var(--t-textFaint); }
  &:focus {
    border-color: ${colors.violet};
    box-shadow: 0 0 0 2px rgba(${rgb.violet}, 0.18);
  }
`;

export const MemoList = styled.div<{ $rows: number }>`
  display: flex;
  flex-direction: column;
  max-height: ${(p) => p.$rows * 34}px;
  overflow-y: auto;
  border-radius: 6px;

  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: rgba(${rgb.violet}, 0.3); border-radius: 2px; }
`;

export const MemoLine = styled.div<{ $accent: string }>`
  font-size: 10px;
  color: ${(p) => p.$accent};
  padding: 5px 8px;
  border-left: 2px solid ${(p) => p.$accent};
  background: color-mix(in srgb, ${(p) => p.$accent} 5%, transparent);
  margin-bottom: 8px;
  border-radius: 0 4px 4px 0;
  text-shadow: 0 0 4px color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  display: flex;
  align-items: center;
  gap: 6px;

  &:last-child { margin-bottom: 0; }
`;

export const MemoText = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const MemoActions = styled.span`
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
  flex-shrink: 0;

  ${MemoLine}:hover & { opacity: 1; }
`;

export const MemoActionBtn = styled.button<{ $accent: string }>`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  color: ${(p) => p.$accent};
  background: color-mix(in srgb, ${(p) => p.$accent} 14%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 26%, transparent);
    box-shadow: 0 0 8px color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  }
`;

export const MemoDeleteBtn = styled(MemoActionBtn)`
  &:hover {
    color: ${colors.red};
    background: rgba(${rgb.red}, 0.22);
    border-color: rgba(${rgb.red}, 0.55);
    box-shadow: 0 0 8px rgba(${rgb.red}, 0.45);
  }
`;

export const MemoEditField = styled.input<{ $accent: string }>`
  flex: 1;
  min-width: 0;
  background: transparent;
  color: ${(p) => p.$accent};
  font-size: 10px;
  border: none;
  outline: none;
  padding: 0;
`;

export const MemoHeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const MemoEclRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const MemoEclLabel = styled.span`
  font-size: 0.5rem;
  color: var(--t-textGhost);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const MemoEclSwitch = styled.span<{ $on: boolean }>`
  position: relative;
  display: inline-block;
  width: 28px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.7)` : "var(--t-borderStrong)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.2)` : "var(--t-inputBg)")};
  box-shadow: ${(p) => (p.$on ? `0 0 8px rgba(${rgb.violet}, 0.45)` : "none")};
  cursor: pointer;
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
    background: ${(p) => (p.$on ? colors.violet : "var(--t-textFaint)")};
    box-shadow: ${(p) =>
      p.$on
        ? `0 0 8px rgba(${rgb.violet}, 0.85), 0 0 2px rgba(${rgb.violet}, 1)`
        : "0 1px 2px rgba(0,0,0,0.3)"};
    transition: all 0.18s;
  }
`;

export const MemoDate = styled.span`
  opacity: 0.7;
  margin-right: 4px;
  font-variant-numeric: tabular-nums;
`;

export const MemoEmpty = styled.div`
  font-size: 10px;
  color: var(--t-textFaint);
  padding: 4px 0;
  font-style: italic;
`;
