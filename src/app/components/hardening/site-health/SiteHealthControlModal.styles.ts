// Site health — styled parts of its own; the common ones come from the Dev Server Pool panel's parts.
import styled from "styled-components";
import { colors } from "@/app/theme";
import { Num } from "../rcs-gov/parts";

export { Body, Rowline, Spacer, Muted, Warn, Pill, Label, Grid, Field, Num } from "../rcs-gov/parts";

export const Text = styled(Num)`width: 100%; max-width: 18rem;`;
export const ScrollX = styled.div`overflow-x: auto; max-width: 100%;`;
export const DataTable = styled.table`
  width: 100%; min-width: 30rem; border-collapse: collapse; font-size: 0.75rem;
  th { text-align: left; font-weight: 650; color: var(--t-textMuted); padding: 0.3rem 0.5rem; border-bottom: 1px solid var(--t-border); white-space: nowrap; }
  td { padding: 0.3rem 0.5rem; border-bottom: 1px solid var(--t-border); color: var(--t-text); font-variant-numeric: tabular-nums; }
  td:first-child { overflow-wrap: anywhere; }
`;
export const Figure = styled.div<{ $ok: boolean | null }>`
  font-size: 1.05rem; font-weight: 750; line-height: 1.25;
  color: ${(p) => (p.$ok === null ? "var(--t-textMuted)" : p.$ok ? colors.green : colors.red)};
`;
export const Card = styled.div`
  border: 1px solid var(--t-border); border-radius: 0.6rem; padding: 0.7rem 0.8rem;
  display: flex; flex-direction: column; gap: 0.3rem; min-width: 0;
`;
export const CardTitle = styled.div`font-size: 0.78rem; font-weight: 700; color: var(--t-text); overflow-wrap: anywhere;`;
export const Bars = styled.div`
  display: flex; align-items: flex-end; gap: 2px; height: 4.5rem; width: 100%;
  border-bottom: 1px solid var(--t-border);
  /* each bar sits inside the shared tooltip's wrapper span, so the wrapper is the flex item */
  > * { flex: 1 1 0; min-width: 0; height: 100%; display: flex; align-items: flex-end; }
`;
export const BarSlot = styled.div`
  flex: 1 1 0; width: 100%; min-width: 0; height: 100%; position: relative; display: flex; align-items: flex-end;
`;
export const BarAll = styled.div`width: 100%; border-radius: 2px 2px 0 0; background: var(--t-border);`;
export const BarBad = styled.div`
  position: absolute; left: 0; right: 0; bottom: 0; border-radius: 2px 2px 0 0; background: ${colors.red};
`;
export const Axis = styled.div`display: flex; justify-content: space-between; font-size: 0.65rem; color: var(--t-textFaint);`;
export const Bad = styled.span`color: ${colors.red}; font-weight: 700;`;
export const Good = styled.span`color: ${colors.green}; font-weight: 700;`;

// Outage write-ups: the editor's fields (the long-text one is the Workshop DB panel's) and a clickable list row.
export { Area } from "../workshop-db/WorkshopDbControlModal.styles";
export const Wide = styled(Num)`width: 100%; box-sizing: border-box;`;
export const RowButton = styled.button`
  all: unset; cursor: pointer; display: block; width: 100%; font-weight: 650; color: var(--t-text); overflow-wrap: anywhere;
  &:hover, &:focus-visible { text-decoration: underline; }
`;
export const Editor = styled.div`
  border: 1px solid var(--t-border); border-radius: 0.6rem; padding: 0.8rem; display: flex; flex-direction: column; gap: 0.75rem; min-width: 0;
`;
