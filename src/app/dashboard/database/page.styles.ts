// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Styled Components ─────────────────────────────────────────── */

export const PageMain = styled.main`
  display: flex;
  min-height: 100vh;
  padding: 6rem 1rem 2rem;
  max-width: 87.5rem;
  margin: 0 auto;
  width: 100%;
  gap: 1rem;
`;

export const Sidebar = styled.aside<{ $width: number; $borderLeft?: boolean }>`
  width: ${(p) => p.$width}px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${(p) => (p.$borderLeft ? "0.5rem" : "0.75rem")};
  padding-top: 1rem;
  ${(p) =>
    p.$borderLeft &&
    `border-left: 1px solid var(--t-border); padding-left: 1rem;`}
`;

export const SidebarTitle = styled.h2`
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--t-textGhost);
  padding: 0 0.25rem;
`;

export const DbButton = styled.button<{ $active: boolean; $color: string }>`
  text-align: left;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) =>
    p.$active
      ? `linear-gradient(135deg, ${p.$color}22, ${p.$color}08)`
      : "var(--t-inputBg)"};
  border: 1px solid
    ${(p) => (p.$active ? `${p.$color}55` : "var(--t-border)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `${p.$color}10` : "var(--t-surface)")};
  }
`;

export const DbName = styled.div<{ $color: string }>`
  font-weight: 700;
  font-size: 0.875rem;
  color: ${(p) => p.$color};
`;

export const DbTableCount = styled.div`
  font-size: 0.75rem;
  color: var(--t-textGhost);
  margin-top: 0.125rem;
`;

export const DbSlug = styled.div`
  font-size: 10px;
  color: var(--t-textGhost);
  font-family: monospace;
  margin-top: 0.125rem;
`;

export const TableButton = styled.button<{ $active: boolean; $color: string }>`
  text-align: left;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$active ? `${p.$color}18` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$active ? `${p.$color}44` : "transparent")};
  color: ${(p) => (p.$active ? p.$color : "var(--t-textMuted)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `${p.$color}12` : "var(--t-surface)")};
  }
`;

export const TableBtnName = styled.div`
  font-family: monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const TableBtnMeta = styled.div`
  color: var(--t-textGhost);
  font-size: 10px;
  margin-top: 0.125rem;
`;

export const ContentArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 1rem;
  min-width: 0;
  border-left: 1px solid var(--t-border);
  padding-left: 1rem;
`;

export const ContentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const ContentTitle = styled.h1<{ $color: string }>`
  font-size: 1.125rem;
  font-weight: 700;
  font-family: monospace;
  color: ${(p) => p.$color};
`;

export const RowCount = styled.span`
  font-size: 0.75rem;
  color: var(--t-textGhost);
`;

export const Placeholder = styled.div`
  color: var(--t-textGhost);
  font-size: 0.875rem;
  padding-top: 1rem;
`;

export const ChipRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
`;

export const ColumnChip = styled.span<{ $color: string }>`
  padding: 0.125rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 10px;
  font-family: monospace;
  background: ${(p) => p.$color}12;
  border: 1px solid ${(p) => p.$color}22;
  color: var(--t-textMuted);
`;

export const ChipName = styled.span<{ $color: string }>`
  color: ${(p) => p.$color};
`;

export const ChipType = styled.span`
  color: var(--t-textGhost);
  margin-left: 0.25rem;
`;

export const SkeletonBlock = styled.div<{ $h: number }>`
  border-radius: 0.75rem;
  width: 100%;
  height: ${(p) => p.$h}px;
  background: var(--t-inputBg);
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

/* Data table */

export const DataTableWrap = styled.div<{ $color: string }>`
  overflow: auto;
  border-radius: 0.75rem;
  max-height: 40vh;
  border: 1px solid ${(p) => p.$color}22;
`;

export const StyledTable = styled.table`
  width: 100%;
  font-size: 0.75rem;
  font-family: monospace;
  border-collapse: collapse;
`;

export const TableHead = styled.thead<{ $color: string }>`
  tr {
    background: ${(p) => p.$color}12;
    border-bottom: 1px solid ${(p) => p.$color}22;
  }
`;

export const Th = styled.th<{ $color: string }>`
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  color: ${(p) => p.$color};
`;

export const Tr = styled.tr`
  border-bottom: 1px solid var(--t-border);
  transition: background 0.1s;

  &:hover {
    background: var(--t-inputBg);
  }
`;

export const Td = styled.td`
  padding: 0.375rem 0.75rem;
  color: var(--t-textMuted);
  white-space: nowrap;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const NullCell = styled.span`
  color: var(--t-textGhost);
  font-style: italic;
`;

/* SQL Editor */

export const SqlEditorWrap = styled.div<{ $color: string }>`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.75rem;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid ${(p) => p.$color}22;

  [data-theme="light"] & {
    background: var(--t-inputBg);
  }
`;

export const SqlHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const SqlLabel = styled.span`
  font-size: 0.75rem;
  font-family: monospace;
  color: var(--t-textGhost);
`;

export const SqlRunBtn = styled.button<{ $color: string }>`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  background: linear-gradient(to right, ${(p) => p.$color}cc, ${(p) => p.$color}88);
  color: #0a0a0a;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const SqlShortcut = styled.span`
  font-size: 10px;
  opacity: 0.6;
  margin-left: 0.25rem;
`;

export const SqlTextarea = styled.textarea<{ $color: string }>`
  width: 100%;
  resize: vertical;
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  font-family: monospace;
  outline: none;
  min-height: 80px;
  background: var(--t-inputBg);
  border: 1px solid ${(p) => p.$color}33;
  color: var(--t-text);

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const SqlError = styled.pre`
  font-size: 0.75rem;
  color: ${colors.red};
  font-family: monospace;
  white-space: pre-wrap;
  background: rgba(${rgb.red}, 0.08);
  border-radius: 0.5rem;
  padding: 0.75rem;
`;

/* SQL result table */

export const SqlResultWrap = styled.div<{ $color: string }>`
  overflow: auto;
  border-radius: 0.5rem;
  max-height: 16rem;
  border: 1px solid ${(p) => p.$color}22;
`;

export const SqlResultFooter = styled.div`
  padding: 0.25rem 0.5rem;
  font-size: 10px;
  color: var(--t-textGhost);
  border-top: 1px solid var(--t-border);
`;

export const SqlOk = styled.span`
  font-size: 0.75rem;
  color: #00dc64;
`;
