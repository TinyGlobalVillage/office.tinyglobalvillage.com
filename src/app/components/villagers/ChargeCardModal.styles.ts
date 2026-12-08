// ChargeCardModal's styles — moved out of ChargeCardModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

// ── styles ─────────────────────────────────────────────────────────────────────
export const CardLine = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  letter-spacing: 0.03em;
  color: var(--t-text);
`;
export const Tag = styled.span<{ $ok?: boolean }>`
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  background: ${(p) => (p.$ok ? "rgba(16,185,129,0.2)" : `rgba(${rgb.gold}, 0.2)`)};
  color: ${(p) => (p.$ok ? "#34d399" : colors.gold ?? "#ffce6d")};
`;
export const Who = styled.div`
  margin-top: 0.35rem;
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;
export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: 1rem;
`;
export const Label = styled.label`
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--t-textFaint);
`;
export const AmountWrap = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: var(--t-inputBg);
  overflow: hidden;
`;
export const Prefix = styled.span`
  padding: 0 0.6rem;
  font-size: 0.95rem;
  color: var(--t-textFaint);
`;
export const AmountInput = styled.input`
  flex: 1;
  appearance: none;
  border: none;
  background: transparent;
  padding: 0.55rem 0.6rem 0.55rem 0;
  font-size: 0.95rem;
  color: var(--t-text);
  &:focus {
    outline: none;
  }
`;
export const TextInput = styled.input`
  appearance: none;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: var(--t-inputBg);
  padding: 0.55rem 0.6rem;
  font-size: 0.88rem;
  color: var(--t-text);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.5);
  }
`;
export const Hint = styled.span`
  font-size: 0.68rem;
  color: var(--t-textFaint);
`;
export const ErrBox = styled.div`
  margin-top: 0.85rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.pink}, 0.4);
  background: rgba(${rgb.pink}, 0.1);
  font-size: 0.8rem;
  color: ${colors.pink};
`;
export const Warn = styled.div`
  margin-top: 0.85rem;
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--t-textFaint);
`;
export const DoneBox = styled.div`
  padding: 0.6rem 0.2rem;
  font-size: 0.92rem;
  color: #34d399;
`;
export const Footer = styled.div`
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
  margin-top: 1.25rem;
`;
export const GhostBtn = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.55rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: transparent;
  color: var(--t-text);
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
export const ChargeBtn = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.55rem 1.1rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.5);
  background: rgba(${rgb.gold}, 0.14);
  color: ${colors.gold ?? "#ffce6d"};
  transition: background 0.15s ease;
  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.24);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
