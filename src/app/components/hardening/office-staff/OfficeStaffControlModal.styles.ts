// OfficeStaffControlModal's styles — moved out of OfficeStaffControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styled primitives (pink/cyan rgba borders, consistent w/ surrounding HCMs) ── */

export const PanelBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  font-size: 0.8rem;
  color: var(--t-text);
  line-height: 1.5;
`;

export const Notice = styled.div<{ $tone: "ok" | "err" }>`
  font-size: 0.7rem;
  font-family: var(--font-geist-mono), monospace;
  padding: 0.35rem 0.55rem;
  border-radius: 0.4rem;
  background: ${p => (p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.08)` : `rgba(${rgb.pink}, 0.08)`)};
  border: 1px solid ${p => (p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.4)` : `rgba(${rgb.pink}, 0.45)`)};
  color: ${p => (p.$tone === "ok" ? colors.cyan : colors.pink)};
`;

export const StaffList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const StaffCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.6rem 0.7rem;
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(${rgb.cyan}, 0.2);
`;

export const StaffTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
`;

export const StaffIdent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
`;

export const StaffName = styled.div`
  font-weight: 700;
  font-size: 0.8rem;
  color: var(--t-text);
`;

export const StaffEmail = styled.div`
  font-size: 0.68rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textFaint);
  word-break: break-all;
`;

export const Counts = styled.div`
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

export const CountPill = styled.span<{ $tone: "on" | "off" }>`
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  background: ${p => (p.$tone === "on" ? `rgba(${rgb.cyan}, 0.12)` : "rgba(0,0,0,0.25)")};
  border: 1px solid ${p => (p.$tone === "on" ? `rgba(${rgb.cyan}, 0.4)` : "var(--t-border)")};
  color: ${p => (p.$tone === "on" ? colors.cyan : "var(--t-textFaint)")};
`;

export const ResetBtn = styled.button`
  align-self: flex-start;
  flex-shrink: 0;
  background: rgba(${rgb.pink}, 0.12);
  border: 1px solid rgba(${rgb.pink}, 0.55);
  color: ${colors.pink};
  padding: 0.35rem 0.7rem;
  border-radius: 0.4rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  &:hover { background: rgba(${rgb.pink}, 0.22); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const ConfirmBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.55rem 0.6rem;
  border-radius: 0.45rem;
  background: rgba(${rgb.pink}, 0.06);
  border: 1px solid rgba(${rgb.pink}, 0.35);
`;

export const ConfirmLabel = styled.label`
  font-size: 0.68rem;
  color: ${colors.pink};
  line-height: 1.4;
`;

export const ConfirmInput = styled.input`
  width: 100%;
  border-radius: 0.4rem;
  padding: 0.4rem 0.55rem;
  font-size: 0.72rem;
  font-family: var(--font-geist-mono), monospace;
  outline: none;
  background: rgba(${rgb.pink}, 0.08);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: var(--t-text);
  &::placeholder { color: var(--t-textGhost); }
`;

export const ConfirmBtnRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const CancelBtn = styled.button`
  background: transparent;
  border: 1px solid var(--t-borderStrong);
  color: var(--t-textMuted);
  padding: 0.35rem 0.7rem;
  border-radius: 0.4rem;
  font-size: 0.7rem;
  cursor: pointer;
  &:hover { color: var(--t-text); }
`;

export const DoResetBtn = styled.button`
  background: linear-gradient(to right, ${colors.pink}, #cc0066);
  border: none;
  color: #fff;
  padding: 0.35rem 0.7rem;
  border-radius: 0.4rem;
  font-size: 0.7rem;
  font-weight: 700;
  cursor: pointer;
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const Empty = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  font-style: italic;
  padding: 0.5rem 0;
`;
