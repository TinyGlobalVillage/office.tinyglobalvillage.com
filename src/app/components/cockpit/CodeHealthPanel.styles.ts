import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.div`display: flex; flex-direction: column; gap: 0.9rem; max-width: 80rem; margin: 0 auto;`;
export const Card = styled.section`
  padding: 1rem 1.15rem; border-radius: 0.9rem;
  border: 1px solid rgba(${rgb.cyan}, 0.22);
  background: linear-gradient(160deg, rgba(${rgb.cyan}, 0.06), rgba(${rgb.pink}, 0.025));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 8px 24px rgba(0, 0, 0, 0.25);
`;
export const CardTitle = styled.h3`margin: 0 0 0.8rem; text-align: center; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: ${colors.cyan};`;
export const Lights = styled.div`display: flex; flex-wrap: wrap; justify-content: center; gap: 0.6rem;`;
export const Gauges = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; justify-content: space-around;`;
export const TrendGrid = styled.div`display: grid; gap: 0.9rem 1.5rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));`;
export const Feed = styled.ol`list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.6rem;`;
export const Entry = styled.li<{ $bad: boolean }>`
  padding: 0.65rem 0.85rem; border-radius: 0.6rem;
  border-left: 3px solid ${(p) => (p.$bad ? colors.red : `rgba(${rgb.cyan}, 0.45)`)};
  background: ${(p) => (p.$bad ? `rgba(${rgb.red}, 0.06)` : "transparent")};
`;
export const EntryHead = styled.div`display: flex; gap: 0.6rem; align-items: baseline; flex-wrap: wrap; font-size: 0.68rem; color: var(--t-textFaint);`;
export const Bad = styled.span`font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: ${colors.red};`;
export const Lines = styled.ul`margin: 0.3rem 0 0; padding-left: 1rem; font-size: 0.82rem; line-height: 1.55; color: var(--t-text);`;
export const Table = styled.div`display: flex; flex-direction: column; gap: 0.2rem; font-size: 0.76rem;`;
export const TRow = styled.div`display: flex; gap: 0.6rem; align-items: baseline; min-width: 0;`;
export const Num = styled.span<{ $hot?: boolean }>`flex: 0 0 4.2rem; text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; color: ${(p) => (p.$hot ? colors.gold : "var(--t-text)")};`;
export const Path = styled.span`color: var(--t-textMuted); overflow-wrap: anywhere; min-width: 0;`;
export const Faint = styled.span`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Cols = styled.div`display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));`;
