// ContactsTab's styles — moved out of ContactsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Wrap = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.12);
  background: rgba(${rgb.gold}, 0.03);
`;

export const Search = styled.input`
  flex: 1;
  min-width: 10rem;
  padding: 0.45rem 0.6rem;
  font-size: 0.8125rem;
  background: rgba(0, 0, 0, 0.3);
  color: var(--t-textBase);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  border-radius: 0.5rem;
  outline: none;
  &:focus { border-color: rgba(${rgb.gold}, 0.6); }
  [data-theme="light"] & { background: rgba(255, 255, 255, 0.7); }
`;

export const ScopeChip = styled.button<{ $active: boolean }>`
  padding: 0.35rem 0.7rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.375rem;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.22)` : "transparent")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textFaint)")};
`;

export const AddBtn = styled.button`
  padding: 0.45rem 0.7rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  border-radius: 0.5rem;
  border: 1px dashed rgba(${rgb.gold}, 0.55);
  background: rgba(${rgb.gold}, 0.08);
  color: ${colors.gold};
  cursor: pointer;
  text-transform: uppercase;
  &:hover { background: rgba(${rgb.gold}, 0.2); }
`;

export const List = styled.ul`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const Row = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 0.25rem 0.75rem;
  padding: 0.6rem 0.75rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.02);
  cursor: pointer;
  transition: background 0.12s;

  &:hover {
    background: rgba(${rgb.gold}, 0.08);
  }
  &:hover .row-actions { opacity: 1; }
`;

export const RowName = styled.div`
  font-weight: 600;
  color: var(--t-textBase);
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

export const RowSub = styled.div`
  grid-column: 1 / -1;
  font-size: 0.75rem;
  color: var(--t-textGhost);
  display: flex;
  gap: 0.75rem;
`;

/** Employee contacts wear a "Staff" badge; clients are unbadged. */
export const StaffBadge = styled.span`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 1px 6px;
  border-radius: 0.25rem;
  background: rgba(${rgb.cyan}, 0.15);
  color: ${colors.cyan};
  text-transform: uppercase;
`;

export const RowActions = styled.div.attrs({ className: "row-actions" })`
  display: flex;
  gap: 0.3rem;
  opacity: 0;
  transition: opacity 0.12s;

  @media (max-width: 768px) {
    opacity: 1;
  }
`;

export const IconBtn = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.35rem;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-textFaint);
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.14); color: ${colors.gold}; }
  svg { width: 12px; height: 12px; }
`;

export const DangerIconBtn = styled(IconBtn)`
  &:hover { background: rgba(${rgb.pink}, 0.14); color: ${colors.pink}; }
`;

export const Empty = styled.div`
  text-align: center;
  padding: 2rem 0;
  color: var(--t-textGhost);
  font-size: 0.8125rem;
`;
