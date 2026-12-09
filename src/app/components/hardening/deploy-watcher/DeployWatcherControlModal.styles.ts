// DeployWatcherControlModal's styles — moved out of DeployWatcherControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Body = styled.div`display: flex; flex-direction: column; gap: 10px;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;
export const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px;`;
export const Field = styled.label`display: flex; flex-direction: column; gap: 4px;`;
export const Label = styled.span`font-size: 11.5px; font-weight: 650; color: rgba(232,232,239,0.75);`;
export const Num = styled.input`
  background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); border-radius: 6px;
  color: #e8e8ef; padding: 6px 8px; font-size: 13px; width: 110px; font-variant-numeric: tabular-nums;
`;
export const Pill = styled.span<{ $on: boolean }>`
  font-size: 11px; font-weight: 650; padding: 3px 10px; border-radius: 999px;
  ${(p) => (p.$on
    ? "background: rgba(80,220,140,0.14); color: #7ff0b0; border: 1px solid rgba(80,220,140,0.35);"
    : "background: rgba(255,200,80,0.12); color: #ffd587; border: 1px solid rgba(255,200,80,0.3);")}
`;
export const Muted = styled.div`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const Mono = styled.span`font-family: ui-monospace, monospace; font-size: 12px; color: #cfe9ff;`;
export const ErrText = styled.span`font-size: 11.5px; color: #ff9a9a;`;
export const Toggle = styled.div`display: inline-flex; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; overflow: hidden; width: fit-content;`;
export const TBtn = styled.button<{ $active: boolean }>`
  background: ${(p) => (p.$active ? "rgba(120,200,255,0.18)" : "transparent")};
  color: ${(p) => (p.$active ? "#cfe9ff" : "rgba(232,232,239,0.6)")};
  border: none; padding: 8px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Save = styled.button`
  background: rgba(120,200,255,0.16); color: #cfe9ff; border: 1px solid rgba(120,200,255,0.35);
  border-radius: 8px; padding: 7px 14px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  &:disabled { opacity: 0.4; cursor: default; }
`;
export const OnAsk = styled.span`display: inline-flex; align-items: center; gap: 8px; margin-left: auto;`;
