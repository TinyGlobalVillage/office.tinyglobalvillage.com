// ClaudeChatModal's styles — moved out of ClaudeChatModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── Local styled ──────────────────────────────────────────────── */

export const MsgArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  scrollbar-width: thin;
`;

export const MsgRole = styled.span<{ $user?: boolean }>`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => (p.$user ? colors.cyan : colors.orange)};
`;

export const MsgText = styled.div`
  font-size: 0.875rem;
  color: var(--t-text);
  opacity: 0.85;
  line-height: 1.625;
  white-space: pre-wrap;
`;

export const ThinkDot = styled.span`
  display: inline-block;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: ${colors.orange};
  animation: pulse 1.5s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
`;

export const ThinkRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const InputBar = styled.div`
  flex-shrink: 0;
  padding: 0.75rem 1.25rem;
  border-top: 1px solid var(--t-border);
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
`;

export const ChatInput = styled.textarea`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.875rem;
  color: var(--t-text);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  resize: none;
  border: 1px solid var(--t-borderStrong);

  &::placeholder {
    color: var(--t-textGhost);
  }

  &:focus {
    border-color: rgba(${rgb.orange}, 0.45);
  }
`;

export const SendBtn = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: all 0.15s;
  background: rgba(${rgb.orange}, 0.18);
  border: 1px solid rgba(${rgb.orange}, 0.45);
  color: ${colors.orange};

  &:hover {
    background: rgba(${rgb.orange}, 0.28);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const Hint = styled.div`
  color: var(--t-textFaint);
  font-size: 0.875rem;
  padding-top: 3rem;
  text-align: center;
`;

export const Kbd = styled.kbd`
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  font-size: 0.625rem;
`;
