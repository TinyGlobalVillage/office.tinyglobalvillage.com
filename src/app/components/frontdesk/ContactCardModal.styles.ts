// ContactCardModal's styles — moved out of ContactCardModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;

  @media (min-width: 540px) {
    grid-template-columns: 1fr 1fr;
  }
`;

export const FieldLabel = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

export const Input = styled.input`
  padding: 0.55rem 0.75rem;
  font-size: 0.875rem;
  color: var(--t-textBase);
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  outline: none;

  &:focus { border-color: rgba(${rgb.gold}, 0.55); }
`;

export const Textarea = styled.textarea`
  min-height: 4.5rem;
  padding: 0.55rem 0.75rem;
  font-size: 0.8125rem;
  color: var(--t-textBase);
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  outline: none;
  resize: vertical;

  &:focus { border-color: rgba(${rgb.gold}, 0.55); }
`;

export const StaffCheckRow = styled.label<{ $disabled: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  cursor: ${(p) => (p.$disabled ? "default" : "pointer")};

  input { accent-color: ${colors.cyan}; }
`;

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
`;
