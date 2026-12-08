// SessionSettingsModal's styles — moved out of SessionSettingsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

// ── Styled ───────────────────────────────────────────────────────────────────

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const AddmHeader = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.5rem 0.625rem;
  background: ${p => p.$open ? `rgba(${rgb.pink}, 0.05)` : "transparent"};
  border: 1px solid ${p => p.$open ? `rgba(${rgb.pink}, 0.22)` : "var(--t-border)"};
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  color: ${p => p.$open ? colors.pink : "var(--t-textFaint)"};
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  transition: background 0.15s, border-color 0.15s, color 0.15s;

  &:hover {
    background: rgba(${rgb.pink}, 0.08);
    border-color: rgba(${rgb.pink}, 0.35);
    color: ${colors.pink};
  }
`;

export const AddmLabel = styled.span` flex: 1; `;
export const AddmCount = styled.span`
  font-size: 0.5625rem;
  color: rgba(${rgb.pink}, 0.55);
  font-weight: 600;
`;

export const AddmBody = styled.div<{ $open: boolean }>`
  display: ${p => p.$open ? "block" : "none"};
  padding: 0.75rem 0.25rem 0.25rem;
`;

export const FieldRow = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.375rem 0.125rem;
`;

export const FieldLabel = styled.span`
  font-size: 0.8125rem;
  color: var(--t-text);
`;

export const FieldSub = styled.span`
  display: block;
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  margin-top: 0.125rem;
`;

export const TextInput = styled.input`
  min-width: 0;
  padding: 0.375rem 0.5rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font-size: 0.8125rem;
  outline: none;

  &:focus { border-color: rgba(${rgb.pink}, 0.5); }
`;

export const NumberInput = styled(TextInput).attrs({ type: "number" })`
  width: 5rem;
  text-align: right;
`;

export const MemberList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const MemberItem = styled.li`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3125rem 0.4375rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  font-size: 0.8125rem;
`;

export const MemberName = styled.span` flex: 1; `;

export const InlineBtn = styled.button<{ $variant?: "danger" | "neutral" | "primary" }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.25rem 0.5625rem;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.15s;

  ${p => p.$variant === "danger" && `
    background: rgba(${rgb.red}, 0.14);
    border-color: rgba(${rgb.red}, 0.45);
    color: #f87171;
    &:hover { background: rgba(${rgb.red}, 0.26); }
  `}
  ${p => p.$variant === "primary" && `
    background: rgba(${rgb.pink}, 0.14);
    border-color: rgba(${rgb.pink}, 0.45);
    color: ${colors.pink};
    &:hover { background: rgba(${rgb.pink}, 0.26); }
  `}
  ${p => (!p.$variant || p.$variant === "neutral") && `
    background: rgba(255,255,255,0.04);
    border-color: var(--t-border);
    color: var(--t-textMuted);
    &:hover { background: rgba(255,255,255,0.08); }
  `}

  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const Empty = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  margin: 0.25rem 0;
`;

export const Err = styled.p`
  font-size: 0.75rem;
  color: #f87171;
  margin: 0.25rem 0;
`;
