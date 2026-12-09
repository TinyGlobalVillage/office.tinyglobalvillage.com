// PayoutsModal's styles — moved out of PayoutsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles (mirror MemberWalletModal + the WalletControlModal queue) ──────── */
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
export const GateBanner = styled.div<{ $live: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid ${(p) => (p.$live ? "rgba(74, 222, 128, 0.4)" : `rgba(${rgb.pink}, 0.35)`)};
  background: ${(p) => (p.$live ? "rgba(74, 222, 128, 0.06)" : `rgba(${rgb.pink}, 0.06)`)};
`;
export const LivePill = styled.span<{ $live: boolean }>`
  flex: 0 0 auto;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  color: ${(p) => (p.$live ? "#4ade80" : colors.pink)};
  border: 1px solid ${(p) => (p.$live ? "#4ade80" : colors.pink)};
  background: ${(p) => (p.$live ? "#4ade8019" : `rgba(${rgb.pink}, 0.1)`)};
`;
export const GateText = styled.span`
  font-size: 0.72rem;
  color: var(--t-textFaint);
  line-height: 1.4;
`;
export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;
export const Spacer = styled.div`
  flex: 1 1 auto;
`;
export const LaneTabs = styled.div`
  display: flex;
  gap: 0.3rem;
`;
export const LaneTab = styled.button<{ $active: boolean }>`
  padding: 0.2rem 0.7rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-radius: 999px;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.15)` : "transparent")};
  color: ${(p) => (p.$active ? colors.cyan : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.55)` : "var(--t-border)")};
`;
export const ToggleBtn = styled.button<{ $on: boolean }>`
  padding: 0.3rem 0.65rem;
  font-size: 0.72rem;
  border-radius: 0.4rem;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.14)` : "rgba(0,0,0,0.3)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  color: ${(p) => (p.$on ? colors.gold : "var(--t-text)")};
  &:hover:not(:disabled) { filter: brightness(1.2); }
  &:disabled { opacity: 0.55; cursor: not-allowed; }
`;
export const Summary = styled.div`
  font-size: 0.78rem;
  color: var(--t-text);
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const Empty = styled.div`
  font-size: 0.78rem;
  color: var(--t-textFaint);
  padding: 1rem 0;
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
export const RowErr = styled.div`
  font-size: 0.68rem;
  color: ${colors.pink};
  margin-top: 0.25rem;
`;
export const TableWrap = styled.div`
  max-height: 26rem;
  overflow: auto;
`;
export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
  th,
  td {
    padding: 0.45rem 0.55rem;
    text-align: left;
    border-bottom: 1px solid rgba(${rgb.gold}, 0.1);
    white-space: nowrap;
    vertical-align: top;
  }
  th {
    color: ${colors.gold};
    font-weight: 600;
    position: sticky;
    top: 0;
    background: #14110a;
  }
  tr:hover td {
    background: rgba(${rgb.gold}, 0.04);
  }
`;
export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${colors.cyan};
`;
export const Pill = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.68rem;
  border: 1px solid ${(p) => p.$color};
  color: ${(p) => p.$color};
  background: ${(p) => p.$color}1a;
`;
export const EnvPill = styled.span<{ $live: boolean }>`
  display: inline-block;
  padding: 0.05rem 0.4rem;
  border-radius: 0.3rem;
  font-size: 0.64rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 1px solid ${(p) => (p.$live ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  color: ${(p) => (p.$live ? colors.gold : "var(--t-textFaint)")};
`;
export const Hold = styled.span`
  color: ${colors.gold};
  font-size: 0.72rem;
  font-weight: 600;
`;
export const Clear = styled.span`
  color: #4ade80;
  font-size: 0.72rem;
`;
export const ActionCell = styled.div`
  display: flex;
  gap: 0.3rem;
  flex-wrap: wrap;
`;
export const ActBtn = styled.button<{ $tone?: "go" | "warn" }>`
  padding: 0.2rem 0.45rem;
  font-size: 0.68rem;
  border-radius: 0.3rem;
  cursor: pointer;
  white-space: nowrap;
  background: ${(p) =>
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.1)` : p.$tone === "go" ? "#4ade8019" : "rgba(0,0,0,0.3)"};
  border: 1px solid ${(p) =>
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.5)` : p.$tone === "go" ? "#4ade80" : "var(--t-border)"};
  color: ${(p) => (p.$tone === "warn" ? colors.pink : p.$tone === "go" ? "#4ade80" : "var(--t-text)")};
  &:hover:not(:disabled) { filter: brightness(1.25); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
