// Dev Server Pool — the styled parts its panels share (RcsGovControlModal, BuildMemorySection).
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
export const Pill = styled.span<{ $tone: "ok" | "warn" | "critical" }>`
  font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 999px;
  color: ${(p) => (p.$tone === "ok" ? colors.green : p.$tone === "warn" ? colors.gold : colors.red)};
  border: 1px solid currentColor;
`;
export const Bar = styled.div`
  position: relative; height: 0.75rem; border-radius: 999px; overflow: hidden;
  background: var(--t-border);
`;
export const Fill = styled.div<{ $over: boolean }>`
  height: 100%; border-radius: 999px; transition: width 0.4s ease;
  background: ${(p) => (p.$over ? colors.gold : colors.green)};
`;
export const Mark = styled.div<{ $c: "gold" | "orange" }>`
  position: absolute; top: 0; bottom: 0; width: 2px;
  background: ${(p) => (p.$c === "gold" ? colors.gold : colors.red)};
`;
export const Label = styled.label`font-size: 0.75rem; font-weight: 650; color: var(--t-textMuted); min-width: 5.5rem;`;
export const Grid = styled.div`
  display: grid; gap: 0.875rem; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
`;
export const Field = styled.div`display: flex; flex-direction: column; gap: 0.3rem;`;
export const Num = styled.input`
  width: 6.5rem; padding: 0.35rem 0.5rem; border-radius: 0.4rem; font-size: 0.8rem;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border);
  color-scheme: dark;
`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 0.75rem;
  th { text-align: left; font-weight: 650; color: var(--t-textMuted); padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); }
  td { padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); color: var(--t-text); }
  @media (max-width: 520px) { th:nth-child(2), td:nth-child(2) { display: none; } }
`;
export const LogList = styled.ul`
  list-style: none; margin: 0; padding: 0; max-height: 18rem; overflow-y: auto;
  display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.72rem; color: var(--t-text);
  li { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: baseline; border-bottom: 1px solid var(--t-border); padding-bottom: 0.3rem; }
  li > span:nth-of-type(1) { color: var(--t-textFaint); }
`;
export const LogKind = styled.span<{ $k: string }>`
  font-weight: 700; text-transform: uppercase; font-size: 0.65rem; letter-spacing: 0.04em; min-width: 4rem;
  color: ${(p) => (p.$k === "restart" || p.$k === "stop" || p.$k.startsWith("browser-") || p.$k.endsWith("-stop") ? colors.gold : p.$k === "error" ? colors.red : p.$k === "calm" ? colors.green : "var(--t-textMuted)")};
`;
