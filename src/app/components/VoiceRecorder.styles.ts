// VoiceRecorder's styles — moved out of VoiceRecorder.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Wrap = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 6px 10px;
  border-radius: 10px;
  background: var(--t-surface);
  border: 1px solid ${(p) => p.$accent}55;
  box-shadow: 0 0 12px ${(p) => p.$accent}33;
  flex: 1;
  min-width: 0;
`;

export const RecDot = styled.span<{ $accent: string; $paused?: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${(p) => p.$accent};
  animation: ${(p) => (p.$paused ? "none" : "recPulse 1s ease-in-out infinite")};
  opacity: ${(p) => (p.$paused ? 0.45 : 1)};

  @keyframes recPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
`;

export const WaveBox = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 28px;
  overflow: hidden;
  min-width: 0;
`;

export const Bar = styled.span<{ $h: number; $accent: string }>`
  width: 3px;
  height: ${(p) => Math.max(3, p.$h)}px;
  border-radius: 2px;
  background: ${(p) => p.$accent};
  opacity: 0.85;
  transition: height 80ms linear;
`;

export const TimeLabel = styled.span`
  font-size: 0.75rem;
  color: var(--t-text);
  font-variant-numeric: tabular-nums;
  min-width: 42px;
  text-align: right;
`;

export const ActionBtn = styled.button<{ $accent?: string; $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid ${(p) => p.$danger ? "rgba(255, 90, 90, 0.5)" : (p.$accent ?? "#4ade80") + "55"};
  background: ${(p) => p.$danger ? "rgba(255, 90, 90, 0.12)" : (p.$accent ?? "#4ade80") + "22"};
  color: ${(p) => p.$danger ? "#ff6b6b" : (p.$accent ?? "#4ade80")};
  cursor: pointer;
  transition: box-shadow 0.15s, transform 0.1s;
  flex-shrink: 0;

  &:hover {
    box-shadow: 0 0 10px ${(p) => p.$danger ? "rgba(255, 90, 90, 0.45)" : (p.$accent ?? "#4ade80") + "66"};
  }
  &:active { transform: scale(0.94); }
  &:disabled { opacity: 0.5; cursor: default; box-shadow: none; }
`;

export const MicTrigger = styled.button<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  border-radius: 0.75rem;
  background: ${(p) => p.$accent}22;
  border: 1px solid ${(p) => p.$accent}55;
  color: ${(p) => p.$accent};
  cursor: pointer;
  transition: box-shadow 0.15s, transform 0.1s;

  &:hover { box-shadow: 0 0 8px ${(p) => p.$accent}66; }
  &:active { transform: scale(0.94); }
`;
