// SandboxClaudeDrawer's styles — moved out of SandboxClaudeDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const ORANGE = colors.orange;
export const ORANGE_RGB = rgb.orange;

// ── Styled ───────────────────────────────────────────────────────

export const OpenBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.75rem 0.75rem 0 0;
  border: 1px solid rgba(${ORANGE_RGB}, 0.25);
  border-bottom: none;
  background: rgba(${ORANGE_RGB}, 0.08);
  color: ${ORANGE};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: rgba(${ORANGE_RGB}, 0.14);
  }

  [data-theme="light"] & {
    background: rgba(${ORANGE_RGB}, 0.05);
    border-color: rgba(${ORANGE_RGB}, 0.2);

    &:hover {
      background: rgba(${ORANGE_RGB}, 0.1);
    }
  }
`;

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 320px;
  border-radius: 0.75rem 0.75rem 0 0;
  overflow: hidden;
  background: rgba(6, 8, 12, 0.98);
  border: 1px solid rgba(${ORANGE_RGB}, 0.3);
  border-bottom: none;
  box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.5),
    0 0 24px rgba(${ORANGE_RGB}, 0.08);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${ORANGE_RGB}, 0.2);
    box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.06);
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(${ORANGE_RGB}, 0.2);

  [data-theme="light"] & {
    border-bottom-color: rgba(${ORANGE_RGB}, 0.12);
  }
`;

export const HeaderTitle = styled.span`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${ORANGE};
`;

export const HeaderTag = styled.span`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
`;

export const ClearBtn = styled.button`
  font-size: 0.625rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  border: none;
  background: none;
  color: var(--t-textFaint);
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--t-textMuted);
  }
`;

export const MsgArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 1rem;
  scrollbar-width: thin;
`;

export const EmptyHint = styled.div`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  text-align: center;
  padding: 1rem 0;
`;

export const MsgWrap = styled.div`
  margin-bottom: 0.75rem;
`;

export const MsgRole = styled.div<{ $isUser?: boolean }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  margin-bottom: 0.25rem;
  color: ${(p) => (p.$isUser ? colors.pink : ORANGE)};
`;

export const MsgBubble = styled.div<{ $isUser?: boolean }>`
  font-size: 0.75rem;
  line-height: 1.6;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  white-space: pre-wrap;
  color: var(--t-text);
  opacity: 0.75;
  background: ${(p) =>
    p.$isUser ? `rgba(${rgb.pink}, 0.04)` : `rgba(${ORANGE_RGB}, 0.04)`};
  border-left: 2px solid
    ${(p) =>
      p.$isUser ? `rgba(${rgb.pink}, 0.3)` : `rgba(${ORANGE_RGB}, 0.3)`};

  [data-theme="light"] & {
    background: ${(p) =>
      p.$isUser ? `rgba(${rgb.pink}, 0.03)` : `rgba(${ORANGE_RGB}, 0.03)`};
  }
`;

export const ThinkRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: ${ORANGE};
`;

export const ThinkDot = styled.span`
  animation: pulse 1.5s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
`;

export const ErrorText = styled.div`
  font-size: 0.75rem;
  color: #f87171;
  margin-top: 0.5rem;
`;

export const InputBar = styled.div`
  flex-shrink: 0;
  padding: 0.5rem 0.75rem;
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
  border-top: 1px solid var(--t-border);
`;

export const ChatInput = styled.textarea`
  flex: 1;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  resize: none;
  background: var(--t-inputBg);
  border: 1px solid rgba(${ORANGE_RGB}, 0.2);

  &::placeholder {
    color: var(--t-textGhost);
  }

  &:focus {
    border-color: rgba(${ORANGE_RGB}, 0.4);
  }
`;

export const SendBtn = styled.button`
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(${ORANGE_RGB}, 0.15);
  border: 1px solid rgba(${ORANGE_RGB}, 0.3);
  color: ${ORANGE};
  cursor: pointer;
  transition: all 0.15s;

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    background: rgba(${ORANGE_RGB}, 0.22);
  }

  [data-theme="light"] & {
    background: rgba(${ORANGE_RGB}, 0.08);
    border-color: rgba(${ORANGE_RGB}, 0.2);
  }
`;
