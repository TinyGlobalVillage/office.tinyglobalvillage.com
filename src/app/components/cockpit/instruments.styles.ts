// instruments's styles — moved out of instruments.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { Level } from "./instruments";

export const LEVEL_COLOR: Record<Level, string> = { ok: colors.green, warn: colors.gold, critical: colors.red, off: "var(--t-textGhost)" };
export const LEVEL_RGB: Record<Level, string> = { ok: rgb.green, warn: rgb.gold, critical: rgb.red, off: rgb.cyan };

export const GaugeBox = styled.div`display: flex; flex-direction: column; align-items: center; gap: 0.1rem;`;
export const GaugeLabel = styled.div`font-size: 0.65rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--t-textMuted);`;
export const GaugeSub = styled.div`font-size: 0.65rem; color: var(--t-textFaint); text-align: center;`;

export const Cores = styled.div`display: flex; gap: 3px; align-items: flex-end; height: 5.5rem;`;
export const CoreCol = styled.div`display: flex; flex-direction: column; align-items: center; gap: 2px; flex: 1 1 0; min-width: 0.6rem; height: 100%;`;
export const CoreBar = styled.div`flex: 1; width: 100%; display: flex; align-items: flex-end; border-radius: 3px; background: var(--t-border); overflow: hidden;`;
export const CoreFill = styled.div`width: 100%; transition: height 0.5s ease, background 0.5s ease;`;
export const CoreNum = styled.div`font-size: 0.55rem; color: var(--t-textGhost); font-variant-numeric: tabular-nums;`;

export const TapeMark = styled.div<{ $faint?: boolean }>`position: absolute; left: -3px; right: -3px; height: 2px; background: ${colors.pink}; opacity: ${(p) => (p.$faint ? 0.45 : 1)}; transform: translateY(1px);`;
export const Tape = styled.div`display: flex; flex-direction: column; align-items: center; gap: 3px; width: 4.2rem;`;
export const TapeVal = styled.div`font-size: 0.68rem; font-weight: 700; color: var(--t-text); font-variant-numeric: tabular-nums;`;
export const TapeTrack = styled.div`position: relative; height: 6.5rem; width: 1.1rem; border-radius: 4px; background: var(--t-border); display: flex; align-items: flex-end;`;
export const TapeFill = styled.div`width: 100%; border-radius: 4px; transition: height 0.6s ease;`;
export const TapeName = styled.div`font-size: 0.6rem; color: var(--t-textMuted); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center;`;
export const TapeMeta = styled.div<{ $hot: boolean }>`font-size: 0.55rem; color: ${(p) => (p.$hot ? colors.red : "var(--t-textGhost)")}; font-variant-numeric: tabular-nums;`;

export const Strip = styled.div`display: flex; flex-direction: column; gap: 0.2rem; min-width: 0;`;
export const StripHead = styled.div`display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.62rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--t-textMuted); span:last-child { text-transform: none; letter-spacing: 0; color: var(--t-textFaint); font-variant-numeric: tabular-nums; }`;

/* ── Annunciator ─────────────────────────────────────────────────── */

export const blink = keyframes`50% { opacity: 0.45; }`;

// Gio 2026-12-06: every tile the same size, centred text, a status dot, two readable lines — one even grid.
export const Light = styled.button<{ $level: Level; $flash: boolean }>`
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.3rem; text-align: center;
  width: 12rem; min-height: 4.1rem; padding: 0.55rem 0.7rem; border-radius: 0.7rem; cursor: pointer;
  font-size: 0.64rem; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase;
  color: ${(p) => LEVEL_COLOR[p.$level]};
  background: linear-gradient(160deg, rgba(${(p) => LEVEL_RGB[p.$level]}, ${(p) => (p.$level === "ok" ? 0.08 : 0.16)}), transparent);
  border: 1px solid rgba(${(p) => LEVEL_RGB[p.$level]}, ${(p) => (p.$level === "ok" ? 0.28 : 0.7)});
  box-shadow: ${(p) => (p.$level === "ok" || p.$level === "off" ? "none" : `0 0 14px rgba(${LEVEL_RGB[p.$level]}, 0.35)`)};
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  &:hover { transform: translateY(-1px); border-color: rgba(${(p) => LEVEL_RGB[p.$level]}, 0.85); box-shadow: 0 0 16px rgba(${(p) => LEVEL_RGB[p.$level]}, 0.35); }
  &:focus-visible { outline: 2px solid rgba(${(p) => LEVEL_RGB[p.$level]}, 0.9); outline-offset: 2px; }
  animation: ${(p) => (p.$flash ? blink : "none")} 1.2s step-end infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; transition: none; }
  @media (max-width: 640px) { width: calc(50% - 0.3rem); }
`;
export const LightHead = styled.span`display: inline-flex; align-items: center; gap: 0.4rem;`;
export const LightDot = styled.span<{ $level: Level }>`
  width: 0.45rem; height: 0.45rem; border-radius: 999px; flex: none;
  background: ${(p) => LEVEL_COLOR[p.$level]};
  box-shadow: ${(p) => (p.$level === "off" ? "none" : `0 0 8px rgba(${LEVEL_RGB[p.$level]}, 0.9)`)};
`;
export const LightDetail = styled.span`
  font-size: 0.66rem; font-weight: 500; letter-spacing: 0; text-transform: none; line-height: 1.35; color: var(--t-textMuted);
  max-width: 100%; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
`;
