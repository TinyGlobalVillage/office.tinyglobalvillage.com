// CockpitModal's styles — moved out of CockpitModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const LEVEL_C = { ok: colors.green, warn: colors.gold, critical: colors.red } as const;
export const LEVEL_R = { ok: rgb.green, warn: rgb.gold, critical: rgb.red } as const;

export const Overlay = styled.div`
  /* Side drawer toggles (Chat, Front Desk, Inbox, Sessions · Legend) sit on both edges: keep content clear of them. */
  --cockpit-gutter: clamp(2.75rem, 5vw, 4.5rem);
  position: fixed; inset: 0; z-index: 70;
  display: flex; flex-direction: column;
  background: var(--t-cardGrad);
  background-color: var(--t-overlay);
  backdrop-filter: blur(8px);
  color: var(--t-text);
  /* On a phone the light strip alone fills the screen: scroll the whole Cockpit, not just the body. */
  @media (max-width: 640px) { overflow-y: auto; }
`;
export const Head = styled.header`
  display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;
  padding: 0.85rem var(--cockpit-gutter); border-bottom: 1px solid rgba(${rgb.cyan}, 0.25);
  background: linear-gradient(180deg, rgba(${rgb.cyan}, 0.07), transparent);
`;
export const TitleBlock = styled.div`display: flex; flex-direction: column;`;
export const Title = styled.h2`margin: 0; font-size: 1.25rem; font-weight: 800; letter-spacing: 0.06em; color: ${colors.cyan};`;
export const Sub = styled.div`font-size: 0.72rem; color: var(--t-textFaint);`;
export const Master = styled.div<{ $level: "ok" | "warn" | "critical" }>`
  font-size: 0.68rem; font-weight: 800; letter-spacing: 0.16em; padding: 0.3rem 0.7rem; border-radius: 0.35rem;
  color: ${(p) => LEVEL_C[p.$level]};
  border: 1px solid rgba(${(p) => LEVEL_R[p.$level]}, 0.6);
  background: rgba(${(p) => LEVEL_R[p.$level]}, 0.1);
  box-shadow: 0 0 14px rgba(${(p) => LEVEL_R[p.$level]}, 0.3);
`;
export const Spacer = styled.div`flex: 1;`;
export const HeadBtn = styled.button<{ $on: boolean }>`
  font-size: 0.75rem; font-weight: 700; padding: 0.35rem 0.75rem; border-radius: 0.4rem; cursor: pointer;
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-textMuted)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? colors.cyan : "var(--t-border)")};
`;
export const Tweaks = styled.div`
  display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem 1.5rem; padding: 0.6rem var(--cockpit-gutter);
  border-bottom: 1px solid var(--t-border); background: rgba(${rgb.cyan}, 0.04);
`;
export const TweakGroup = styled.div`display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap;`;
export const LoadNote = styled.p`margin: 0.7rem 0 0; font-size: 0.72rem; line-height: 1.5; color: var(--t-textMuted);`;
export const TweakLabel = styled.span`font-size: 0.62rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--t-textMuted); margin-right: 0.2rem;`;
export const Chip = styled.button<{ $on: boolean }>`
  font-size: 0.7rem; padding: 0.2rem 0.55rem; border-radius: 999px; cursor: pointer; text-transform: capitalize;
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-textFaint)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? colors.cyan : "var(--t-border)")};
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const Num = styled.input`
  width: 3.6rem; padding: 0.2rem 0.35rem; border-radius: 0.35rem; font-size: 0.72rem;
  background: var(--t-inputBg, transparent); color: var(--t-text); border: 1px solid var(--t-border); color-scheme: dark;
`;
export const LightsDrawer = styled.div`margin-bottom: 0.9rem; &:last-child { margin-bottom: 0; }`;
export const Lights = styled.div`padding: 0.85rem 0.5rem 0.5rem;`;
export const Tabs = styled.div`
  display: flex; justify-content: center; padding: 0.85rem var(--cockpit-gutter) 0.6rem; overflow-x: auto;
  border-bottom: 1px solid rgba(${rgb.cyan}, 0.12);
`;
export const Body = styled.div`
  flex: 1; overflow-y: auto; padding: 1rem var(--cockpit-gutter) 2.5rem;
  @media (max-width: 640px) { flex: none; overflow-y: visible; padding: 0.75rem var(--cockpit-gutter) 2rem; }
`;
export const PanelPane = styled.div`max-width: 64rem; margin: 0 auto;`;
export const Deck = styled.div`display: grid; gap: 0.9rem; grid-template-columns: minmax(0, 1fr); max-width: 80rem; margin: 0 auto;`;
export const Card = styled.section<{ $wide?: boolean }>`
  padding: 1rem 1.15rem; border-radius: 0.9rem;
  border: 1px solid rgba(${rgb.cyan}, 0.22);
  background: linear-gradient(160deg, rgba(${rgb.cyan}, 0.06), rgba(${rgb.pink}, 0.025));
  box-shadow: 0 8px 24px rgba(${rgb.cyan}, 0.05);
`;
export const CardTitle = styled.h3`margin: 0 0 0.8rem; text-align: center; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: ${colors.cyan};`;
export const EngineRow = styled.div`display: flex; flex-wrap: wrap; gap: 1rem; align-items: stretch;`;
export const Readouts = styled.div`display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: 0.4rem 0.8rem; flex: 1 1 20rem;`;
export const Readout = styled.div`display: flex; flex-direction: column; gap: 1px;`;
export const RLabel = styled.span`font-size: 0.58rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--t-textFaint);`;
export const RVal = styled.span<{ $hot?: boolean }>`font-size: 0.95rem; font-weight: 700; font-variant-numeric: tabular-nums; color: ${(p) => (p.$hot ? colors.gold : "var(--t-text)")};`;
export const TapesRow = styled.div`display: flex; flex-wrap: wrap; gap: 0.6rem 0.3rem;`;
export const TrendGrid = styled.div`display: grid; gap: 0.9rem 1.5rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));`;
export const Faint = styled.span`font-size: 0.72rem; color: var(--t-textFaint);`;
