// BenchPanel's styles — moved out of BenchPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Wrap = styled.section`margin: 0 0 24px; display: flex; flex-direction: column; gap: 12px;`;
export const Head = styled.div`display: flex; align-items: center; gap: 12px; flex-wrap: wrap;`;
export const Title = styled.h2`margin: 0; font-size: 15px; font-weight: 700; color: #e8e8ef; letter-spacing: 0.02em;`;
export const Pills = styled.div`display: flex; gap: 6px; flex-wrap: wrap;`;
export const Pill = styled.button<{ $on: boolean }>`
  font-size: 11.5px; font-weight: 650; padding: 4px 11px; border-radius: 999px; cursor: pointer;
  ${(p) => (p.$on
    ? `background: rgba(${rgb.cyan},0.16); color: ${colors.cyan}; border: 1px solid rgba(${rgb.cyan},0.45);`
    : "background: transparent; color: rgba(232,232,239,0.6); border: 1px solid rgba(232,232,239,0.15);")}
`;
export const Expect = styled.div`font-size: 13px; color: rgba(232,232,239,0.85); b { color: #e8e8ef; font-variant-numeric: tabular-nums; }`;
export const Faint = styled.span`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const LiveCard = styled.div`
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 14px; border-radius: 10px; font-size: 12.5px;
  color: #e8e8ef; background: rgba(${rgb.gold},0.08); border: 1px solid rgba(${rgb.gold},0.3); font-variant-numeric: tabular-nums;
`;
export const LiveDot = styled.span`
  width: 8px; height: 8px; border-radius: 50%; background: ${colors.gold}; box-shadow: 0 0 8px ${colors.gold};
  animation: benchPulse 1.2s ease-in-out infinite;
  @keyframes benchPulse { 50% { opacity: 0.35; } }
`;
export const Cols = styled.div`display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));`;
export const Card = styled.div`
  display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 12px; min-width: 0;
  background: rgba(10,12,18,0.85); border: 1px solid rgba(${rgb.cyan},0.18);
`;
export const CardHead = styled.div`display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;
export const CardTitle = styled.h3`margin: 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: rgba(232,232,239,0.8);`;
export const Readout = styled.div`font-size: 11.5px; color: rgba(232,232,239,0.7); min-height: 16px; font-variant-numeric: tabular-nums;`;
export const Fall = styled.div`display: flex; flex-direction: column; gap: 4px;`;
export const FallRow = styled.div`
  display: grid; grid-template-columns: 96px 1fr 76px; gap: 8px; align-items: center; font-size: 11.5px; cursor: default;
  &:hover { background: rgba(232,232,239,0.04); }
`;
export const StepName = styled.span`color: rgba(232,232,239,0.75); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const Track = styled.div`position: relative; height: 10px; border-radius: 4px; background: rgba(232,232,239,0.04);`;
export const Bar = styled.div<{ $live: boolean }>`
  position: absolute; top: 0; bottom: 0; border-radius: 4px; min-width: 3px;
  ${(p) => (p.$live ? "animation: benchPulse 1.2s ease-in-out infinite;" : "")}
`;
export const StepVal = styled.span`text-align: right; color: rgba(232,232,239,0.85); font-variant-numeric: tabular-nums; &.bad { color: #ff9a9a; }`;
export const Warn = styled.div`
  font-size: 12px; padding: 7px 10px; border-radius: 8px; color: #ffcf8a;
  background: rgba(${rgb.orange},0.1); border: 1px solid rgba(${rgb.orange},0.35);
`;
export const Bad = styled.span`font-size: 11.5px; color: #ff9a9a;`;
export const table = `
  width: 100%; border-collapse: collapse; font-size: 12px; font-variant-numeric: tabular-nums;
  th { text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: rgba(232,232,239,0.5); font-weight: 600; padding: 0 8px 6px 0; }
  td { padding: 4px 8px 4px 0; color: rgba(232,232,239,0.85); border-top: 1px solid rgba(232,232,239,0.06); vertical-align: middle; }
  td.bad, td.slow { color: #ff9a9a; }
`;
export const RouteTable = styled.table`${table}`;
export const TrendTable = styled.table`${table} tr.total td { font-weight: 700; color: #e8e8ef; }`;
export const Legend = styled.div`display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; color: rgba(232,232,239,0.5);`;
export const Dot = styled.span<{ $c: string }>`width: 7px; height: 7px; border-radius: 50%; background: ${(p) => p.$c}; margin-left: 6px;`;
export const RunList = styled.div`display: flex; flex-direction: column; overflow-x: auto;`;
export const RunRow = styled.button<{ $on: boolean }>`
  display: grid; grid-template-columns: 70px minmax(150px, 1fr) 110px 80px 80px 70px; gap: 8px; align-items: center;
  padding: 5px 6px; border: 0; border-top: 1px solid rgba(232,232,239,0.06); text-align: left; cursor: pointer;
  font-size: 12px; color: rgba(232,232,239,0.8); font-variant-numeric: tabular-nums;
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan},0.08)` : "transparent")};
  &:hover { background: rgba(${rgb.cyan},0.05); }
  .mono { font-family: ui-monospace, monospace; font-size: 11px; color: rgba(232,232,239,0.6); }
  .num { text-align: right; }
  .bad { color: #ff9a9a; }
`;
// ADDM atom styling: 19px between clusters, 8px inside one; label 88 | control flex | box 56.
export const Atoms = styled.div`display: flex; flex-direction: column; gap: 19px; padding: 4px 0;`;
export const Atom = styled.div`
  display: grid; grid-template-columns: 88px 1fr 56px auto; gap: 8px; align-items: center;
`;
export const AtomLabel = styled.span`font-size: 11px; font-weight: 650; text-transform: uppercase; letter-spacing: 0.04em; color: rgba(232,232,239,0.75);`;
export const NumBox = styled.input`
  width: 56px; padding: 4px 6px; border-radius: 6px; font-size: 12px; font-variant-numeric: tabular-nums;
  background: rgba(232,232,239,0.05); color: #e8e8ef; border: 1px solid rgba(${rgb.cyan},0.3);
`;
export const Unit = styled.span`font-size: 11px; color: rgba(232,232,239,0.5);`;
export const Btn = styled.button<{ $c: string }>`
  padding: 6px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 650; cursor: pointer; align-self: flex-start;
  background: rgba(${(p) => p.$c},0.14); color: rgb(${(p) => p.$c}); border: 1px solid rgba(${(p) => p.$c},0.4);
  &:disabled { opacity: 0.35; cursor: default; }
`;
