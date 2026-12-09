// FailoverControlModal's styles — moved out of FailoverControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Body = styled.div`display: flex; flex-direction: column; gap: 0.75rem;`;
export const Rowline = styled.div`display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;`;
export const Spacer = styled.div`flex: 1 1 auto;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Warn = styled.div`
  font-size: 0.78rem; color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.4); background: rgba(${rgb.gold}, 0.08);
  border-radius: 0.5rem; padding: 0.5rem 0.75rem;
`;
export const Crit = styled(Warn)`color: ${colors.red}; border-color: currentColor; background: transparent;`;
export const Pill = styled.span<{ $tone: "ok" | "warn" | "critical" }>`
  font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 999px;
  color: ${(p) => (p.$tone === "ok" ? colors.green : p.$tone === "warn" ? colors.gold : colors.red)};
  border: 1px solid currentColor;
`;
export const Problems = styled.ul`margin: 0; padding-left: 1.1rem; font-size: 0.75rem; color: ${colors.gold}; display: flex; flex-direction: column; gap: 0.2rem;`;
export const Label = styled.label`font-size: 0.75rem; font-weight: 650; color: var(--t-textMuted); min-width: 5.5rem;`;
export const Grid = styled.div`display: grid; gap: 0.875rem; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));`;
export const Field = styled.div`display: flex; flex-direction: column; gap: 0.3rem;`;
export const Num = styled.input`
  width: 6.5rem; padding: 0.35rem 0.5rem; border-radius: 0.4rem; font-size: 0.8rem;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border);
  color-scheme: dark;
`;
export const Text = styled(Num)`width: 100%; max-width: 18rem;`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 0.75rem;
  th { text-align: left; font-weight: 650; color: var(--t-textMuted); padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); }
  td { padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); color: var(--t-text); }
  @media (max-width: 520px) { th:nth-child(2), td:nth-child(2) { display: none; } }
`;
export const Results = styled.ul`
  list-style: none; margin: 0; padding: 0; max-height: 16rem; overflow-y: auto;
  display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.72rem; font-family: var(--font-mono, monospace);
`;
