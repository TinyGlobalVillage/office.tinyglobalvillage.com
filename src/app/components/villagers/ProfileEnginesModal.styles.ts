// ProfileEnginesModal's styles — moved out of ProfileEnginesModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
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
  margin: 0.75rem 0 1rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
`;
export const LegendItem = styled.div`
  font-size: 0.74rem;
  color: var(--t-textFaint);
  strong {
    color: var(--t-text);
  }
`;
export const SearchRow = styled.div`
  display: flex;
  margin-bottom: 0.6rem;
`;
export const SearchInput = styled.input`
  flex: 1 1 auto;
  padding: 0.45rem 0.7rem;
  font-size: 0.8rem;
  color: var(--t-text);
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  &:focus {
    outline: none;
    border-color: ${colors.cyan};
  }
`;
export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
export const Row = styled.div<{ $on: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid rgba(${(p) => (p.$on ? rgb.cyan : rgb.gold)}, 0.16);
  border-radius: 0.5rem;
  background: rgba(${(p) => (p.$on ? rgb.cyan : rgb.gold)}, 0.04);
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
  }
`;
export const Check = styled.button<{ $on: boolean }>`
  width: 1.5rem;
  height: 1.5rem;
  flex: 0 0 auto;
  border-radius: 0.35rem;
  cursor: pointer;
  font-size: 0.85rem;
  line-height: 1;
  color: #0a0a0a;
  background: ${(p) => (p.$on ? colors.cyan : "transparent")};
  border: 1px solid ${(p) => (p.$on ? colors.cyan : "var(--t-border)")};
  transition: all 0.12s;
  &:hover:not(:disabled) {
    border-color: ${colors.cyan};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const TpgRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.75rem;
`;
export const TpgInfo = styled.div`
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;
export const TpgControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
`;
export const TpgSelect = styled.select`
  padding: 0.25rem 0.5rem;
  font-size: 0.72rem;
  color: var(--t-text);
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
`;
export const TpgBtn = styled.button`
  padding: 0.25rem 0.65rem;
  font-size: 0.85rem;
  border-radius: 0.5rem;
  cursor: pointer;
  color: var(--t-text);
  background: transparent;
  border: 1px solid var(--t-border);
  &:hover:not(:disabled) {
    border-color: ${colors.cyan};
  }
  &:disabled {
    opacity: 0.4;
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
  code {
    font-family: var(--font-geist-mono), monospace;
    font-size: 0.68rem;
  }
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
  margin-bottom: 0.6rem;
`;
