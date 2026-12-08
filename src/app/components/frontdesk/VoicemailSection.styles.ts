// VoicemailSection's styles — moved out of VoicemailSection.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const Label = styled.div`
  font-size: 0.85rem;
  color: var(--t-text);
`;

export const Hint = styled.div`
  font-size: 0.7rem;
  color: var(--t-textGhost);
  margin-top: 0.2rem;
`;

export const ToggleTrack = styled.button<{ $on: boolean }>`
  appearance: none;
  border: none;
  cursor: pointer;
  width: 38px;
  height: 20px;
  border-radius: 10px;
  position: relative;
  background: ${({ $on }) =>
    $on
      ? `linear-gradient(90deg, rgba(${rgb.cyan}, 0.3), rgba(${rgb.cyan}, 0.15))`
      : "rgba(120,120,120,0.25)"};
  box-shadow: ${({ $on }) =>
    $on
      ? `inset 0 0 6px rgba(${rgb.cyan}, 0.15), 0 0 8px rgba(${rgb.cyan}, 0.1)`
      : "inset 0 1px 3px rgba(0,0,0,0.2)"};
  transition: background 0.25s ease;
  flex-shrink: 0;
`;

export const ToggleKnob = styled.div<{ $on: boolean }>`
  position: absolute;
  top: 2px;
  left: ${({ $on }) => ($on ? "20px" : "2px")};
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${({ $on }) => ($on ? colors.cyan : "#888")};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
  transition: left 0.2s ease, background 0.25s ease;
`;

export const Btn = styled.button<{ $variant?: "primary" | "danger" | "ghost" }>`
  appearance: none;
  border: 1px solid
    ${({ $variant }) =>
      $variant === "danger"
        ? `rgba(${rgb.pink}, 0.4)`
        : $variant === "primary"
          ? `rgba(${rgb.cyan}, 0.4)`
          : "rgba(255,255,255,0.15)"};
  background: ${({ $variant }) =>
    $variant === "danger"
      ? `rgba(${rgb.pink}, 0.08)`
      : $variant === "primary"
        ? `rgba(${rgb.cyan}, 0.08)`
        : "transparent"};
  color: ${({ $variant }) =>
    $variant === "danger" ? colors.pink : $variant === "primary" ? colors.cyan : "var(--t-text)"};
  border-radius: 6px;
  padding: 0.4rem 0.7rem;
  font-size: 0.75rem;
  cursor: pointer;
  transition: background 0.15s ease;
  &:hover:not(:disabled) {
    background: ${({ $variant }) =>
      $variant === "danger"
        ? `rgba(${rgb.pink}, 0.16)`
        : $variant === "primary"
          ? `rgba(${rgb.cyan}, 0.16)`
          : "rgba(255,255,255,0.06)"};
  }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const Status = styled.div<{ $tone?: "ok" | "err" | "rec" }>`
  font-size: 0.7rem;
  color: ${({ $tone }) =>
    $tone === "err" ? colors.pink : $tone === "rec" ? colors.pink : $tone === "ok" ? colors.cyan : "var(--t-textGhost)"};
`;
