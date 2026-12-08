// MessageList's styles — moved out of MessageList.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../../theme";

/* ------------------------------------------------------------------ */
/*  Styled                                                            */
/* ------------------------------------------------------------------ */

export const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
`;

export const StatusBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.375rem 0.75rem;
  flex-shrink: 0;
  font-size: 0.625rem;
  border-bottom: 1px solid var(--t-border);
  color: var(--t-textFaint);
`;

export const PulseText = styled.span`
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

export const ScrollArea = styled.div`
  flex: 1;
  overflow-y: auto;
`;

export const EmptyState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 6rem;
  font-size: 0.6875rem;
  color: var(--t-textGhost);
`;

export const MessageRow = styled.div<{ $selected: boolean }>`
  width: 100%;
  text-align: left;
  transition: all 0.15s ease;
  background: ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.08)` : "transparent")};
  border-bottom: 1px solid var(--t-border);
  border-left: 2px solid ${(p) => (p.$selected ? colors.cyan : "transparent")};
  cursor: pointer;
  outline: none;

  &:focus-visible {
    box-shadow: inset 0 0 0 2px rgba(${rgb.cyan}, 0.5);
  }

  &:hover {
    background: ${(p) =>
      p.$selected ? `rgba(${rgb.cyan}, 0.08)` : "var(--t-surface)"};
  }

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const RowInner = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.625rem 0.75rem;
`;

export const DotWrap = styled.div`
  flex-shrink: 0;
  margin-top: 0.375rem;
`;

export const UnreadDot = styled.div<{ $visible: boolean }>`
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 9999px;
  background: ${(p) => (p.$visible ? colors.cyan : "transparent")};
`;

export const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

export const TopLine = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.25rem;
  margin-bottom: 0.125rem;
`;

export const FromName = styled.span<{ $unread: boolean }>`
  font-size: 0.6875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: ${(p) => (p.$unread ? 700 : 400)};
  color: ${(p) => (p.$unread ? "var(--t-text)" : "var(--t-textMuted)")};
`;

export const DateLabel = styled.span`
  font-size: 0.5625rem;
  flex-shrink: 0;
  margin-left: 0.25rem;
  color: var(--t-textGhost);
`;

export const Subject = styled.div<{ $unread: boolean }>`
  font-size: 0.6875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 0.125rem;
  font-weight: ${(p) => (p.$unread ? 600 : 400)};
  color: ${(p) => (p.$unread ? "var(--t-textMuted)" : "var(--t-textFaint)")};
`;

export const PreviewRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

export const Preview = styled.span`
  font-size: 0.625rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  color: var(--t-textGhost);
`;

export const ActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s ease;

  ${MessageRow}:hover & {
    opacity: 1;
  }
`;

export const MetaIcon = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textFaint);
`;

export const ActionBtn = styled.button`
  padding: 0 0.25rem;
  font-size: 0.5625rem;
  border-radius: 0.25rem;
  transition: all 0.15s ease;
  color: var(--t-textFaint);
  background: transparent;
  border: none;
  cursor: pointer;

  &:hover {
    background: var(--t-surface);
  }
`;

export const LoadMoreBtn = styled.button`
  width: 100%;
  padding: 0.75rem 0;
  font-size: 0.6875rem;
  font-weight: 600;
  transition: all 0.15s ease;
  color: rgba(${rgb.cyan}, 0.6);
  background: transparent;
  border: none;
  cursor: pointer;

  &:hover {
    background: var(--t-surface);
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;
