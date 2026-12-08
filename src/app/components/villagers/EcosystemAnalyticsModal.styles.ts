// EcosystemAnalyticsModal's styles — moved out of EcosystemAnalyticsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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
export const StatRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  @media (max-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;
export const PopRow = styled(StatRow)`
  grid-template-columns: repeat(2, 1fr);
  max-width: 24rem;
`;
export const Stat = styled.div<{ $accent?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem 0.8rem;
  border-radius: 0.5rem;
  border: 1px solid ${(p) => (p.$accent ? `rgba(${rgb.gold}, 0.45)` : "var(--t-border)")};
  background: ${(p) => (p.$accent ? `rgba(${rgb.gold}, 0.08)` : "rgba(0,0,0,0.2)")};
`;
export const SLabel = styled.div`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const SVal = styled.div`
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--t-text);
  line-height: 1.1;
`;
export const BucketsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;
export const BCard = styled.div<{ $accent?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.55rem 0.65rem;
  border-radius: 0.45rem;
  border: 1px solid ${(p) => (p.$accent ? "rgba(245, 158, 11, 0.5)" : "var(--t-border)")};
  background: ${(p) => (p.$accent ? "rgba(245, 158, 11, 0.08)" : "rgba(0,0,0,0.2)")};
`;
export const BLabel = styled.div`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const BVal = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const Table = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
`;
export const THead = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 0.5rem;
  padding: 0.4rem 0.65rem;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--t-textFaint);
  background: rgba(0, 0, 0, 0.25);
`;
export const TRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  font-size: 0.8rem;
  color: var(--t-text);
  border-top: 1px solid rgba(${rgb.gold}, 0.08);
`;
export const RightCol = styled.span`
  text-align: right;
  font-variant-numeric: tabular-nums;
`;
export const MoneyRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
