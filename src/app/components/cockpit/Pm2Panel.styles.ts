// Pm2Panel's styles — moved out of Pm2Panel.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "@/app/theme";
import { type Pm2Health } from "@/lib/cockpit/pm2-health";

export const DOT: Record<Pm2Health, string> = { failed: colors.red, running: colors.gold, ok: colors.green, idle: colors.green };
export const DOT_RGB: Record<Pm2Health, string> = { failed: rgb.red, running: rgb.gold, ok: rgb.green, idle: rgb.green };

export const pulse = keyframes`50% { opacity: 0.35; }`;
export const Wrap = styled.div`display: flex; flex-direction: column; gap: 0.6rem; max-width: 64rem; margin: 0 auto;`;
export const Summary = styled.div`display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem 1rem;`;
export const Count = styled.span<{ $c: string }>`font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: ${(p) => p.$c};`;
export const List = styled.div`display: flex; flex-direction: column; gap: 0.4rem;`;
export const Row = styled.section<{ $h: Pm2Health }>`
  display: flex; flex-direction: column; gap: 0.25rem; min-width: 0;
  padding: 0.55rem 0.75rem; border-radius: 0.6rem;
  border: 1px solid rgba(${(p) => DOT_RGB[p.$h]}, ${(p) => (p.$h === "failed" || p.$h === "running" ? 0.55 : 0.18)});
  background: rgba(${(p) => DOT_RGB[p.$h]}, ${(p) => (p.$h === "failed" ? 0.08 : p.$h === "running" ? 0.06 : 0.02)});
`;
export const Top = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; min-width: 0;`;
export const Dot = styled.span<{ $h: Pm2Health }>`
  width: 0.6rem; height: 0.6rem; border-radius: 50%; flex: none;
  background: ${(p) => DOT[p.$h]}; box-shadow: 0 0 8px rgba(${(p) => DOT_RGB[p.$h]}, 0.6);
  animation: ${(p) => (p.$h === "running" || p.$h === "failed" ? pulse : "none")} 1.2s step-end infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
export const Name = styled.span`font-size: 0.85rem; font-weight: 700; color: var(--t-text); overflow-wrap: anywhere;`;
export const Kind = styled.span`
  font-size: 0.58rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  padding: 0.05rem 0.4rem; border-radius: 999px; color: var(--t-textMuted); border: 1px solid var(--t-border);
`;
export const Verdict = styled.span<{ $h: Pm2Health }>`margin-left: auto; font-size: 0.7rem; font-weight: 700; color: ${(p) => (p.$h === "failed" ? colors.red : p.$h === "running" ? colors.gold : "var(--t-textFaint)")};`;
export const Facts = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.15rem 0.9rem; padding-left: 1.1rem;
  font-size: 0.7rem; color: var(--t-textMuted); font-variant-numeric: tabular-nums;
`;
export const ErrLine = styled.div<{ $hot: boolean }>`
  display: flex; gap: 0.5rem; align-items: baseline; padding-left: 1.1rem; min-width: 0;
  font-size: 0.66rem; color: ${(p) => (p.$hot ? colors.red : "var(--t-textFaint)")};
  code { font-family: var(--font-mono, ui-monospace, monospace); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
`;
export const ErrAge = styled.span`flex: none; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.56rem;`;
export const Faint = styled.span`font-size: 0.72rem; color: var(--t-textFaint);`;
