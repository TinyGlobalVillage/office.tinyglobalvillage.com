// DiskBreakdown's styles — moved out of DiskBreakdown.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

// ── styled ───────────────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Rowline = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

export const Muted = styled.div`
  font-size: 0.7rem;
  color: var(--t-textFaint);
  line-height: 1.5;
`;

export const ErrText = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
  font-family: var(--font-geist-mono), monospace;
  word-break: break-all;
`;

export const FsHead = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;

export const FsBar = styled.div`
  height: 0.6rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
`;

export const FsFill = styled.div`
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
`;

export const FsText = styled.div`
  font-size: 0.72rem;
  color: var(--t-textMuted);
  font-variant-numeric: tabular-nums;
`;

export const Row = styled.div<{ $open: boolean }>`
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.35)` : "var(--t-border)")};
  border-radius: 0.5rem;
  padding: 0.45rem 0.6rem;
  background: ${(p) => (p.$open ? "rgba(0, 0, 0, 0.25)" : "transparent")};
`;

export const RowTop = styled.div`
  display: grid;
  grid-template-columns: minmax(8rem, 12rem) 1fr 6.5rem 1.6rem;
  align-items: center;
  gap: 0.6rem;
`;

export const RowLabel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  font-size: 0.75rem;
  color: var(--t-text);
`;

export const RowGroup = styled.span`
  font-size: 0.575rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;

export const Track = styled.div`
  height: 0.45rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
`;

export const Fill = styled.div`
  height: 100%;
  border-radius: 999px;
  opacity: 0.75;
`;

export const RowSize = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.05rem;
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--t-textMuted);
`;

export const Reclaimable = styled.span`
  font-size: 0.6rem;
  color: ${colors.gold};
  white-space: nowrap;
`;

export const Gear = styled.button<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.35rem;
  cursor: pointer;
  background: ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$open ? colors.gold : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.5)` : "transparent")};
  &:hover {
    color: ${colors.gold};
  }
`;

export const Pop = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-top: 0.55rem;
  padding-top: 0.55rem;
  border-top: 1px dashed var(--t-border);
`;

export const PopPath = styled.code`
  font-size: 0.66rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textFaint);
  word-break: break-all;
`;

export const PopText = styled.p<{ $warn?: boolean }>`
  margin: 0;
  font-size: 0.72rem;
  line-height: 1.55;
  color: ${(p) => (p.$warn ? colors.gold : "var(--t-textMuted)")};
`;

export const Knobs = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  flex-wrap: wrap;
`;

export const Knob = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;

export const KnobLabel = styled.span`
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;

export const KnobInput = styled.input`
  width: 6rem;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  padding: 0.28rem 0.45rem;
  border-radius: 0.35rem;
  background: var(--t-inputBg);
  color: var(--t-text);
  border: 1px solid var(--t-border);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.5);
  }
`;

export const Btn = styled.button<{ $active?: boolean; $danger?: boolean }>`
  padding: 0.32rem 0.7rem;
  font-size: 0.7rem;
  font-weight: 650;
  border-radius: 0.4rem;
  cursor: pointer;
  background: ${(p) =>
    p.$danger ? "rgba(255, 80, 80, 0.10)" : p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent"};
  color: ${(p) => (p.$danger ? colors.red : p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid
    ${(p) => (p.$danger ? "rgba(255, 80, 80, 0.45)" : p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    color: ${(p) => (p.$danger ? colors.red : colors.gold)};
    border-color: ${(p) => (p.$danger ? colors.red : `rgba(${rgb.gold}, 0.5)`)};
  }
  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

export const PlanBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  max-height: 12rem;
  overflow-y: auto;
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--t-border);
  border-radius: 0.4rem;
  background: rgba(0, 0, 0, 0.25);
`;

export const PlanRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.66rem;
  font-family: var(--font-geist-mono), monospace;
`;

export const PlanPath = styled.span`
  color: var(--t-textMuted);
  word-break: break-all;
`;

export const PlanMeta = styled.span`
  color: var(--t-textFaint);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
`;
