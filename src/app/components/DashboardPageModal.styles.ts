// DashboardPageModal's styles — moved out of DashboardPageModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba, type GlowColor } from "../theme";
import { DrawerTitle } from "../styled";

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 80;
  background: var(--t-overlay);
  backdrop-filter: blur(4px);
`;

export const Panel = styled.div<{ $glow: GlowColor; $fs: boolean }>`
  position: fixed;
  ${(p) => (p.$fs ? "inset: 0;" : "top: 3%; bottom: 3%; left: 3%; right: 3%;")}
  z-index: 81;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--t-surface);
  border: ${(p) => (p.$fs ? "none" : `1px solid ${glowRgba(p.$glow, 0.3)}`)};
  border-radius: ${(p) => (p.$fs ? "0" : "12px")};
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.75),
    0 0 40px ${(p) => glowRgba(p.$glow, 0.12)};

  @media (max-width: 768px) {
    inset: 0;
    border: none;
    border-radius: 0;
  }
`;

export const Header = styled.div<{ $glow: GlowColor }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid ${(p) => glowRgba(p.$glow, 0.2)};
  flex-shrink: 0;
  background: ${(p) => glowRgba(p.$glow, 0.06)};

  @media (max-width: 768px) {
    gap: 0.375rem;
    padding: 0.375rem 0.5rem;
  }
`;

export const Title = styled(DrawerTitle)`
  margin: 0 0.25rem;

  @media (max-width: 768px) {
    font-size: 1.125rem;
    margin: 0;
    max-width: 50vw;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const Spacer = styled.div`flex: 1;`;

export const CtrlBtn = styled.button<{ $glow: GlowColor; $active?: boolean }>`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  background: ${(p) =>
    p.$active ? `rgba(${rgb[p.$glow]}, 0.28)` : `rgba(${rgb[p.$glow]}, 0.14)`};
  border: 1px solid ${(p) => glowRgba(p.$glow, p.$active ? 0.6 : 0.45)};
  color: ${(p) => colors[p.$glow]};
  text-shadow: 0 0 6px rgba(${(p) => rgb[p.$glow]}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${(p) => rgb[p.$glow]}, 0.28);
    box-shadow: 0 0 10px rgba(${(p) => rgb[p.$glow]}, 0.5);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  [data-theme="light"] & {
    text-shadow: none;
  }

  @media (max-width: 768px) {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1.1875rem;
    border-radius: 0.625rem;
  }
`;

export const ZoomLabel = styled.button<{ $glow: GlowColor }>`
  min-width: 44px;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 0 0.5rem;
  cursor: pointer;
  background: rgba(${(p) => rgb[p.$glow]}, 0.14);
  border: 1px solid ${(p) => glowRgba(p.$glow, 0.45)};
  color: ${(p) => colors[p.$glow]};
  text-shadow: 0 0 6px rgba(${(p) => rgb[p.$glow]}, 0.7);

  &:hover {
    background: rgba(${(p) => rgb[p.$glow]}, 0.22);
  }

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const Separator = styled.div<{ $glow: GlowColor }>`
  width: 1px;
  height: 1.25rem;
  background: ${(p) => glowRgba(p.$glow, 0.3)};
  margin: 0 0.25rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

// Desktop-only trio (zoom-out, label, zoom-in). Hidden on mobile in favour of
// the collapsed ZoomDDM below.
export const ZoomTrio = styled.div`
  display: contents;

  @media (max-width: 768px) {
    display: none;
  }
`;

// Mobile-only collapsed zoom control — tap to open a small DDM with −/reset/+.
export const ZoomDDMWrap = styled.div`
  position: relative;
  display: none;
  flex-shrink: 0;

  @media (max-width: 768px) {
    display: block;
  }
`;

export const ZoomDDMTrigger = styled.button<{ $glow: GlowColor; $open: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  width: 3.25rem;
  height: 2.75rem;
  border-radius: 0.625rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  font-weight: 800;
  cursor: pointer;
  background: ${(p) =>
    p.$open ? `rgba(${rgb[p.$glow]}, 0.28)` : `rgba(${rgb[p.$glow]}, 0.14)`};
  border: 1px solid ${(p) => glowRgba(p.$glow, p.$open ? 0.6 : 0.45)};
  color: ${(p) => colors[p.$glow]};
  text-shadow: 0 0 6px rgba(${(p) => rgb[p.$glow]}, 0.7);

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const ZoomDDMArrow = styled.span<{ $open: boolean }>`
  font-size: 9px;
  transition: transform 0.2s;
  transform: ${(p) => (p.$open ? "rotate(180deg)" : "rotate(0deg)")};
  opacity: 0.8;
`;

export const ZoomDDMPanel = styled.div<{ $glow: GlowColor }>`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 90;
  display: flex;
  flex-direction: column;
  min-width: 160px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid ${(p) => glowRgba(p.$glow, 0.4)};
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65),
    0 0 20px ${(p) => glowRgba(p.$glow, 0.25)};
`;

export const ZoomDDMItem = styled.button<{ $glow: GlowColor; $disabled?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.8125rem;
  font-weight: 700;
  font-family: var(--font-geist-mono), monospace;
  text-align: left;
  cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
  opacity: ${(p) => (p.$disabled ? 0.35 : 1)};
  background: transparent;
  border: none;
  color: ${(p) => colors[p.$glow]};

  & + & {
    border-top: 1px solid ${(p) => glowRgba(p.$glow, 0.18)};
  }

  &:hover:not(:disabled) {
    background: ${(p) => glowRgba(p.$glow, 0.12)};
  }
`;

export const ZoomDDMGlyph = styled.span`
  font-size: 1rem;
  font-weight: 900;
  min-width: 1rem;
  text-align: center;
`;

export const Body = styled.div`
  position: relative;
  flex: 1;
  overflow: hidden;
`;

export const FrameShell = styled.div<{ $zoom: number }>`
  width: ${(p) => `${100 / (p.$zoom / 100)}%`};
  height: ${(p) => `${100 / (p.$zoom / 100)}%`};
  transform: ${(p) => `scale(${p.$zoom / 100})`};
  transform-origin: 0 0;
`;

export const Frame = styled.iframe`
  width: 100%;
  height: 100%;
  border: none;
  background: var(--t-bg);
  display: block;
`;

export const Blackout = styled.div<{ $glow: GlowColor }>`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  background: rgba(0, 0, 0, 0.85);
  text-align: center;

  [data-theme="light"] & {
    background: rgba(20, 20, 25, 0.85);
  }
`;

export const BlackoutMsg = styled.p`
  font-size: 0.875rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
`;

export const BlackoutSub = styled.p`
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.55);
  max-width: 24rem;
  margin: 0;
`;

export const BlackoutBtn = styled.button<{ $glow: GlowColor }>`
  margin-top: 0.5rem;
  padding: 0.5rem 1.25rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  cursor: pointer;
  background: rgba(${(p) => rgb[p.$glow]}, 0.18);
  border: 1px solid ${(p) => glowRgba(p.$glow, 0.5)};
  color: ${(p) => colors[p.$glow]};

  &:hover {
    background: rgba(${(p) => rgb[p.$glow]}, 0.28);
    box-shadow: 0 0 12px ${(p) => glowRgba(p.$glow, 0.45)};
  }
`;
