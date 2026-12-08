// SuiteControlKit's styles — moved out of SuiteControlKit.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../../theme";

/* ── Shared styled-components ──────────────────────────────────────────────────── */

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;
export const Dim = styled.div`
  font-size: 0.8rem;
  color: var(--t-textFaint);
`;
export const Err = styled.div`
  font-size: 0.8rem;
  color: ${colors.red};
`;
export const Card = styled.div`
  border: 1px solid rgba(${rgb.gold}, 0.22);
  border-radius: 0.6rem;
  padding: 0.75rem 0.85rem;
  background: rgba(${rgb.gold}, 0.03);
`;
export const CardHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;
export const TenantName = styled.span`
  font-weight: 700;
  color: ${colors.gold};
  letter-spacing: 0.02em;
`;
export const Pill = styled.span<{ $on: boolean }>`
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.green}, 0.5)` : `rgba(${rgb.red}, 0.5)`)};
  color: ${(p) => (p.$on ? colors.green : colors.red)};
  background: ${(p) => (p.$on ? `rgba(${rgb.green}, 0.08)` : `rgba(${rgb.red}, 0.08)`)};
`;
export const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
  gap: 0.4rem 0.75rem;
  margin-bottom: 0.5rem;
`;
export const Stat = styled.div`
  display: flex;
  flex-direction: column;
`;
export const StatN = styled.span`
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--t-text);
`;
export const StatL = styled.span`
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--t-textFaint);
`;
export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.74rem;
  th,
  td {
    text-align: left;
    padding: 0.28rem 0.4rem;
    border-bottom: 1px solid rgba(${rgb.gold}, 0.1);
  }
  th {
    color: var(--t-textFaint);
    font-weight: 600;
    text-transform: uppercase;
    font-size: 0.6rem;
    letter-spacing: 0.05em;
  }
  td.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
`;
export const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.4rem 0;
`;
export const RowMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
`;
export const RowLabel = styled.span`
  font-weight: 600;
  color: var(--t-text);
  font-size: 0.85rem;
`;
export const RowHelp = styled.span`
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;
export const Switch = styled.button<{ $on: boolean; $danger?: boolean }>`
  position: relative;
  width: 44px;
  height: 24px;
  flex: 0 0 auto;
  border-radius: 999px;
  border: 1px solid
    ${(p) => (p.$on ? `rgba(${p.$danger ? rgb.red : rgb.green}, 0.6)` : `rgba(${rgb.gold}, 0.3)`)};
  background: ${(p) =>
    p.$on ? `rgba(${p.$danger ? rgb.red : rgb.green}, 0.25)` : "rgba(255,255,255,0.06)"};
  cursor: pointer;
  transition: all 0.15s;
  &::after {
    content: "";
    position: absolute;
    top: 2px;
    left: ${(p) => (p.$on ? "22px" : "2px")};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: ${(p) => (p.$on ? (p.$danger ? colors.red : colors.green) : colors.gold)};
    transition: left 0.15s;
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
export const Banner = styled.div<{ $danger: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.5rem;
  margin-bottom: 0.6rem;
  border: 1px solid ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.55)` : `rgba(${rgb.green}, 0.4)`)};
  background: ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.1)` : `rgba(${rgb.green}, 0.06)`)};
  color: ${(p) => (p.$danger ? colors.red : colors.green)};
  font-weight: 700;
  font-size: 0.82rem;
`;
