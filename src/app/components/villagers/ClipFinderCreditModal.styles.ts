// ClipFinderCreditModal's styles — moved out of ClipFinderCreditModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles (Villagers modal idiom) ─────────────────────────────────────── */
export const Sub = styled.div`font-size: 0.75rem; color: var(--t-textFaint); letter-spacing: 0.04em; margin-top: 0.125rem;`;
export const Stack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
export const Card = styled.div`display: flex; flex-direction: column; gap: 0.6rem; padding: 0.85rem 1rem; border: 1px solid rgba(${rgb.cyan}, 0.18); border-radius: 0.625rem; background: rgba(${rgb.cyan}, 0.04); min-width: 0;`;
export const CardHead = styled.div`font-size: 0.85rem; font-weight: 700; color: var(--t-text);`;
export const Note = styled.div`font-size: 0.72rem; line-height: 1.5; color: var(--t-textFaint);`;
export const Line = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;`;
export const Field = styled.label`display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.8rem; color: var(--t-text);`;
export const Input = styled.input<{ $narrow?: boolean }>`
  width: ${(p) => (p.$narrow ? "4.5rem" : "12rem")}; max-width: 100%; padding: 0.35rem 0.55rem; font-size: 0.8rem; border-radius: 0.4rem;
  border: 1px solid var(--t-border); background: transparent; color: var(--t-text);
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;
export const Pills = styled.div`display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center;`;
export const Pill = styled.button<{ $on?: boolean }>`
  padding: 0.3rem 0.75rem; font-size: 0.74rem; font-weight: 600; border-radius: 999px; cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "var(--t-border)")};
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-text)")};
  &:hover:not(:disabled) { border-color: rgba(${rgb.cyan}, 0.45); }
  &:disabled { opacity: 0.6; }
`;
export const Btn = styled.button`
  padding: 0.32rem 0.85rem; font-size: 0.75rem; font-weight: 700; border-radius: 0.4rem; cursor: pointer;
  border: 1px solid rgba(${rgb.cyan}, 0.6); background: rgba(${rgb.cyan}, 0.12); color: ${colors.cyan};
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const DangerBtn = styled(Btn)`border-color: rgba(${rgb.pink}, 0.6); background: rgba(${rgb.pink}, 0.08); color: ${colors.pink};`;
export const Table = styled.table`
  width: 100%; border-collapse: collapse; font-size: 0.78rem; color: var(--t-text);
  th { text-align: left; font-weight: 600; color: var(--t-textFaint); padding: 0.3rem 0.4rem; border-bottom: 1px solid var(--t-border); }
  td { padding: 0.35rem 0.4rem; border-bottom: 1px solid rgba(${rgb.cyan}, 0.08); vertical-align: middle; }
  @media (max-width: 640px) { display: block; overflow-x: auto; }
`;
export const ErrText = styled.div`font-size: 0.75rem; color: ${colors.pink};`;
