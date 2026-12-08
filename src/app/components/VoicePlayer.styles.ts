// VoicePlayer's styles — moved out of VoicePlayer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Wrap = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 6px 10px;
  border-radius: 12px;
  background: ${(p) => p.$accent}14;
  border: 1px solid ${(p) => p.$accent}44;
  max-width: 280px;
`;

export const PlayBtn = styled.button<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: ${(p) => p.$accent};
  color: #0a0a0a;
  cursor: pointer;
  flex-shrink: 0;

  &:hover { box-shadow: 0 0 10px ${(p) => p.$accent}88; }
  &:active { transform: scale(0.94); }
`;

export const WaveTrack = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 26px;
  cursor: pointer;
  position: relative;
`;

export const Bar = styled.span<{ $h: number; $active: boolean; $accent: string }>`
  width: 3px;
  height: ${(p) => p.$h}px;
  border-radius: 2px;
  background: ${(p) => (p.$active ? p.$accent : "var(--t-textFaint)")};
  opacity: ${(p) => (p.$active ? 1 : 0.55)};
  transition: background 80ms linear;
`;

export const Time = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  font-variant-numeric: tabular-nums;
  min-width: 34px;
  text-align: right;
`;
