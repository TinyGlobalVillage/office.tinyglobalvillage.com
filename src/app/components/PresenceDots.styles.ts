// PresenceDots's styles — moved out of PresenceDots.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";

/* ── Animations ────────────────────────────────────────────── */

export const pulseGreen = keyframes`
  0%, 100% { box-shadow: 0 0 5px currentColor; }
  50%      { box-shadow: 0 0 2px currentColor; }
`;

/* ── Styled ────────────────────────────────────────────────── */

export const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const DotGroup = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: default;
  user-select: none;

  &:hover > [data-tooltip] {
    opacity: 1;
  }
`;

export const Dot = styled.span<{ $color: string; $online: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  flex-shrink: 0;
  background: ${({ $color }) => $color};
  box-shadow: ${({ $online, $color }) => ($online ? `0 0 5px ${$color}` : "none")};
  color: ${({ $color }) => $color};
  animation: ${({ $online }) => ($online ? pulseGreen : "none")} 2.5s ease-in-out infinite;
`;

export const NameLabel = styled.span<{ $online: boolean }>`
  font-size: 12px;
  display: none;
  color: ${({ $online }) =>
    $online ? "var(--t-textMuted)" : "var(--t-textGhost)"};

  @media (min-width: 640px) {
    display: inline;
  }
`;

export const Tooltip = styled.div<{ $dotColor: string }>`
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s;
  z-index: 50;
  background: rgba(10, 10, 15, 0.96);
  border: 1px solid ${({ $dotColor }) => $dotColor}44;

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.96);
    border-color: ${({ $dotColor }) => $dotColor}44;
  }
`;

export const TooltipName = styled.span<{ $color: string }>`
  font-weight: 700;
  color: ${({ $color }) => $color};
`;

export const TooltipLabel = styled.span`
  color: var(--t-textMuted);
  margin-left: 6px;
`;
