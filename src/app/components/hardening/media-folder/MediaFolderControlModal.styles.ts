// MediaFolderControlModal's styles — moved out of MediaFolderControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ---- styles (cloned from BuildGuard + Fail2ban exemplars) ---- */
export const Body = styled.div`display: flex; flex-direction: column; gap: 10px;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;
export const Muted = styled.div`font-size: 11.5px; color: var(--t-textFaint);`;
export const Pill = styled.span<{ $on: boolean }>`
  font-size: 11px; font-weight: 650; padding: 3px 10px; border-radius: 999px;
  ${(p) => (p.$on
    ? `background: rgba(${rgb.green},0.14); color: ${colors.green}; border: 1px solid rgba(${rgb.green},0.35);`
    : `background: rgba(${rgb.orange},0.14); color: ${colors.orange}; border: 1px solid rgba(${rgb.orange},0.35);`)}
`;
export const Toggle = styled.div`display: inline-flex; border: 1px solid var(--t-border); border-radius: 8px; overflow: hidden; width: fit-content;`;
export const TBtn = styled.button<{ $active: boolean }>`
  background: ${(p) => (p.$active ? `rgba(${rgb.gold},0.18)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textFaint)")};
  border: none; padding: 8px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const ListBody = styled.div`display: flex; flex-direction: column; gap: 8px;`;
export const Chips = styled.div`display: flex; flex-wrap: wrap; gap: 6px;`;
export const Chip = styled.span<{ $color: string }>`
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 6px 3px 10px; border-radius: 999px;
  font-family: var(--font-geist-mono), monospace; font-size: 11.5px;
  background: ${(p) => p.$color}14; color: ${(p) => p.$color};
  border: 1px solid ${(p) => p.$color}59;
`;
export const X = styled.button`
  cursor: pointer; border: 0; background: transparent; color: inherit; font-size: 13px; line-height: 1;
  &:hover:not(:disabled) { opacity: 0.6; } &:disabled { opacity: 0.4; cursor: default; }
`;
export const AddRow = styled.div`display: flex; gap: 8px; align-items: center;`;
export const Input = styled.input`
  flex: 1; padding: 6px 9px; font-family: var(--font-geist-mono), monospace; font-size: 12.5px;
  background: var(--t-inputBg); border: 1px solid var(--t-border); border-radius: 7px; color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.gold},0.5); }
`;
export const AddBtn = styled.button<{ $color: string }>`
  padding: 6px 12px; font-size: 11.5px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;
  cursor: pointer; border-radius: 7px;
  background: ${(p) => p.$color}1a; color: ${(p) => p.$color}; border: 1px solid ${(p) => p.$color}73;
  &:hover:not(:disabled) { background: ${(p) => p.$color}2e; } &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
export const ApplyBtn = styled.button`
  padding: 8px 16px; font-size: 12.5px; font-weight: 700; cursor: pointer; border-radius: 8px;
  background: rgba(${rgb.gold},0.16); color: ${colors.gold}; border: 1px solid rgba(${rgb.gold},0.45);
  &:hover:not(:disabled) { background: rgba(${rgb.gold},0.26); } &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
export const ApplyMsg = styled.span<{ $ok: boolean }>`
  font-family: var(--font-geist-mono), monospace; font-size: 11.5px;
  color: ${(p) => (p.$ok ? colors.green : colors.pink)};
`;
export const ProbeOut = styled.div`font-family: var(--font-geist-mono), monospace; font-size: 11.5px; color: var(--t-text);`;
export const Pre = styled.pre`
  margin: 0; padding: 10px; border-radius: 8px; overflow: auto; max-height: 320px;
  background: var(--t-inputBg); border: 1px solid var(--t-border);
  font-family: var(--font-geist-mono), monospace; font-size: 11px; line-height: 1.5; color: var(--t-textFaint);
`;
export const Empty = styled.span`font-size: 11.5px; color: var(--t-textFaint); font-style: italic;`;
export const Hint = styled.div`font-size: 10.5px; color: var(--t-textFaint);`;
export const BadName = styled.div`font-size: 10.5px; color: ${colors.pink};`;
export const ModeNote = styled.div`font-size: 11px; color: var(--t-textFaint); font-style: italic; margin-bottom: 6px;`;
