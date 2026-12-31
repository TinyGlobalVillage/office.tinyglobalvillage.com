// FaxTab's styles (split-rules R3). Gold Front Desk palette, as the other tabs.
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export type FaxTone = "ok" | "info" | "warn" | "bad";
const TONE: Record<FaxTone, string> = { ok: colors.green, info: colors.cyan, warn: colors.gold, bad: colors.pink };
const TONE_RGB: Record<FaxTone, string> = { ok: rgb.green, info: rgb.cyan, warn: rgb.gold, bad: rgb.pink };

export const Wrap = styled.div`
  flex: 1; min-height: 0; overflow-y: auto; scrollbar-gutter: stable both-edges;
  display: flex; flex-direction: column; gap: 0.75rem; padding: 1rem;
`;
export const SectionHead = styled.div`
  font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 700; color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.45);
  [data-theme="light"] & { text-shadow: none; }
`;
export const Card = styled.div`
  display: flex; flex-direction: column; gap: 0.625rem; padding: 0.875rem;
  border: 1px solid rgba(${rgb.gold}, 0.22); border-radius: 0.5rem; background: rgba(${rgb.gold}, 0.04);
`;
export const Line = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;`;
export const Label = styled.label`
  flex: 0 0 4.25rem; color: ${colors.gold}; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase;
`;
export const Input = styled.input<{ $mono?: boolean }>`
  flex: 1; min-width: 9rem; padding: 0.45rem 0.65rem; font-size: 0.875rem; color: var(--t-textBase);
  background: rgba(${rgb.gold}, 0.05); border: 1px solid rgba(${rgb.gold}, 0.35); border-radius: 0.4rem; outline: none;
  font-family: ${(p) => (p.$mono ? "var(--font-geist-mono), monospace" : "inherit")};
  &:focus { border-color: rgba(${rgb.gold}, 0.65); box-shadow: 0 0 0 3px rgba(${rgb.gold}, 0.12); }
  &::placeholder { color: var(--t-textGhost); }
`;
export const Note = styled.textarea`
  flex: 1; min-height: 3.5rem; padding: 0.45rem 0.65rem; font-size: 0.8125rem; font-family: inherit; color: var(--t-textBase);
  background: rgba(${rgb.gold}, 0.05); border: 1px solid rgba(${rgb.gold}, 0.35); border-radius: 0.4rem; outline: none; resize: vertical;
  &:focus { border-color: rgba(${rgb.gold}, 0.65); }
  &::placeholder { color: var(--t-textGhost); }
`;
export const Validity = styled.span<{ $ok: boolean }>`
  font-size: 0.6875rem; font-family: var(--font-geist-mono), monospace; white-space: nowrap;
  color: ${(p) => (p.$ok ? colors.green : "var(--t-textGhost)")};
`;
export const Btn = styled.button<{ $on?: boolean }>`
  display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.4rem 0.75rem; font-size: 0.75rem; font-weight: 600;
  color: ${colors.gold}; background: ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.18)` : "transparent")};
  border: 1px solid rgba(${rgb.gold}, ${(p) => (p.$on ? 0.65 : 0.35)}); border-radius: 0.4rem; cursor: pointer; white-space: nowrap;
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.12); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const Picked = styled.div`
  flex: 1; min-width: 0; display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.65rem; font-size: 0.8125rem;
  color: var(--t-textBase); border: 1px solid rgba(${rgb.green}, 0.4); border-radius: 0.4rem; background: rgba(${rgb.green}, 0.06);
  span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
export const List = styled.div`
  display: flex; flex-direction: column; max-height: 14rem; overflow-y: auto;
  border: 1px solid rgba(${rgb.gold}, 0.22); border-radius: 0.4rem;
`;
export const ListRow = styled.button`
  display: flex; align-items: baseline; justify-content: space-between; gap: 0.75rem; padding: 0.45rem 0.65rem; text-align: left;
  font-size: 0.8125rem; color: var(--t-textBase); background: transparent; border: 0; border-bottom: 1px solid rgba(${rgb.gold}, 0.1); cursor: pointer;
  &:last-child { border-bottom: 0; }
  &:hover { background: rgba(${rgb.gold}, 0.1); }
  span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
export const Faint = styled.span`font-size: 0.6875rem; color: var(--t-textFaint); font-family: var(--font-geist-mono), monospace; white-space: nowrap;`;
export const Muted = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Callout = styled.div<{ $tone: FaxTone }>`
  padding: 0.5rem 0.75rem; border-radius: 0.5rem; font-size: 0.78rem; color: ${(p) => TONE[p.$tone]};
  background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.1); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.35);
`;
export const Pill = styled.span<{ $tone: FaxTone }>`
  display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.04em; white-space: nowrap;
  color: ${(p) => TONE[p.$tone]}; background: rgba(${(p) => TONE_RGB[p.$tone]}, 0.14); border: 1px solid rgba(${(p) => TONE_RGB[p.$tone]}, 0.4);
`;
export const Row = styled.div`
  display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; align-items: start; padding: 0.7rem 0.875rem;
  border: 1px solid rgba(${rgb.gold}, 0.22); border-radius: 0.5rem; background: rgba(${rgb.gold}, 0.04);
`;
export const PeerLine = styled.div`
  font-family: var(--font-geist-mono), monospace; font-size: 0.8125rem; font-weight: 600; color: ${colors.gold};
`;
export const SubLine = styled.div`font-size: 0.6875rem; color: var(--t-textFaint); letter-spacing: 0.02em; overflow-wrap: anywhere;`;
export const Empty = styled.div`text-align: center; padding: 1.5rem 0; color: var(--t-textGhost); font-size: 0.8125rem;`;
export const Hidden = styled.input`display: none;`;

/** How far along a fax in transmission probably is: an estimate from its page count, never a measurement. */
export const Progress = styled.div`
  height: 4px; margin-top: 0.3rem; border-radius: 2px; background: rgba(${rgb.cyan}, 0.15); overflow: hidden;
  & > span { display: block; height: 100%; border-radius: 2px; background: ${colors.cyan}; transition: width 5s linear; }
`;
