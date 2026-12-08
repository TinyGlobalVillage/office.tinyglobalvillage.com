// ReleasePanel's styles — moved out of ReleasePanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Wrap = styled.section`margin: 0 0 24px; display: flex; flex-direction: column; gap: 12px;`;
export const Head = styled.div`display: flex; align-items: center; gap: 12px; flex-wrap: wrap;`;
export const Title = styled.h2`margin: 0; font-size: 15px; font-weight: 700; color: #e8e8ef; letter-spacing: 0.02em;`;
export const WatchPill = styled.span<{ $on: boolean }>`
  font-size: 11px; font-weight: 650; padding: 3px 10px; border-radius: 999px;
  ${(p) => (p.$on
    ? `background: rgba(${rgb.green},0.12); color: ${colors.green}; border: 1px solid rgba(${rgb.green},0.35);`
    : `background: rgba(${rgb.gold},0.12); color: ${colors.gold}; border: 1px solid rgba(${rgb.gold},0.3);`)}
`;
export const Grid = styled.div`
  display: grid; gap: 14px;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
`;
export const Tile = styled.div<{ $color: string }>`
  display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border-radius: 12px;
  background: rgba(10,12,18,0.85);
  border: 1px solid color-mix(in srgb, ${(p) => p.$color} 35%, transparent);
  box-shadow: 0 0 18px -10px ${(p) => p.$color};
  min-width: 0;
`;
export const TopRow = styled.div`display: flex; align-items: center; gap: 8px; flex-wrap: wrap;`;
export const Name = styled.span`font-weight: 700; font-size: 14px; color: #e8e8ef;`;
export const State = styled.span<{ $color: string }>`
  margin-left: auto; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  color: ${(p) => p.$color};
`;
export const Phase = styled.div`font-size: 11.5px; color: ${colors.gold};`;
export const Rows = styled.div`display: flex; flex-direction: column; gap: 3px;`;
export const Row = styled.div<{ $hl?: boolean }>`
  display: grid; grid-template-columns: 64px 1fr auto; gap: 8px; align-items: baseline; font-size: 12px;
  ${(p) => (p.$hl ? `color: ${colors.cyan};` : "color: rgba(232,232,239,0.75);")}
`;
export const K = styled.span`font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; opacity: 0.6;`;
export const Sha = styled.span`font-family: ui-monospace, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const Age = styled.span`font-size: 11px; opacity: 0.55; white-space: nowrap;`;
export const Muted = styled.span`font-size: 11.5px; color: rgba(232,232,239,0.5);`;
export const ErrText = styled.div`font-size: 11.5px; color: #ff9a9a; overflow-wrap: anywhere;`;
export const Migs = styled.div<{ $warn: boolean }>`
  display: flex; flex-direction: column; gap: 4px; padding: 8px 10px; border-radius: 8px; font-size: 11.5px;
  background: rgba(${(p) => (p.$warn ? rgb.red : rgb.cyan)},0.07);
  border: 1px solid rgba(${(p) => (p.$warn ? rgb.red : rgb.cyan)},0.3);
`;
export const MigHead = styled.div`font-weight: 650; color: #e8e8ef;`;
export const Mig = styled.div`display: flex; flex-direction: column; gap: 2px; min-width: 0;`;
export const MigName = styled.div`
  display: flex; gap: 8px; align-items: center; font-family: ui-monospace, monospace; font-size: 11px;
  color: rgba(232,232,239,0.8); & > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
export const MigBadge = styled.span<{ $ok: boolean }>`
  font-family: inherit; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
  padding: 1px 6px; border-radius: 999px; white-space: nowrap;
  color: ${(p) => (p.$ok ? colors.green : colors.red)};
  border: 1px solid rgba(${(p) => (p.$ok ? rgb.green : rgb.red)},0.5);
`;
export const MigStmts = styled.ul`
  margin: 0; padding-left: 16px; font-family: ui-monospace, monospace; font-size: 10.5px; color: rgba(255,154,154,0.9);
  li { overflow-wrap: anywhere; }
`;
export const Req = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 8px 10px; border-radius: 8px; font-size: 12px;
  border: 1px solid rgba(${rgb.gold}, 0.45); background: rgba(${rgb.gold}, 0.08);
`;
export const ReqText = styled.div`display: flex; flex-direction: column; gap: 2px; min-width: 0; color: ${colors.gold};`;
export const Actions = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;
export const Btn = styled.button<{ $c: string }>`
  padding: 6px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 650; cursor: pointer;
  background: rgba(${(p) => p.$c},0.14); color: rgb(${(p) => p.$c}); border: 1px solid rgba(${(p) => p.$c},0.4);
  &:disabled { opacity: 0.35; cursor: default; }
`;
export const GearBtn = styled.button`
  margin-left: auto; background: transparent; border: 1px solid rgba(255,255,255,0.12); border-radius: 8px;
  color: rgba(232,232,239,0.65); padding: 5px 9px; cursor: pointer; font-size: 13px;
`;
