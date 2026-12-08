// DidManagerModal's styles — moved out of DidManagerModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Section = styled.div`
  & + & { margin-top: 1.25rem; }
`;

export const SectionHead = styled.h3`
  margin: 0 0 0.5rem;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  color: ${colors.gold};
`;

export const DidList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const DidRow = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem 0.5rem;
  padding: 0.65rem 0.75rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--t-border);
`;

export const DidHead = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
`;

export const DidLabel = styled.input`
  flex: 1;
  padding: 0.35rem 0.5rem;
  font-size: 0.8125rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.35rem;
  color: var(--t-textBase);
  font-weight: 600;
  outline: none;
`;

export const DidNum = styled.div`
  font-family: var(--font-geist-mono), monospace;
  color: ${colors.gold};
  font-size: 0.8125rem;
`;

export const Select = styled.select`
  padding: 0.35rem 0.5rem;
  font-size: 0.75rem;
  background: var(--t-inputBg);
  color: var(--t-textBase);
  border: 1px solid var(--t-border);
  border-radius: 0.35rem;
`;

export const AddGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`;

export const Input = styled.input`
  padding: 0.45rem 0.6rem;
  font-size: 0.8125rem;
  background: var(--t-inputBg);
  color: var(--t-textBase);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
`;

export const CheckboxRow = styled.label`
  grid-column: 1 / -1;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--t-textFaint);
`;

export const FooterRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.85rem 1.5rem;
  border-top: 1px solid var(--t-border);
  background: rgba(${rgb.gold}, 0.03);
`;

export const Btn = styled.button<{ $variant: "primary" | "ghost" | "danger" }>`
  padding: 0.55rem 1rem;
  font-size: 0.8125rem;
  font-weight: 600;
  border-radius: 0.5rem;
  cursor: pointer;
  background: ${(p) =>
    p.$variant === "primary" ? `rgba(${rgb.gold}, 0.2)` :
    p.$variant === "danger" ? `rgba(${rgb.pink}, 0.2)` :
    "transparent"};
  border: 1px solid ${(p) =>
    p.$variant === "primary" ? `rgba(${rgb.gold}, 0.55)` :
    p.$variant === "danger" ? `rgba(${rgb.pink}, 0.55)` :
    "var(--t-border)"};
  color: ${(p) =>
    p.$variant === "primary" ? colors.gold :
    p.$variant === "danger" ? colors.pink :
    "var(--t-textBase)"};
  &:hover { filter: brightness(1.12); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const IconBtn = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.35rem;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-textFaint);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  svg { width: 12px; height: 12px; }
  &:hover { background: rgba(${rgb.pink}, 0.14); color: ${colors.pink}; }
`;

export const Err = styled.div`
  color: ${colors.pink};
  font-size: 0.75rem;
  margin-top: 0.5rem;
`;
