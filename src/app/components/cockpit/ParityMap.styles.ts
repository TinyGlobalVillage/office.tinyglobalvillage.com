import styled, { css } from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { CellState } from "@/lib/parity";

export const Tally = styled.div`display: flex; flex-wrap: wrap; gap: 0.5rem 1.4rem; justify-content: center; margin-bottom: 0.8rem;`;
export const Stat = styled.div<{ $tone?: "cyan" | "green" | "red" | "gold" | "faint" }>`
  display: flex; flex-direction: column; align-items: center; min-width: 5.5rem;
  b { font-size: 1.5rem; font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums;
    color: ${(p) => (p.$tone === "green" ? colors.green : p.$tone === "red" ? colors.red : p.$tone === "gold" ? colors.gold : p.$tone === "faint" ? "var(--t-textMuted)" : colors.cyan)}; }
  span { font-size: 0.68rem; color: var(--t-textMuted); text-align: center; }
`;
export const Hold = styled.div`
  margin: 0 auto 0.8rem; max-width: 46rem; padding: 0.5rem 0.8rem; border-radius: 0.6rem; font-size: 0.78rem; text-align: center;
  color: var(--t-text); border: 1px solid ${colors.red}; background: rgba(${rgb.red}, 0.08);
`;
export const Search = styled.input`
  font-size: 0.75rem; padding: 0.3rem 0.6rem; border-radius: 999px; min-width: 11rem;
  background: var(--t-inputBg); color: var(--t-text); border: 1px solid var(--t-borderStrong);
`;

/* The grid scrolls sideways inside its own frame on a narrow screen; the screen names stay put on the left. */
export const Scroller = styled.div`overflow-x: auto; max-height: 70vh; overflow-y: auto; border: 1px solid var(--t-border); border-radius: 0.7rem;`;
export const Grid = styled.div<{ $cols: number }>`
  display: grid; grid-template-columns: minmax(9.5rem, 1.6fr) repeat(${(p) => p.$cols}, minmax(3.4rem, 1fr));
  gap: 4px; align-items: center; min-width: ${(p) => 10 + p.$cols * 3.8}rem; padding: 0 6px 6px; font-size: 0.78rem;
`;
const sticky = css`position: sticky; z-index: 2; background: var(--t-overlay); backdrop-filter: blur(8px);`;
export const Corner = styled.div`${sticky} top: 0; left: 0; z-index: 3; align-self: stretch;`;
export const ColHead = styled.div<{ $held?: boolean }>`
  ${sticky} top: 0; padding: 0.5rem 0 0.35rem; text-align: center; line-height: 1.15;
  b { display: block; font-size: 0.74rem; color: ${(p) => (p.$held ? colors.red : "var(--t-text)")}; }
  span { font-size: 0.62rem; color: var(--t-textMuted); }
`;
export const GroupHead = styled.div`
  grid-column: 1 / -1; margin-top: 0.5rem; padding: 0.2rem 0.3rem; font-size: 0.62rem; font-weight: 800; letter-spacing: 0.12em;
  text-transform: uppercase; color: ${colors.cyan}; border-bottom: 1px solid var(--t-border);
`;
export const RowHead = styled.div`
  ${sticky} left: 0; padding: 0.15rem 0.3rem; font-weight: 600; color: var(--t-text); min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  small { font-weight: 400; color: var(--t-textFaint); margin-left: 0.35rem; }
`;
const DOT: Record<CellState, string> = { ok: colors.green, bad: colors.red, warn: colors.gold, stale: "var(--t-textFaint)", none: "transparent", na: "transparent" };
export const Cell = styled.button<{ $state: CellState; $on: boolean }>`
  height: 1.75rem; border-radius: 0.45rem; display: grid; place-items: center; padding: 0; cursor: pointer;
  background: var(--t-inputBg); border: 1px ${(p) => (p.$state === "na" ? "dashed" : "solid")} ${(p) => (p.$on ? colors.cyan : "var(--t-border)")};
  opacity: ${(p) => (p.$state === "na" ? 0.4 : 1)};
  box-shadow: ${(p) => (p.$on ? `0 0 0 2px rgba(${rgb.cyan}, 0.35)` : "none")};
  &:disabled { cursor: default; }
  &:focus-visible { outline: 2px solid ${colors.cyan}; outline-offset: 1px; }
  i { width: 0.72rem; height: 0.72rem; border-radius: 50%; background: ${(p) => DOT[p.$state]};
    ${(p) => p.$state === "none" && css`border: 2px dashed var(--t-textFaint); width: 0.8rem; height: 0.8rem;`}
    ${(p) => (p.$state === "ok" || p.$state === "bad") && css`box-shadow: 0 0 7px ${DOT[p.$state]};`} }
  span { color: var(--t-textFaint); font-size: 0.7rem; }
`;
export const Key = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.4rem 1.1rem; justify-content: center; margin-top: 0.7rem; font-size: 0.7rem; color: var(--t-textMuted);
  span { display: inline-flex; align-items: center; gap: 0.35rem; }
`;
export const KeyDot = styled.i<{ $state: CellState }>`
  width: 0.7rem; height: 0.7rem; border-radius: 50%; display: inline-block; background: ${(p) => DOT[p.$state]};
  ${(p) => p.$state === "none" && css`border: 2px dashed var(--t-textFaint);`}
`;

/* One cell, opened. */
export const Detail = styled.div`margin-top: 0.9rem; padding: 0.9rem; border-radius: 0.7rem; border: 1px solid rgba(${rgb.cyan}, 0.4); background: rgba(${rgb.cyan}, 0.04);`;
export const DetailHead = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; align-items: center; justify-content: space-between; margin-bottom: 0.7rem;
  h4 { margin: 0; font-size: 0.95rem; color: var(--t-text); }
  small { display: block; font-size: 0.7rem; font-weight: 400; color: var(--t-textMuted); overflow-wrap: anywhere; }
`;
export const Checks = styled.div`display: grid; gap: 0.6rem; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));`;
export const Check = styled.div<{ $s: "pass" | "fail" | "none" | "look" }>`
  padding: 0.55rem 0.7rem; border-radius: 0.55rem; background: var(--t-inputBg);
  border-top: 3px solid ${(p) => (p.$s === "pass" ? colors.green : p.$s === "fail" ? colors.red : p.$s === "look" ? DOT.warn : "var(--t-borderStrong)")};
  b { display: block; font-size: 0.78rem; color: var(--t-text); }
  em { font-style: normal; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: ${(p) => (p.$s === "pass" ? colors.green : p.$s === "fail" ? colors.red : p.$s === "look" ? DOT.warn : "var(--t-textFaint)")}; }
  p { margin: 0.25rem 0 0; font-size: 0.72rem; color: var(--t-textMuted); overflow-wrap: anywhere; }
  ul { margin: 0.3rem 0 0; padding-left: 1rem; font-size: 0.72rem; color: var(--t-text); overflow-wrap: anywhere; }
`;
export const Shots = styled.div`display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); margin-top: 0.8rem;`;
export const Shot = styled.figure`
  margin: 0; min-width: 0;
  figcaption { font-size: 0.7rem; color: var(--t-textMuted); margin-bottom: 0.3rem; text-align: center; }
  img { display: block; max-width: 100%; max-height: 32rem; margin: 0 auto; border-radius: 0.5rem; border: 1px solid var(--t-border); background: var(--t-inputBg); }
`;
export const Unmapped = styled.details`
  margin-top: 0.9rem; font-size: 0.76rem; color: var(--t-textMuted);
  summary { cursor: pointer; color: var(--t-text); font-weight: 600; text-align: center; }
  ul { margin: 0.5rem 0 0; padding-left: 1.1rem; columns: 22rem; column-gap: 2rem; }
  li { break-inside: avoid; overflow-wrap: anywhere; margin-bottom: 0.2rem; }
  code { font-size: 0.68rem; color: var(--t-textFaint); }
`;
