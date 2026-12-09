// DnsModal's styles — moved out of DnsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, type GlowColor } from "@/app/theme";

/* ── styles ───────────────────────────────────────────────────────────────── */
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
export const Label = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.gold};
  margin-bottom: 0.35rem;
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;

/* SBDM (Search Bar Dropdown Menu) — mirrors the inline primitives in dashboard/page.tsx,
   re-styled gold for the Villagers surface. */
export const SBDMWrap = styled.div`
  position: relative;
`;
export const SBDMBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.6rem;
  padding: 0.5rem 0.75rem;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  cursor: pointer;
  &:hover { border-color: rgba(${rgb.gold}, 0.5); }
`;
export const SBDMIcon = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 0.9rem;
`;
export const SBDMValue = styled.span<{ $placeholder?: boolean }>`
  font-size: 0.85rem;
  color: ${(p) => (p.$placeholder ? "var(--t-textGhost)" : "var(--t-text)")};
`;
export const SBDMValueSub = styled.span`
  font-size: 0.68rem;
  color: var(--t-textFaint);
`;
export const SBDMArrow = styled.button`
  margin-left: auto;
  font-size: 0.7rem;
  padding: 0.15rem 0.4rem;
  border: none;
  background: none;
  color: ${colors.gold};
  cursor: pointer;
`;
export const SBDMPanel = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  margin-top: 0.4rem;
  border-radius: 0.6rem;
  z-index: 30;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6), 0 0 24px rgba(${rgb.gold}, 0.12);
  backdrop-filter: blur(8px);
`;
export const SBDMInnerBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;
export const SBDMInnerInput = styled.input`
  flex: 1;
  background: var(--t-inputBg);
  border-radius: 0.375rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  border: none;
  &::placeholder { color: var(--t-textGhost); }
`;
export const SBDMCount = styled.span`
  font-size: 0.62rem;
  color: var(--t-textFaint);
  white-space: nowrap;
`;
export const SBDMList = styled.div`
  max-height: 20rem;
  overflow-y: auto;
`;
export const SBDMGroup = styled.div`
  padding: 0.35rem 0.75rem;
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.gold};
  background: rgba(${rgb.gold}, 0.06);
  position: sticky;
  top: 0;
`;
export const SBDMItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.75rem;
  text-align: left;
  font-size: 0.78rem;
  color: var(--t-text);
  border: none;
  background: none;
  cursor: pointer;
  &:hover { background: var(--t-inputBg); }
`;
export const SBDMDot = styled.span<{ $glow: GlowColor }>`
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${(p) => colors[p.$glow]};
  box-shadow: 0 0 6px ${(p) => colors[p.$glow]};
`;
export const SBDMSub = styled.span`
  margin-left: auto;
  font-size: 0.62rem;
  color: var(--t-textFaint);
`;
export const SBDMEmpty = styled.div`
  padding: 0.75rem;
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;

export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;
export const ZoneHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.9rem;
`;
export const Pill = styled.span<{ $glow: GlowColor }>`
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  color: ${(p) => colors[p.$glow]};
  border: 1px solid ${(p) => colors[p.$glow]};
  background: rgba(0, 0, 0, 0.2);
`;
export const RefreshBtn = styled.button`
  font-size: 0.7rem;
  padding: 0.25rem 0.6rem;
  border-radius: 0.4rem;
  background: rgba(${rgb.gold}, 0.1);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  color: ${colors.gold};
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.18); }
  &:disabled { opacity: 0.5; }
`;
export const Banner = styled.div`
  font-size: 0.72rem;
  line-height: 1.4;
  padding: 0.5rem 0.65rem;
  border-radius: 0.45rem;
  color: ${colors.gold};
  background: rgba(${rgb.gold}, 0.08);
  border: 1px solid rgba(${rgb.gold}, 0.35);
`;

export const RecTable = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
`;
export const rowBase = `
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.5rem;
  font-size: 0.76rem;
`;
export const RecHeadRow = styled.div`
  ${rowBase}
  background: rgba(${rgb.gold}, 0.06);
  border-bottom: 1px solid var(--t-border);
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--t-textFaint);
`;
export const RecRow = styled.div`
  ${rowBase}
  border-bottom: 1px solid rgba(${rgb.gold}, 0.08);
  &:last-child { border-bottom: 0; }
  &:hover { background: rgba(${rgb.gold}, 0.04); }
`;
export const EditRow = styled.div`
  ${rowBase}
  border-bottom: 1px solid rgba(${rgb.gold}, 0.08);
  background: rgba(${rgb.cyan}, 0.06);
`;
export const RecCol = styled.div<{ $w?: string; $grow?: boolean; $right?: boolean }>`
  ${(p) => (p.$grow ? "flex: 1; min-width: 0;" : `flex: 0 0 ${p.$w ?? "auto"}; width: ${p.$w ?? "auto"};`)}
  display: flex;
  align-items: center;
  gap: 0.25rem;
  ${(p) => (p.$right ? "justify-content: flex-end;" : "")}
`;
export const RecEmpty = styled.div`
  padding: 0.6rem 0.5rem;
  font-size: 0.72rem;
  color: var(--t-textFaint);
`;
export const RType = styled.span`
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 0.05rem 0.35rem;
  border-radius: 0.3rem;
  color: ${colors.cyan};
  border: 1px solid rgba(${rgb.cyan}, 0.4);
`;
export const Mono = styled.span<{ $clip?: boolean }>`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.72rem;
  color: var(--t-text);
  ${(p) => (p.$clip ? "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" : "")}
`;

export const FInput = styled.input`
  width: 100%;
  min-width: 0;
  padding: 0.3rem 0.4rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.35rem;
  color: var(--t-text);
  font-size: 0.74rem;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
  &:disabled { opacity: 0.5; }
`;
export const FSelect = styled.select`
  width: 100%;
  padding: 0.3rem 0.3rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.35rem;
  color: var(--t-text);
  font-size: 0.72rem;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;

export const AddBtn = styled.button`
  font-size: 0.66rem;
  padding: 0.2rem 0.55rem;
  border-radius: 0.35rem;
  background: rgba(${rgb.gold}, 0.14);
  border: 1px solid rgba(${rgb.gold}, 0.5);
  color: ${colors.gold};
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.24); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const SaveBtn = styled.button`
  font-size: 0.7rem;
  padding: 0.25rem 0.6rem;
  border-radius: 0.35rem;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  color: ${colors.cyan};
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.24); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const MiniBtn = styled.button`
  font-size: 0.66rem;
  padding: 0.2rem 0.45rem;
  border-radius: 0.35rem;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-textMuted);
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(255, 255, 255, 0.06); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const DangerBtn = styled.button`
  font-size: 0.66rem;
  padding: 0.2rem 0.5rem;
  border-radius: 0.35rem;
  background: rgba(${rgb.red}, 0.16);
  border: 1px solid rgba(${rgb.red}, 0.55);
  color: ${colors.red};
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(${rgb.red}, 0.26); }
  &:disabled { opacity: 0.5; }
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
export const OkText = styled.div`
  font-size: 0.75rem;
  color: ${colors.green};
`;
