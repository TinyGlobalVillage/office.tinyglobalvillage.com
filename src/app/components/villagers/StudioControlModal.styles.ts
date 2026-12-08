// StudioControlModal's styles — moved out of StudioControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Studio-specific styled (the shared ones come from SuiteControlKit) ───────── */

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin: 0.15rem 0 0.4rem;
`;
export const Chip = styled.span<{ $warn?: boolean }>`
  font-size: 0.64rem;
  font-weight: 600;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  color: ${(p) => (p.$warn ? colors.red : "var(--t-textFaint)")};
  background: ${(p) => (p.$warn ? `rgba(${rgb.red}, 0.1)` : "rgba(255,255,255,0.05)")};
  border: 1px solid ${(p) => (p.$warn ? `rgba(${rgb.red}, 0.3)` : `rgba(${rgb.gold}, 0.12)`)};
`;

export const ForfRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.1rem 0 0.35rem;
`;
export const NumInput = styled.input`
  width: 5rem;
  padding: 0.3rem 0.45rem;
  background: var(--t-surface);
  color: var(--t-text);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 6px;
  font-size: 0.85rem;
  font-family: var(--font-geist-mono, monospace);
`;
export const Unit = styled.span`
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;
export const SaveBtn = styled.button`
  padding: 0.3rem 0.75rem;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${colors.gold};
  background: rgba(${rgb.gold}, 0.14);
  border: 1px solid rgba(${rgb.gold}, 0.45);
  cursor: pointer;
  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.24);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
export const ResetBtn = styled.button`
  padding: 0.3rem 0.5rem;
  border-radius: 6px;
  font-size: 0.68rem;
  color: var(--t-textFaint);
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.12);
  cursor: pointer;
  &:hover:not(:disabled) {
    color: var(--t-text);
    border-color: rgba(255, 255, 255, 0.25);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
