// RcsMaintenanceControlModal's styles — moved out of RcsMaintenanceControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const TONE: Record<"ok" | "warn" | "critical" | "none", string> = {
  ok: colors.green,
  warn: colors.gold,
  critical: colors.red,
  none: "var(--t-textFaint)",
};

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
export const Headline = styled.div`display: flex; align-items: baseline; gap: 0.75rem;`;
export const Big = styled.div`font-size: 1.9rem; font-weight: 750; font-variant-numeric: tabular-nums; line-height: 1;`;
export const Pill = styled.span<{ $tone: keyof typeof TONE }>`
  font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 999px; width: fit-content;
  color: ${(p) => TONE[p.$tone]}; border: 1px solid ${(p) => (p.$tone === "none" ? "var(--t-border)" : TONE[p.$tone])}; background: var(--t-inputBg);
`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
export const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 0.625rem;`;
export const Cell = styled.div`display: flex; flex-direction: column; gap: 0.2rem;`;
export const Stat = styled.div`display: flex; flex-direction: column; gap: 0.1rem; min-width: 4rem;`;
export const StatLabel = styled.span`font-size: 0.625rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
export const StatValue = styled.span`font-size: 0.78rem; font-variant-numeric: tabular-nums; color: var(--t-text);`;
export const TBtn = styled.button<{ $active: boolean }>`
  padding: 0.35rem 0.75rem; font-size: 0.72rem; font-weight: 650; border-radius: 0.4rem; cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) { color: ${colors.gold}; border-color: rgba(${rgb.gold}, 0.5); }
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Select = styled.select`
  font-size: 0.72rem; padding: 0.3rem 0.5rem; border-radius: 0.4rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-border);
`;
export const Input = styled.input`
  font-size: 0.78rem; font-variant-numeric: tabular-nums; padding: 0.3rem 0.5rem; border-radius: 0.4rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-border);
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.5); }
`;
/** Wraps a table so a narrow screen scrolls it sideways instead of cutting off its last column. */
export const TableScroll = styled.div`overflow-x: auto; max-width: 100%;`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th, td { white-space: nowrap; }
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; }
`;
export const RebootCard = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem; padding: 0.75rem; border-radius: 0.5rem;
  border: 1px solid var(--t-border); background: var(--t-inputBg);
`;
