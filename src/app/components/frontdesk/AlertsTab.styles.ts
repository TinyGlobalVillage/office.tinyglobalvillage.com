// AlertsTab's styles — moved out of AlertsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Wrap = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  padding: 1rem;
`;

export const SectionHead = styled.div`
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.45);
  margin: 0 0 0.5rem;
  [data-theme="light"] & { text-shadow: none; }
`;

export const Divider = styled.div`
  height: 1px;
  margin: 1.5rem 0;
  background: rgba(${rgb.gold}, 0.18);
`;

export const AlertList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const AlertRow = styled.li<{ $unread: boolean }>`
  padding: 0.6rem 0.75rem;
  border-radius: 0.5rem;
  background: ${(p) => (p.$unread ? `rgba(${rgb.gold}, 0.08)` : "rgba(255,255,255,0.02)")};
  border: 1px solid ${(p) => (p.$unread ? `rgba(${rgb.gold}, 0.3)` : "var(--t-border)")};
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem 0.5rem;
`;

export const AlertSubject = styled.div`
  font-weight: 700;
  color: var(--t-textBase);
`;

export const AlertMeta = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
  white-space: nowrap;
`;

export const AlertBody = styled.div`
  grid-column: 1 / -1;
  font-size: 0.8125rem;
  color: var(--t-textGhost);
  white-space: pre-wrap;
`;

export const AlertFooter = styled.div`
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const RowBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: transparent;
  border: 1px solid var(--t-border);
  border-radius: 0.3rem;
  color: var(--t-textFaint);
  font-size: 0.6875rem;
  cursor: pointer;
  &:hover { color: ${colors.pink}; border-color: rgba(${rgb.pink}, 0.45); }
  svg { width: 10px; height: 10px; }
`;


export const SelectBtn = styled.button<{ $danger?: boolean }>`
  background: transparent;
  border: 1px solid ${(p) => (p.$danger ? `rgba(${rgb.pink}, 0.4)` : `rgba(${rgb.gold}, 0.35)`)};
  color: ${(p) => (p.$danger ? colors.pink : colors.gold)};
  padding: 0.2rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.35rem;
  cursor: pointer;
  &:hover:not(:disabled) { background: ${(p) => (p.$danger ? `rgba(${rgb.pink}, 0.14)` : `rgba(${rgb.gold}, 0.12)`)}; }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const Empty = styled.div`
  text-align: center;
  padding: 1rem 0;
  color: var(--t-textGhost);
  font-size: 0.8125rem;
`;

export const SchedRow = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 0.25rem 0.5rem;
  padding: 0.5rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.2);
  background: rgba(${rgb.gold}, 0.05);
  cursor: pointer;
  &:hover { border-color: rgba(${rgb.gold}, 0.4); background: rgba(${rgb.gold}, 0.1); }
`;

export const SchedTitle = styled.div`
  font-weight: 600;
  color: var(--t-textBase);
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

export const SrcTag = styled.span<{ $manual: boolean }>`
  font-size: 0.5625rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 1px 5px;
  border-radius: 0.35rem;
  color: ${(p) => (p.$manual ? colors.gold : colors.pink)};
  border: 1px solid ${(p) => (p.$manual ? `rgba(${rgb.gold}, 0.4)` : `rgba(${rgb.pink}, 0.4)`)};
`;

// 3-column range pillbar for the inline scheduled-alerts peek.
export const RangeBar = styled.div`
  display: inline-flex;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.35rem;
  overflow: hidden;
`;

export const RangeSeg = styled.button<{ $active: boolean }>`
  padding: 0.2rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  cursor: pointer;
  border: none;
  color: ${(p) => (p.$active ? "#0b0b0b" : colors.gold)};
  background: ${(p) => (p.$active ? colors.gold : "transparent")};
  & + & { border-left: 1px solid rgba(${rgb.gold}, 0.25); }
  &:hover:not(:disabled) { background: ${(p) => (p.$active ? colors.gold : `rgba(${rgb.gold}, 0.14)`)}; }
`;
