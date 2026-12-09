// MoneyStoresModal's styles — moved out of MoneyStoresModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;
export const Label = styled.div`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
  margin-bottom: 0.3rem;
`;
export const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.65rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  color: var(--t-text);
  font-size: 0.85rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.green}, 0.6);
  }
`;
export const Results = styled.div`
  margin-top: 0.4rem;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
  max-height: 14rem;
  overflow-y: auto;
`;
export const ResultRow = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  align-items: flex-start;
  text-align: left;
  padding: 0.5rem 0.65rem;
  background: rgba(0, 0, 0, 0.2);
  border: none;
  border-bottom: 1px solid var(--t-border);
  cursor: pointer;
  color: var(--t-text);
  font-size: 0.82rem;
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: rgba(${rgb.green}, 0.1);
  }
`;
export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(${rgb.green}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.green}, 0.04);
`;
export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.85rem;
`;
export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${colors.cyan};
  font-size: 0.72rem;
  word-break: break-all;
`;
export const Axis = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-top: 0.6rem;
  border-top: 1px solid var(--t-border);
`;
export const AxisTitle = styled.div`
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const AxisHint = styled.div`
  font-size: 0.72rem;
  line-height: 1.4;
  color: var(--t-textFaint);
`;
export const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.15rem;
`;
export const OptBtn = styled.button<{ $on: boolean }>`
  padding: 0.4rem 0.85rem;
  font-size: 0.78rem;
  border-radius: 0.4rem;
  cursor: pointer;
  color: ${(p) => (p.$on ? colors.green : "var(--t-text)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.green}, 0.16)` : "rgba(0,0,0,0.25)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.green}, 0.6)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    border-color: rgba(${rgb.green}, 0.5);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
export const OkText = styled.div`
  font-size: 0.75rem;
  color: ${colors.green};
`;
