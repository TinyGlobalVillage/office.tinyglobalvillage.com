import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const TaskRow = styled.li<{ $urgent: boolean; $muted: boolean }>`
  display: flex; flex-wrap: wrap; gap: 0.4rem 0.8rem; align-items: center; justify-content: space-between;
  padding: 0.55rem 0.8rem; border-radius: 0.6rem; opacity: ${(p) => (p.$muted ? 0.6 : 1)};
  border-left: 3px solid ${(p) => (p.$urgent ? colors.red : `rgba(${rgb.cyan}, 0.45)`)};
  background: ${(p) => (p.$urgent ? `rgba(${rgb.red}, 0.06)` : "transparent")};
`;
export const TaskMain = styled.div`display: flex; flex-direction: column; gap: 0.15rem; min-width: 14rem; flex: 1 1 18rem;`;
export const TaskTitle = styled.span`font-size: 0.86rem; font-weight: 700; color: var(--t-text);`;
export const TaskSub = styled.span`font-size: 0.72rem; color: var(--t-textMuted); overflow-wrap: anywhere;`;
export const Actions = styled.div`display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center;`;
export const Score = styled.span<{ $level: "ok" | "warn" | "critical" | "off" }>`
  font-variant-numeric: tabular-nums; font-weight: 800; font-size: 0.8rem;
  color: ${(p) => (p.$level === "critical" ? colors.red : p.$level === "warn" ? colors.gold : p.$level === "ok" ? colors.green : "var(--t-textFaint)")};
`;
export const Bar = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; margin-bottom: 0.8rem;`;
export const Select = styled.select`
  font-size: 0.75rem; padding: 0.25rem 0.5rem; border-radius: 0.5rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-borderStrong);
`;
export const Input = styled.input`
  font-size: 0.75rem; padding: 0.25rem 0.5rem; border-radius: 0.5rem; min-width: 12rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-borderStrong);
`;
export const List = styled.ul`list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.45rem;`;
