// PipelineControlModal's styles — moved out of PipelineControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { Tone } from "./PipelineControlModal";

export const TONE: Record<Tone, string> = {
  ok: colors.green,
  info: colors.cyan,
  warn: colors.gold,
  critical: colors.red,
  none: "var(--t-textFaint)",
};
export const TONE_RGB: Record<Tone, string> = { ok: rgb.green, info: rgb.cyan, warn: rgb.gold, critical: rgb.red, none: rgb.cyan };

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
export const Pill = styled.span<{ $tone: Tone }>`
  font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 999px; width: fit-content;
  color: ${(p) => TONE[p.$tone]}; border: 1px solid ${(p) => (p.$tone === "none" ? "var(--t-border)" : TONE[p.$tone])}; background: var(--t-inputBg);
`;
export const Callout = styled.div<{ $tone: Tone }>`
  font-size: 0.75rem; line-height: 1.45; padding: 0.55rem 0.75rem; border-radius: 0.5rem; color: var(--t-text);
  border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.45); background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.08);
  div { margin-top: 0.25rem; color: var(--t-textMuted); }
`;
export const Detail = styled.div<{ $tone: Tone }>`font-size: 0.72rem; color: ${(p) => (p.$tone === "none" ? "var(--t-textFaint)" : TONE[p.$tone])}; padding: 0.1rem 0;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Mono = styled.span`font-family: var(--font-geist-mono), monospace; font-size: 0.72rem; color: var(--t-text);`;
export const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
export const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0.625rem;`;
export const Cell = styled.div`display: flex; flex-direction: column; gap: 0.2rem;`;
export const StatLabel = styled.span`font-size: 0.625rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
export const TBtn = styled.button<{ $active: boolean }>`
  padding: 0.3rem 0.7rem; font-size: 0.72rem; font-weight: 650; border-radius: 0.4rem; cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) { color: ${colors.gold}; border-color: rgba(${rgb.gold}, 0.5); }
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Save = styled(TBtn).attrs({ $active: false })``;
export const Danger = styled.button`
  padding: 0.35rem 0.8rem; font-size: 0.72rem; font-weight: 700; border-radius: 0.4rem; cursor: pointer;
  background: rgba(${rgb.red}, 0.12); color: ${colors.red}; border: 1px solid rgba(${rgb.red}, 0.5);
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Input = styled.input`
  font-size: 0.78rem; font-variant-numeric: tabular-nums; padding: 0.3rem 0.5rem; border-radius: 0.4rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-border);
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.5); }
`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; vertical-align: top; }
`;
