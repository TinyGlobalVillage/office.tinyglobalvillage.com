// DashboardConfigModal's styles — moved out of DashboardConfigModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
export const LayoutBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 0.75rem 0.85rem;
  margin-bottom: 1rem;
  border: 1px solid rgba(${rgb.cyan}, 0.22);
  border-radius: 0.5rem;
  background: rgba(${rgb.cyan}, 0.05);
`;
export const LayoutHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
`;
export const LayoutNote = styled.div`
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--t-textFaint);
  strong {
    color: var(--t-text);
  }
`;
export const LayoutReset = styled.button`
  align-self: flex-start;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  cursor: pointer;
  background: transparent;
  color: var(--t-textFaint);
  border: 1px solid var(--t-border);
  &:hover:not(:disabled) {
    border-color: ${colors.pink};
    color: ${colors.pink};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;
export const Legend = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.7rem 0.85rem;
  margin-bottom: 1rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
`;
export const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.74rem;
  color: var(--t-textFaint);
  strong {
    color: var(--t-text);
  }
`;
export const Dot = styled.span`
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 999px;
  display: inline-block;
  flex: 0 0 auto;
`;
export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
export const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid rgba(${rgb.gold}, 0.16);
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.04);
`;
export const RowLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
`;
export const FName = styled.div`
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const FMeta = styled.div`
  font-size: 0.68rem;
  color: var(--t-textFaint);
  font-family: var(--font-geist-mono), monospace;
`;
export const Seg = styled.div`
  display: flex;
  gap: 0.25rem;
  flex: 0 0 auto;
`;
export const SegBtn = styled.button<{ $active: boolean; $color: string }>`
  padding: 0.25rem 0.7rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border-radius: 999px;
  cursor: pointer;
  background: ${(p) => (p.$active ? p.$color : "transparent")};
  color: ${(p) => (p.$active ? "#0a0a0a" : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$active ? p.$color : "var(--t-border)")};
  transition: all 0.12s;
  &:hover:not(:disabled) {
    border-color: ${(p) => p.$color};
    color: ${(p) => (p.$active ? "#0a0a0a" : p.$color)};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const Dim = styled.div`
  color: var(--t-textFaint);
  font-size: 0.78rem;
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
  margin-top: 1rem;
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
  margin-bottom: 0.6rem;
`;
