// Fail2banGlobalView's styles — moved out of Fail2banGlobalView.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.div`
  display: flex; flex-direction: column; gap: 0.625rem;
`;

export const JailCard = styled.div<{ $highlight: boolean }>`
  border: 1px solid ${p => p.$highlight ? `rgba(${rgb.gold}, 0.6)` : "var(--t-border)"};
  background: ${p => p.$highlight ? `rgba(${rgb.gold}, 0.06)` : "rgba(0,0,0,0.15)"};
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
  display: flex; flex-direction: column; gap: 0.4rem;
`;

export const JailName = styled.div<{ $highlight: boolean }>`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${p => p.$highlight ? colors.gold : "var(--t-text)"};
  display: flex; align-items: center; gap: 0.4rem;
`;

export const JailMeta = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  font-family: var(--font-geist-mono), monospace;
`;

export const BannedList = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.25rem;
  margin-top: 0.25rem;
`;

export const BannedChip = styled.span`
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.4rem 0.15rem 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  background: rgba(${rgb.pink}, 0.08);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};
  border-radius: 999px;
`;

export const Unban = styled.button`
  cursor: pointer;
  border: 0; background: transparent;
  color: inherit;
  font-size: 0.6875rem;
  &:hover { opacity: 0.7; }
`;

export const AllowChip = styled.span`
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.4rem 0.15rem 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.35);
  color: ${colors.green};
  border-radius: 999px;
`;

export const RowLabel = styled.div`
  font-size: 0.625rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  margin-top: 0.35rem;
`;

/* The ignore list only survives until fail2ban restarts, and an operator who
   does not know that will trust a chip that is about to disappear. */
export const Note = styled.div`
  font-size: 0.625rem;
  color: var(--t-textFaint);
  font-style: italic;
`;

export const AllowBtn = styled.button`
  padding: 0.3rem 0.6rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: rgba(${rgb.green}, 0.1);
  color: ${colors.green};
  border: 1px solid rgba(${rgb.green}, 0.45);
  &:hover:not(:disabled) { background: rgba(${rgb.green}, 0.2); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const ManualBan = styled.div`
  display: flex; gap: 0.4rem; align-items: center;
  margin-top: 0.4rem;
`;

export const Input = styled.input`
  flex: 1;
  padding: 0.3rem 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
  background: rgba(0,0,0,0.25);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.5); }
`;

export const Btn = styled.button`
  padding: 0.3rem 0.6rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: rgba(${rgb.pink}, 0.1);
  color: ${colors.pink};
  border: 1px solid rgba(${rgb.pink}, 0.45);
  &:hover:not(:disabled) { background: rgba(${rgb.pink}, 0.2); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const Empty = styled.div`
  font-size: 0.6875rem; color: var(--t-textFaint); font-style: italic;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;
