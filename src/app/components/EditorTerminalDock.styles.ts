// EditorTerminalDock's styles — moved out of EditorTerminalDock.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba } from "../theme";
import type { Line } from "./EditorTerminalDock";

export const Dock = styled.div<{ $h: number }>`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: ${(p) => p.$h}px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  background: rgba(4, 5, 8, 0.98);
  border-top: 1px solid rgba(${rgb.gold}, 0.25);
  box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.6);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.08);
  }
`;

// DTog horizontal variant — the 8px rail, 1px hairlines top + bottom,
// accent-tinted closed-rectangle that lights up on hover + drag.
export const ResizeHandle = styled.div<{ $dragging?: boolean }>`
  position: absolute;
  top: -4px;
  left: 0;
  right: 0;
  height: 8px;
  cursor: row-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  color: ${colors.gold};
  background: ${(p) => (p.$dragging ? `rgba(${rgb.gold}, 0.2)` : "transparent")};
  transition: background 0.15s, box-shadow 0.15s;
  box-shadow: ${(p) =>
    p.$dragging
      ? `0 0 14px rgba(${rgb.gold}, 0.5), inset 0 0 8px rgba(${rgb.gold}, 0.25)`
      : "none"};

  &::before,
  &::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: ${(p) =>
      p.$dragging ? `rgba(${rgb.gold}, 0.6)` : "var(--t-border)"};
    transition: background 0.15s;
  }
  &::before { top: 0; }
  &::after  { bottom: 0; }

  &:hover {
    background: rgba(${rgb.gold}, 0.1);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.35),
      inset 0 0 6px rgba(${rgb.gold}, 0.18);
    &::before, &::after { background: rgba(${rgb.gold}, 0.4); }
    > svg { opacity: 1; filter: drop-shadow(0 0 3px rgba(${rgb.gold}, 0.55)); }
  }

  > svg {
    opacity: 0.85;
    pointer-events: none;
    transition: opacity 0.15s, filter 0.15s;
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.12);
  min-height: 38px;
`;

export const Title = styled.span`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);
`;

export const Spacer = styled.div`flex: 1;`;

export const ActionBtn = styled.button`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  background: rgba(${rgb.gold}, 0.14);
  border: 1px solid ${glowRgba("gold", 0.45)};
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.gold}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.5);
  }

  &:active {
    transform: translateY(1px);
  }

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const LogScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem 0.75rem;
  font-family: var(--font-geist-mono), "JetBrains Mono", monospace;
  font-size: 11.5px;
  line-height: 1.55;
  scrollbar-width: thin;
`;

export const LogLine = styled.pre<{ $kind: Line["type"] }>`
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  color: ${(p) =>
    p.$kind === "err"
      ? colors.red
      : p.$kind === "exit"
      ? "#00dc64"
      : p.$kind === "cmd"
      ? colors.gold
      : p.$kind === "info"
      ? colors.gold
      : "var(--t-text)"};
`;

export const InputRow = styled.form`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  flex-shrink: 0;
  border-top: 1px solid rgba(${rgb.gold}, 0.12);
  background: rgba(${rgb.gold}, 0.03);
`;

export const Prompt = styled.span`
  color: ${colors.gold};
  font-family: monospace;
  font-size: 12px;
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);
`;

export const Input = styled.input`
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--t-text);
  font-family: var(--font-geist-mono), "JetBrains Mono", monospace;
  font-size: 12px;
  padding: 0.25rem 0;

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const RestoreTab = styled.button`
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 6px 18px;
  border: 1px solid rgba(${rgb.gold}, 0.45);
  border-bottom: none;
  border-radius: 10px 10px 0 0;
  background: rgba(${rgb.gold}, 0.14);
  color: ${colors.gold};
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 -4px 20px rgba(${rgb.gold}, 0.15);
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);

  &:hover {
    background: rgba(${rgb.gold}, 0.22);
  }

  /* Rotate the canonical ExpandIcon 90° CCW so the arrow points UP —
     the direction the dock will expand into. */
  > svg {
    transform: rotate(-90deg);
  }
`;

export const Blackout = styled.div`
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(2px);
  animation: boIn 0.2s ease-out;

  @keyframes boIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;

export const BlackoutMsg = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.75);
  text-align: center;
`;

export const BlackoutSub = styled.p`
  margin: 0;
  font-size: 0.6875rem;
  color: rgba(${rgb.gold}, 0.7);
  text-align: center;
  max-width: 32ch;
  line-height: 1.4;

  [data-theme="light"] & {
    color: rgba(${rgb.gold}, 0.85);
  }
`;

export const BlackoutCloseBtn = styled.button`
  padding: 0.55rem 1.1rem;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  background: rgba(${rgb.gold}, 0.12);
  border: 1px solid rgba(${rgb.gold}, 0.45);
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.5);
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.gold}, 0.22);
    box-shadow: 0 0 12px rgba(${rgb.gold}, 0.4);
  }
`;
