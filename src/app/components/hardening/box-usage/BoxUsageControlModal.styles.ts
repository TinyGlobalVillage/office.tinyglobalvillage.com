// BoxUsageControlModal's styles — moved out of BoxUsageControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const TONE_COLOR = {
  ok: colors.green,
  warn: colors.gold,
  critical: colors.red,
  none: "var(--t-textGhost)",
} as const;

// ── styled ───────────────────────────────────────────────────────────────

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Rowline = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-wrap: wrap;
`;

export const Spacer = styled.div`
  flex: 1 1 auto;
`;

export const Headline = styled.div`
  display: flex;
  align-items: baseline;
  gap: 1rem;
  flex-wrap: wrap;
`;

export const Big = styled.div`
  font-size: 2.5rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1;
`;

export const HeadlineMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const LiveNow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding-left: 0.9rem;
  border-left: 1px solid var(--t-border);
`;

export const LiveValue = styled.div`
  font-size: 1.15rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
`;

export const Pill = styled.span<{ $tone: "ok" | "warn" | "critical" | "none" }>`
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  width: fit-content;
  color: ${(p) => TONE_COLOR[p.$tone]};
  border: 1px solid ${(p) => (p.$tone === "none" ? "var(--t-border)" : TONE_COLOR[p.$tone])};
  background: rgba(0, 0, 0, 0.2);
`;

export const Muted = styled.div`
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;

export const Findings = styled.div`
  display: flex; flex-direction: column; gap: 8px;
`;
export const Finding = styled.div`
  display: grid; grid-template-columns: minmax(150px, max-content) 1fr; gap: 10px; align-items: start;
  @media (max-width: 640px) { grid-template-columns: 1fr; }
`;
export const AppTable = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; }
  td:first-child { font-family: ui-monospace, monospace; font-size: 11.5px; }
`;
export const ErrText = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
  font-family: var(--font-geist-mono), monospace;
`;

export const Bars = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const BarRow = styled.div`
  display: grid;
  grid-template-columns: 5.5rem 1fr 3.5rem;
  align-items: center;
  gap: 0.625rem;
`;

export const BarLabel = styled.span`
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;

export const BarTrack = styled.div`
  height: 0.5rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
`;

export const BarFill = styled.div`
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
`;

export const BarValue = styled.span`
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--t-textMuted);
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.625rem;
`;

export const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
`;

export const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 4rem;
`;

export const StatLabel = styled.span`
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;

export const StatValue = styled.span`
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  color: var(--t-text);
`;

export const TBtn = styled.button<{ $active: boolean }>`
  padding: 0.35rem 0.75rem;
  font-size: 0.72rem;
  font-weight: 650;
  border-radius: 0.4rem;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    color: ${colors.gold};
    border-color: rgba(${rgb.gold}, 0.5);
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

export const Select = styled.select`
  font-size: 0.72rem;
  padding: 0.3rem 0.5rem;
  border-radius: 0.4rem;
  background: var(--t-inputBg);
  color: var(--t-text);
  border: 1px solid var(--t-border);
`;

export const Input = styled.input`
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  padding: 0.3rem 0.5rem;
  border-radius: 0.4rem;
  background: var(--t-inputBg);
  color: var(--t-text);
  border: 1px solid var(--t-border);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.5);
  }
`;

export const ChartWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  padding: 0.5rem;
  background: rgba(0, 0, 0, 0.2);
`;

export const ChartAxis = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.625rem;
  color: var(--t-textFaint);
`;

export const ChartEmpty = styled.div`
  font-size: 0.75rem;
  font-style: italic;
  color: var(--t-textFaint);
  text-align: center;
  padding: 1.5rem;
  border: 1px dashed var(--t-border);
  border-radius: 0.5rem;
`;

export const RecipientsInput = styled.input`
  flex: 1 1 16rem;
  min-width: 12rem;
  padding: 0.35rem 0.5rem;
  border-radius: 0.4rem;
  font-size: 0.78rem;
  background: var(--t-inputBg, transparent);
  color: var(--t-text);
  border: 1px solid var(--t-border);
`;
