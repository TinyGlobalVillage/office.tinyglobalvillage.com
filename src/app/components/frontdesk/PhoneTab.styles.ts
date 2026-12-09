// PhoneTab's styles — moved out of PhoneTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css, keyframes } from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Wrap = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
`;

export const SectionHead = styled.div`
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.45);
  margin: 0;
  [data-theme="light"] & { text-shadow: none; }
`;

export const LineCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.625rem 0.875rem;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.06);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.875rem;
  color: ${colors.gold};
  text-shadow: 0 0 4px rgba(${rgb.gold}, 0.5);
  [data-theme="light"] & { text-shadow: none; }
`;

export const LineLabel = styled.span`
  font-weight: 700;
`;

export const LineNum = styled.span`
  letter-spacing: 0.04em;
`;

export const LineSelect = styled.select`
  width: 100%;
  padding: 0.55rem 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${colors.gold};
  text-shadow: 0 0 4px rgba(${rgb.gold}, 0.5);
  background: rgba(${rgb.gold}, 0.06);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.5rem;
  outline: none;
  cursor: pointer;
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, ${colors.gold} 50%),
                    linear-gradient(135deg, ${colors.gold} 50%, transparent 50%);
  background-position: calc(100% - 14px) 50%, calc(100% - 9px) 50%;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 2rem;

  &:focus {
    border-color: rgba(${rgb.gold}, 0.65);
    box-shadow: 0 0 8px rgba(${rgb.gold}, 0.3);
  }

  option {
    background: #1a1408;
    color: ${colors.gold};
  }

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.6);
    color: #a87a00;
    text-shadow: none;
    option { background: #fff; color: #a87a00; }
  }
`;

export const Display = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 1.375rem;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.08em;
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.625rem;
  outline: none;

  &:focus {
    border-color: rgba(${rgb.gold}, 0.65);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.3);
  }

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.7);
    color: #a87a00;
    text-shadow: none;
  }
`;

export const KeypadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
`;

export const Key = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.875rem 0;
  background: rgba(${rgb.gold}, 0.08);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.625rem;
  color: ${colors.gold};
  font-family: var(--font-geist-mono), monospace;
  cursor: pointer;
  transition: background 0.12s, box-shadow 0.12s, transform 0.08s;

  &:hover {
    background: rgba(${rgb.gold}, 0.18);
    box-shadow: 0 0 8px rgba(${rgb.gold}, 0.35);
  }
  &:active { transform: translateY(1px); }

  .digit {
    font-size: 1.375rem;
    font-weight: 700;
    text-shadow: 0 0 6px rgba(${rgb.gold}, 0.55);
  }
  .letters {
    font-size: 0.625rem;
    letter-spacing: 0.12em;
    opacity: 0.7;
    margin-top: 2px;
  }

  [data-theme="light"] & {
    color: #a87a00;
    .digit { text-shadow: none; }
  }
`;

export const ActionRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const CallBtn = styled.button<{ $variant: "call" | "hangup" }>`
  flex: 1;
  padding: 0.75rem 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.625rem;
  cursor: pointer;
  border: 1px solid ${(p) => (p.$variant === "call" ? `rgba(${rgb.green}, 0.55)` : `rgba(${rgb.pink}, 0.55)`)};
  background: ${(p) => (p.$variant === "call" ? `rgba(${rgb.green}, 0.18)` : `rgba(${rgb.pink}, 0.18)`)};
  color: ${(p) => (p.$variant === "call" ? colors.green : colors.pink)};
  text-shadow: 0 0 6px ${(p) => (p.$variant === "call" ? `rgba(${rgb.green}, 0.55)` : `rgba(${rgb.pink}, 0.55)`)};
  transition: background 0.12s, box-shadow 0.12s;

  &:hover:not(:disabled) {
    background: ${(p) => (p.$variant === "call" ? `rgba(${rgb.green}, 0.32)` : `rgba(${rgb.pink}, 0.32)`)};
    box-shadow: 0 0 10px ${(p) => (p.$variant === "call" ? `rgba(${rgb.green}, 0.5)` : `rgba(${rgb.pink}, 0.5)`)};
  }
  &:disabled { opacity: 0.4; cursor: not-allowed; }

  [data-theme="light"] & { text-shadow: none; }
`;

export const EraseBtn = styled.button`
  padding: 0 0.75rem;
  background: transparent;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.625rem;
  color: ${colors.gold};
  font-size: 1.125rem;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.14); }
`;

// ── In-call screens: the keypad transforms into a ringing view, then a live view ──
export const ringShake = keyframes`
  0%, 55%, 100% { transform: rotate(0deg); }
  5%  { transform: rotate(-16deg); }
  15% { transform: rotate(13deg); }
  25% { transform: rotate(-10deg); }
  35% { transform: rotate(7deg); }
  45% { transform: rotate(-3deg); }
`;
export const ringPulse = keyframes`
  0%   { transform: scale(0.75); opacity: 0.7; }
  100% { transform: scale(1.8);  opacity: 0; }
`;

export const CallScreen = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2.25rem 1rem 1.5rem;
  text-align: center;
  border: 1px solid rgba(${rgb.gold}, 0.22);
  border-radius: 0.875rem;
  background: rgba(${rgb.gold}, 0.04);
`;

export const RingBadge = styled.div<{ $live: boolean }>`
  position: relative;
  width: 84px;
  height: 84px;
  margin-bottom: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: ${(p) => (p.$live ? colors.green : colors.gold)};
  border: 1px solid rgba(${(p) => (p.$live ? rgb.green : rgb.gold)}, 0.45);
  background: rgba(${(p) => (p.$live ? rgb.green : rgb.gold)}, 0.1);

  & > svg {
    ${(p) => (p.$live ? "" : css`animation: ${ringShake} 1.4s ease-in-out infinite;`)}
  }

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: 999px;
    border: 1px solid rgba(${(p) => (p.$live ? rgb.green : rgb.gold)}, 0.5);
    ${(p) => (p.$live ? "opacity: 0;" : css`animation: ${ringPulse} 1.8s ease-out infinite;`)}
  }
  &::after { animation-delay: 0.9s; }
`;

export const CallStage = styled.div`
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--t-textFaint);
`;

export const CallWho = styled.div`
  font-size: 1.3125rem;
  font-weight: 700;
  color: var(--t-text);
  font-family: var(--font-geist-mono), monospace;
  word-break: break-all;
`;

export const CallHint = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const KeypadToggle = styled.button`
  background: transparent;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  color: ${colors.gold};
  border-radius: 0.5rem;
  padding: 0.3rem 0.8rem;
  font-size: 0.6875rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.12); }
`;

export const recBlink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

export const RecStatus = styled.div<{ $on: boolean }>`
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  font-weight: 600;
  color: ${(p) => (p.$on ? colors.pink : "var(--t-textFaint)")};
  ${(p) => (p.$on ? css`text-shadow: 0 0 6px rgba(${rgb.pink}, 0.45);` : "")}
  [data-theme="light"] & { text-shadow: none; }
`;

export const RecBtn = styled.button<{ $on: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.16)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.55)` : `rgba(${rgb.gold}, 0.3)`)};
  color: ${(p) => (p.$on ? colors.pink : colors.gold)};
  border-radius: 0.5rem;
  padding: 0.3rem 0.8rem;
  font-size: 0.6875rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  &:hover { background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.26)` : `rgba(${rgb.gold}, 0.12)`)}; }
  &:disabled { opacity: 0.5; cursor: wait; }
  svg { ${(p) => (p.$on ? css`animation: ${recBlink} 1.2s ease-in-out infinite;` : "opacity: 0.7;")} }
`;

export const Log = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const LogRow = styled.li<{ $tint?: string | null }>`
  display: grid;
  grid-template-columns: 1.25rem 1fr auto auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.8125rem;
  background: ${(p) => (p.$tint ? `${p.$tint}1a` : "rgba(255, 255, 255, 0.02)")};
  border-left: 3px solid ${(p) => (p.$tint ? p.$tint : "transparent")};
  cursor: pointer;
  transition: background 0.12s;
  &:hover {
    background: ${(p) => (p.$tint ? `${p.$tint}2e` : `rgba(${rgb.gold}, 0.14)`)};
    box-shadow: inset 0 0 0 1px ${(p) => (p.$tint ? `${p.$tint}77` : `rgba(${rgb.gold}, 0.25)`)};
  }
  .row-trash { opacity: 0; transition: opacity 0.12s; }
  &:hover .row-trash { opacity: 1; }
`;

export const AnsweredBy = styled.span<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  margin-left: 0.4rem;
  padding: 0.05rem 0.4rem;
  border-radius: 0.3rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: ${(p) => `${p.$color}33`};
  color: ${(p) => p.$color};
  border: 1px solid ${(p) => `${p.$color}77`};
  white-space: nowrap;
`;

export const RowTrash = styled.button`
  background: transparent;
  border: none;
  padding: 0.15rem;
  color: ${colors.pink};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
  &:hover {
    background: rgba(${rgb.pink}, 0.18);
    box-shadow: 0 0 6px rgba(${rgb.pink}, 0.45);
  }
`;

export const CallsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const ClearAllBtn = styled.button`
  background: transparent;
  border: 1px solid rgba(${rgb.pink}, 0.4);
  color: ${colors.pink};
  padding: 0.2rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.35rem;
  cursor: pointer;
  &:hover {
    background: rgba(${rgb.pink}, 0.14);
    box-shadow: 0 0 6px rgba(${rgb.pink}, 0.4);
  }
`;

export const Arrow = styled.span<{ $dir: "inbound" | "outbound" }>`
  font-family: var(--font-geist-mono), monospace;
  font-weight: 800;
  font-size: 0.875rem;
  color: ${(p) => (p.$dir === "inbound" ? colors.green : colors.gold)};
`;

export const Peer = styled.span`
  color: var(--t-textBase);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Meta = styled.span`
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
`;

export const Empty = styled.div`
  text-align: center;
  padding: 1.5rem 0;
  color: var(--t-textGhost);
  font-size: 0.8125rem;
`;
