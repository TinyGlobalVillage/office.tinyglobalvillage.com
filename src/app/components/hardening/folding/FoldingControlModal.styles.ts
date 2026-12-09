// FoldingControlModal's styles — moved out of FoldingControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Card = styled.div`
  display: flex; flex-direction: column; gap: 0.45rem;
  border: 1px solid var(--t-border); border-radius: 0.5rem; padding: 0.65rem 0.8rem;
`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Warn = styled.div`
  font-size: 0.78rem; color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.4); background: rgba(${rgb.gold}, 0.08);
  border-radius: 0.5rem; padding: 0.5rem 0.75rem;
`;
export const Pill = styled.span<{ $tone: "ok" | "idle" | "critical" }>`
  font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 999px;
  color: ${(p) => (p.$tone === "ok" ? colors.green : p.$tone === "critical" ? colors.red : "var(--t-textMuted)")};
  border: 1px solid currentColor;
`;
export const Bar = styled.div`position: relative; height: 0.6rem; border-radius: 999px; overflow: hidden; background: var(--t-border);`;
export const Fill = styled.div`height: 100%; border-radius: 999px; background: ${colors.green}; transition: width 0.4s ease;`;
export const Label = styled.label`font-size: 0.75rem; font-weight: 650; color: var(--t-textMuted); min-width: 5.5rem;`;
export const Num = styled.input`
  width: 8rem; padding: 0.35rem 0.5rem; border-radius: 0.4rem; font-size: 0.8rem;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border);
  color-scheme: dark;
`;
