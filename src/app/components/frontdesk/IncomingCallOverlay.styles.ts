// IncomingCallOverlay's styles — moved out of IncomingCallOverlay.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const ringPulse = keyframes`
  0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(${rgb.gold}, 0.55); }
  50%      { transform: scale(1.04); box-shadow: 0 0 0 24px rgba(${rgb.gold}, 0); }
`;

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  background: rgba(0, 0, 0, 0.82);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
`;

export const Panel = styled.div`
  width: 100%;
  max-width: 26rem;
  border: 1px solid rgba(${rgb.gold}, 0.55);
  border-radius: 1rem;
  padding: 2rem 1.5rem 1.5rem;
  background: linear-gradient(180deg, rgba(${rgb.gold}, 0.1), rgba(0, 0, 0, 0.7));
  box-shadow: 0 0 40px rgba(${rgb.gold}, 0.35);
  color: var(--t-textBase);
  text-align: center;
`;

export const SoundHint = styled.div`
  font-size: 0.72rem;
  color: ${colors.gold};
  margin-top: 0.25rem;
`;

export const Label = styled.div`
  font-size: 0.6875rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${colors.gold};
  opacity: 0.8;
  margin-bottom: 0.35rem;
`;

export const NameLine = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${colors.gold};
  text-shadow: 0 0 10px rgba(${rgb.gold}, 0.6);
  margin-bottom: 0.25rem;
  [data-theme="light"] & { text-shadow: none; }
`;

export const NumberLine = styled.div`
  font-family: var(--font-geist-mono), monospace;
  font-size: 1rem;
  color: var(--t-textGhost);
  letter-spacing: 0.04em;
  margin-bottom: 0.75rem;
`;

export const MetaLine = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  margin-bottom: 1.75rem;
`;

export const RingDot = styled.div`
  width: 5.5rem;
  height: 5.5rem;
  margin: 0 auto 1.5rem;
  border-radius: 50%;
  background: rgba(${rgb.gold}, 0.18);
  border: 2px solid rgba(${rgb.gold}, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.gold};
  animation: ${ringPulse} 1.4s ease-in-out infinite;
  svg { width: 44px; height: 44px; }
`;

export const CountdownBar = styled.div<{ $pct: number }>`
  height: 3px;
  width: 100%;
  background: rgba(${rgb.gold}, 0.15);
  border-radius: 2px;
  margin-bottom: 1rem;
  overflow: hidden;
  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${(p) => Math.max(0, Math.min(100, p.$pct))}%;
    background: ${colors.gold};
    transition: width 0.5s linear;
  }
`;

export const ButtonRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0.5rem;
`;

export const ActionBtn = styled.button<{ $variant: "accept" | "decline" | "team" }>`
  padding: 0.75rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 0.625rem;
  cursor: pointer;
  border: 1px solid ${(p) =>
    p.$variant === "accept" ? `rgba(${rgb.green}, 0.6)` :
    p.$variant === "decline" ? `rgba(${rgb.pink}, 0.6)` :
    `rgba(${rgb.gold}, 0.55)`};
  background: ${(p) =>
    p.$variant === "accept" ? `rgba(${rgb.green}, 0.2)` :
    p.$variant === "decline" ? `rgba(${rgb.pink}, 0.2)` :
    `rgba(${rgb.gold}, 0.12)`};
  color: ${(p) =>
    p.$variant === "accept" ? colors.green :
    p.$variant === "decline" ? colors.pink :
    colors.gold};
  text-shadow: 0 0 6px ${(p) =>
    p.$variant === "accept" ? `rgba(${rgb.green}, 0.55)` :
    p.$variant === "decline" ? `rgba(${rgb.pink}, 0.55)` :
    `rgba(${rgb.gold}, 0.4)`};
  transition: filter 0.12s, box-shadow 0.12s;

  &:hover:not(:disabled) {
    filter: brightness(1.15);
    box-shadow: 0 0 10px ${(p) =>
      p.$variant === "accept" ? `rgba(${rgb.green}, 0.5)` :
      p.$variant === "decline" ? `rgba(${rgb.pink}, 0.5)` :
      `rgba(${rgb.gold}, 0.45)`};
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; }

  [data-theme="light"] & { text-shadow: none; }
`;
