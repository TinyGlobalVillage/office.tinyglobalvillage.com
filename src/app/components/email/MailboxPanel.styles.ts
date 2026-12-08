// MailboxPanel's styles — moved out of MailboxPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ------------------------------------------------------------------ */
/*  Styled                                                            */
/* ------------------------------------------------------------------ */

export const Panel = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.2);
  border-right: 1px solid var(--t-border);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.03);
  }
`;

export const ComposeArea = styled.div`
  padding: 0.5rem;
  flex-shrink: 0;
`;

export const ComposeBtn = styled.button`
  width: 100%;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  background: rgba(${rgb.cyan}, 0.15);
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  color: ${colors.cyan};
  cursor: pointer;

  &:hover {
    background: rgba(${rgb.cyan}, 0.25);
  }
`;

export const ListArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 0.25rem 0.5rem;
`;

export const EmptyText = styled.div`
  text-align: center;
  padding: 2rem 0;
  font-size: 0.6875rem;
  color: var(--t-textGhost);
`;

export const MailboxBtn = styled.button<{ $selected: boolean; $indent: number }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.5rem;
  transition: all 0.15s ease;
  text-align: left;
  padding: 5px ${(p) => 8 + p.$indent * 16}px 5px ${(p) => 8 + p.$indent * 12}px;
  background: ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.12)` : "transparent")};
  color: ${(p) => (p.$selected ? colors.cyan : "var(--t-textMuted)")};
  border: none;
  cursor: pointer;

  &:hover {
    background: ${(p) =>
      p.$selected ? `rgba(${rgb.cyan}, 0.12)` : "var(--t-surface)"};
  }
`;

export const MailboxIcon = styled.span`
  font-size: 0.75rem;
  flex-shrink: 0;
  width: 1rem;
  text-align: center;
`;

export const MailboxName = styled.span`
  flex: 1;
  font-size: 0.6875rem;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const UnreadBadge = styled.span`
  font-size: 0.5625rem;
  font-weight: 700;
  padding: 0.125rem 0.375rem;
  border-radius: 9999px;
  flex-shrink: 0;
  background: rgba(${rgb.cyan}, 0.2);
  color: ${colors.cyan};
`;
