// BackupsControlModal's styles — moved out of BackupsControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import { ModalBody } from "@/app/styled";

/* ── Styled (gold-themed to match tile) ───────────────────────── */

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Section = styled.section`
  display: flex; flex-direction: column; gap: 0.5rem;
  padding: 0.875rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.2);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;

export const SectionTitle = styled.h3`
  margin: 0 0 0.4rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.gold};
`;

export const KV = styled.dl`
  display: grid;
  grid-template-columns: minmax(8rem, 12rem) 1fr;
  gap: 0.25rem 0.75rem;
  margin: 0;
  font-size: 0.75rem;

  & > dt { color: var(--t-textFaint); font-weight: 500; }
  & > dd { margin: 0; color: var(--t-text); font-family: ui-monospace, "SF Mono", monospace; word-break: break-all; }
`;

export const Badge = styled.span<{ $variant: "ok" | "warn" | "err" | "off" }>`
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  background: ${(p) => {
    switch (p.$variant) {
      case "ok": return `rgba(${rgb.gold}, 0.18)`;
      case "warn": return `rgba(${rgb.gold}, 0.18)`;
      case "err": return `rgba(${rgb.red}, 0.15)`;
      case "off": return "rgba(120,120,120,0.15)";
    }
  }};
  color: ${(p) => p.$variant === "err" ? colors.red : p.$variant === "off" ? "#888" : colors.gold};
  border: 1px solid ${(p) => p.$variant === "err" ? `rgba(${rgb.red}, 0.3)` : p.$variant === "off" ? "rgba(120,120,120,0.3)" : `rgba(${rgb.gold}, 0.35)`};
`;

export const ExtLink = styled.a`
  color: ${colors.gold};
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;

export const Loading = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  font-style: italic;
  padding: 1rem 0;
`;

export const ErrBox = styled.div`
  font-size: 0.75rem;
  color: ${colors.red};
  padding: 0.75rem 1rem;
  background: rgba(${rgb.red}, 0.05);
  border: 1px solid rgba(${rgb.red}, 0.3);
  border-radius: 0.5rem;
`;

/* Master toggle — Lightswitch (mirrors utils/page.tsx pattern) */
export const LSTrack = styled.button<{ $on: boolean }>`
  appearance: none; border: none; cursor: pointer; position: relative;
  width: 44px; height: 24px; border-radius: 12px; flex-shrink: 0;
  transition: all 0.25s ease;
  background: ${(p) => p.$on
    ? `linear-gradient(90deg, ${colors.gold}55, ${colors.gold}22)`
    : "rgba(120,120,120,0.2)"};
  box-shadow: ${(p) => p.$on
    ? `inset 0 0 6px ${colors.gold}33, 0 0 8px ${colors.gold}22`
    : "inset 0 1px 3px rgba(0,0,0,0.2)"};
  &:focus { outline: none; box-shadow: 0 0 0 2px ${colors.gold}44; }
`;
export const LSKnob = styled.div<{ $on: boolean }>`
  position: absolute; top: 2px; left: ${(p) => (p.$on ? "22px" : "2px")};
  width: 20px; height: 20px; border-radius: 50%;
  transition: all 0.25s ease;
  background: ${(p) => p.$on
    ? `radial-gradient(circle at 40% 35%, ${colors.gold}ee, ${colors.gold}, ${colors.gold}88)`
    : "radial-gradient(circle at 40% 35%, #888, #555)"};
  box-shadow: ${(p) => p.$on
    ? `0 0 8px ${colors.gold}80, 0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)`
    : "0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)"};
`;

export const ToggleRow = styled.div`
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.25rem 0;
`;
export const ToggleLabel = styled.div`
  flex: 1;
  display: flex; flex-direction: column; gap: 0.125rem;
`;
export const ToggleLabelMain = styled.div`
  font-size: 0.75rem; font-weight: 600; color: var(--t-text);
`;
export const ToggleLabelSub = styled.div`
  font-size: 0.65rem; color: var(--t-textGhost); line-height: 1.4;
`;

/* Run-now buttons */
export const RunRow = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.5rem;
  margin-top: 0.25rem;
`;
export const RunBtn = styled.button`
  padding: 0.35rem 0.85rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 1px solid rgba(${rgb.gold}, 0.45);
  background: rgba(${rgb.gold}, 0.08);
  color: ${colors.gold};
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: rgba(${rgb.gold}, 0.15); box-shadow: 0 0 10px rgba(${rgb.gold}, 0.25); }
  &:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; }
`;

/* Retention inputs */
export const RetentionGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(6rem, 7rem) repeat(4, minmax(4rem, 1fr)) auto;
  gap: 0.4rem 0.5rem;
  align-items: center;
  font-size: 0.7rem;
`;
export const RetentionLabel = styled.div`
  font-size: 0.7rem; font-weight: 600; color: var(--t-textFaint);
`;
export const RetentionInput = styled.input`
  width: 100%;
  padding: 0.25rem 0.4rem;
  font-size: 0.7rem;
  font-family: ui-monospace, monospace;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.gold}, 0.25);
  border-radius: 0.3rem;
  color: var(--t-text);
  text-align: right;
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.6); }
`;
export const RetentionHeader = styled.div`
  font-size: 0.625rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.08em; color: var(--t-textGhost); text-align: center;
`;
export const SaveBtn = styled.button`
  padding: 0.3rem 0.7rem;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: none;
  background: linear-gradient(to right, ${colors.gold}dd, ${colors.gold}88);
  color: #0a0a0a;
  border-radius: 0.3rem;
  cursor: pointer;
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

/* Header guide-toggle — the persistent QMBM in the menu bar */
export const HeaderActions = styled.div`
  display: flex; align-items: center; gap: 0.4rem;
`;
export const GuideToggle = styled.button<{ $active: boolean }>`
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.4rem 0.7rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 0.45rem;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => p.$active ? `rgba(${rgb.gold}, 0.18)` : `rgba(${rgb.gold}, 0.06)`};
  border: 1px solid rgba(${rgb.gold}, ${(p) => p.$active ? 0.55 : 0.35});
  color: ${colors.gold};
  box-shadow: ${(p) => p.$active ? `0 0 12px rgba(${rgb.gold}, 0.3)` : "none"};
  &:hover {
    background: rgba(${rgb.gold}, 0.18);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.25);
  }
`;

/* Gold-themed scrollbar — extends ModalBody so flex:1 + overflow-y:auto are preserved. */
export const GoldModalBody = styled(ModalBody)`
  scrollbar-width: thin;
  scrollbar-color: rgba(${rgb.gold}, 0.55) transparent;
  &::-webkit-scrollbar { width: 8px; }
  &::-webkit-scrollbar-thumb { background: rgba(${rgb.gold}, 0.45); border-radius: 4px; }
  &::-webkit-scrollbar-thumb:hover { background: ${colors.gold}; }
  &::-webkit-scrollbar-track { background: rgba(${rgb.gold}, 0.04); }
`;

/* Activity / history table */
export const HistoryTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.7rem;
  font-family: ui-monospace, monospace;
  & th, & td { padding: 0.3rem 0.5rem; text-align: left; border-bottom: 1px solid rgba(${rgb.gold}, 0.1); }
  & th { color: var(--t-textGhost); font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.625rem; }
  & td { color: var(--t-text); }
`;

export const TinyMsg = styled.div`
  font-size: 0.7rem;
  color: var(--t-textFaint);
  padding: 0.5rem 0;
  font-style: italic;
`;
