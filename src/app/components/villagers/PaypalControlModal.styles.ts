// PaypalControlModal's styles — moved out of PaypalControlModal.tsx verbatim, in their original order (t359, split-rules R3).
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
export const GlobalRow = styled.div<{ $on: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 0.5rem;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.5)` : "var(--t-border)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.pink}, 0.08)` : "rgba(0,0,0,0.2)")};
`;
export const RowTitle = styled.div`
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const KillBtn = styled.button<{ $on: boolean }>`
  flex: none;
  padding: 0.4rem 0.9rem;
  font-size: 0.78rem;
  border-radius: 0.4rem;
  cursor: pointer;
  color: ${(p) => (p.$on ? colors.cyan : colors.pink)};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.14)` : `rgba(${rgb.pink}, 0.14)`)};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.55)` : `rgba(${rgb.pink}, 0.55)`)};
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;
export const CardHead = styled.div`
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
`;
export const ToggleBtn = styled.button<{ $on: boolean }>`
  flex: none;
  padding: 0.35rem 0.8rem;
  font-size: 0.75rem;
  border-radius: 999px;
  cursor: pointer;
  color: ${(p) => (p.$on ? "#4ade80" : "var(--t-textFaint)")};
  background: ${(p) => (p.$on ? "rgba(74, 222, 128, 0.12)" : "rgba(0,0,0,0.25)")};
  border: 1px solid ${(p) => (p.$on ? "rgba(74, 222, 128, 0.5)" : "var(--t-border)")};
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const Fields = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;
export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;
export const FLabel = styled.div`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const FInput = styled.input`
  width: 100%;
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.8rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
  &:disabled {
    opacity: 0.5;
  }
`;
export const SaveBtn = styled.button`
  align-self: flex-start;
  padding: 0.45rem 1rem;
  font-size: 0.8rem;
  border-radius: 0.4rem;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  color: ${colors.cyan};
  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.24);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const AddRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
  color: #4ade80;
`;
