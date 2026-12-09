// MigrationSnapshotsControlModal's styles — moved out of MigrationSnapshotsControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import { type DiffLine } from "@/lib/migration-snapshots/config";

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
export const Spacer = styled.div`flex: 1 1 auto;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Sub = styled.div`font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--t-textMuted); margin-top: 0.25rem;`;
export const Label = styled.label`font-size: 0.75rem; font-weight: 650; color: var(--t-textMuted); min-width: 5.5rem;`;
export const Warn = styled.div`
  font-size: 0.78rem; color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.4); background: rgba(${rgb.gold}, 0.08);
  border-radius: 0.5rem; padding: 0.5rem 0.75rem;
`;
export const Danger = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.75rem; line-height: 1.45; color: var(--t-text);
  border: 1px solid rgba(${rgb.red}, 0.45); background: rgba(${rgb.red}, 0.07);
  border-radius: 0.5rem; padding: 0.6rem 0.75rem;
`;
export const DangerBtn = styled.button`
  font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.75rem; border-radius: 0.4rem; cursor: pointer;
  color: ${colors.red}; background: transparent; border: 1px solid ${colors.red};
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const Detail = styled.div`
  display: flex; flex-direction: column; gap: 0.6rem;
  border: 1px solid var(--t-border); border-radius: 0.6rem; padding: 0.75rem;
`;
export const inputCss = `
  padding: 0.35rem 0.5rem; border-radius: 0.4rem; font-size: 0.78rem;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border);
`;
export const Select = styled.select`${inputCss} color-scheme: dark;`;
export const Mono = styled.input`${inputCss} font-family: ui-monospace, monospace; min-width: 14rem;`;
export const Num = styled.input`${inputCss} width: 5rem; color-scheme: dark;`;
export const Scroll = styled.div`max-height: 20rem; overflow: auto;`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 0.74rem;
  th { text-align: left; font-weight: 650; color: var(--t-textMuted); padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); white-space: nowrap; }
  td { padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); color: var(--t-text); vertical-align: top; }
  code { font-size: 0.7rem; }
`;
export const PickRow = styled.tr<{ $on: boolean; $dim: boolean }>`
  cursor: ${(p) => (p.$dim ? "default" : "pointer")};
  opacity: ${(p) => (p.$dim ? 0.5 : 1)};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.1)` : "transparent")};
  &:hover { background: ${(p) => (p.$dim ? "transparent" : `rgba(${rgb.cyan}, 0.06)`)}; }
`;
export const Chip = styled.button<{ $on: boolean }>`
  font-size: 0.72rem; font-family: ui-monospace, monospace; padding: 0.2rem 0.55rem; border-radius: 999px; cursor: pointer;
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-text)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? colors.cyan : "var(--t-border)")};
  &:disabled { opacity: 0.6; cursor: wait; }
`;
export const Code = styled.pre`
  margin: 0; padding: 0.6rem; border-radius: 0.4rem; font-size: 0.7rem; line-height: 1.45; overflow: auto; max-height: 18rem;
  background: var(--t-inputBg, transparent); border: 1px solid var(--t-border); color: var(--t-text); white-space: pre-wrap; word-break: break-word;
`;
export const DiffRow = styled.span<{ $k: DiffLine["kind"] }>`
  color: ${(p) => (p.$k === "then" ? colors.red : p.$k === "now" ? colors.green : "var(--t-textMuted)")};
`;
export const Then = styled.span`color: ${colors.red};`;
export const Now = styled.span`color: ${colors.green};`;
export const Cell = styled.span`display: inline-block; max-width: 18rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
