// PrivacyControlModal's styles — moved out of PrivacyControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export type Tone = "ok" | "info" | "warn" | "critical" | "none";
export const TONE: Record<Tone, string> = { ok: colors.green, info: colors.cyan, warn: colors.gold, critical: colors.red, none: "var(--t-textFaint)" };
export const TONE_RGB: Record<Tone, string> = { ok: rgb.green, info: rgb.cyan, warn: rgb.gold, critical: rgb.red, none: rgb.cyan };

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;`;
export const Pill = styled.span<{ $tone: Tone }>`
  display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.04em;
  color: ${(p) => TONE[p.$tone]}; background: rgba(${(p) => TONE_RGB[p.$tone]}, ${(p) => (p.$tone === "none" ? 0.06 : 0.14)}); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, ${(p) => (p.$tone === "none" ? 0.15 : 0.4)});
`;
export const Callout = styled.div<{ $tone: Tone }>`
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.78rem; color: ${(p) => TONE[p.$tone]};
  background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.1); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.35);
`;
export const Detail = styled.div<{ $tone: Tone }>`font-size: 0.72rem; color: ${(p) => TONE[p.$tone]}; padding: 0.1rem 0;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Mono = styled.span`font-family: var(--font-geist-mono), monospace; font-size: 0.72rem; color: var(--t-text); display: inline-block;`;
export const ErrText = styled.div`font-size: 0.6875rem; color: ${colors.red}; font-family: var(--font-geist-mono), monospace;`;
export const Grid = styled.div`display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 0.625rem;`;
export const Cell = styled.div`display: flex; flex-direction: column; gap: 0.3rem;`;
export const StatLabel = styled.span`font-size: 0.625rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
export const TBtn = styled.button<{ $active: boolean }>`
  padding: 0.3rem 0.7rem; font-size: 0.72rem; font-weight: 650; border-radius: 0.4rem; cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) { color: ${colors.gold}; border-color: rgba(${rgb.gold}, 0.5); }
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Danger = styled.button`
  padding: 0.3rem 0.7rem; font-size: 0.72rem; font-weight: 700; border-radius: 0.4rem; cursor: pointer;
  background: rgba(${rgb.red}, 0.12); color: ${colors.red}; border: 1px solid rgba(${rgb.red}, 0.5);
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 12px;
  th { text-align: left; font-weight: 600; color: var(--t-textGhost); padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.18); }
  td { padding: 4px 8px 4px 0; border-bottom: 1px solid rgba(${rgb.cyan},0.08); font-variant-numeric: tabular-nums; vertical-align: top; }
`;
