// ActivityModal's styles — moved out of ActivityModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba, type GlowColor } from "../theme";

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 65;
  background: var(--t-overlay);
  backdrop-filter: blur(4px);
`;

export const Panel = styled.div<{ $fs: boolean }>`
  position: fixed;
  z-index: 66;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid ${glowRgba("cyan", 0.18)};
  box-shadow: 0 24px 80px rgba(0,0,0,0.85);
  transition: all 0.2s cubic-bezier(0.4,0,0.2,1);

  ${(p) => p.$fs
    ? `top:0;left:0;right:0;bottom:0;border-radius:0;`
    : `top:60px;left:4%;right:4%;bottom:4%;border-radius:20px;`}

  [data-theme="light"] & {
    border-color: ${glowRgba("cyan", 0.12)};
    box-shadow: 0 12px 40px rgba(0,0,0,0.1);
  }

  @media (max-width: 768px) {
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    border-radius: 0 !important;
    border-left: none;
    border-right: none;
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  row-gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--t-border);
  flex-shrink: 0;
`;

export const Title = styled.h2`
  font-size: 0.875rem;
  font-weight: 700;
  margin: 0 0.25rem 0 0;
  color: ${colors.cyan};
`;

export const Spacer = styled.div`flex: 1;`;

export const DropWrap = styled.div`position: relative;`;

export const DropMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.25rem;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 10;
  min-width: 90px;
  background: var(--t-surface);
  border: 1px solid ${glowRgba("cyan", 0.3)};
  box-shadow: 0 8px 32px rgba(0,0,0,0.7);

  [data-theme="light"] & {
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  }
`;

export const DropItem = styled.button<{ $active?: boolean }>`
  width: 100%;
  text-align: left;
  padding: 0.5rem 1rem;
  font-size: 0.6875rem;
  border: none;
  cursor: pointer;
  color: ${(p) => p.$active ? colors.cyan : "var(--t-textMuted)"};
  background: transparent;
  transition: background 0.1s;

  &:hover { background: ${glowRgba("cyan", 0.08)}; }
`;

export const CtrlBtn = styled.button<{ $active?: boolean }>`
  height: 2.125rem;
  min-width: 2.125rem;
  padding: 0 0.625rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  background: ${(p) => (p.$active ? glowRgba("cyan", 0.28) : glowRgba("cyan", 0.14))};
  border: 1px solid ${(p) => glowRgba("cyan", p.$active ? 0.6 : 0.45)};
  color: ${colors.cyan};
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.5);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover { background: ${glowRgba("cyan", 0.28)}; box-shadow: 0 0 10px ${glowRgba("cyan", 0.5)}; }
  &:active { transform: translateY(1px); }
  &:disabled { opacity: 0.3; cursor: default; transform: none; }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }

  @media (max-width: 768px) {
    height: 2.75rem;
    min-width: 2.75rem;
    padding: 0 0.75rem;
    border-radius: 0.625rem;
    svg { width: 16px; height: 16px; }
  }
`;

export const CustomInput = styled.input`
  width: 3.5rem;
  height: 2.125rem;
  text-align: center;
  font-size: 0.6875rem;
  padding: 0 0.5rem;
  border-radius: 0.5rem;
  outline: none;
  background: ${glowRgba("cyan", 0.08)};
  color: ${colors.cyan};
  border: 1px solid ${glowRgba("cyan", 0.35)};

  @media (max-width: 768px) { height: 2.75rem; }
`;

export const PageInfo = styled.span`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  font-variant-numeric: tabular-nums;
  width: 2.5rem;
  text-align: center;
`;

export const ListBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 1.25rem;
  scrollbar-width: thin;
`;

export const Empty = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 8rem;
  font-size: 0.875rem;
  color: var(--t-textGhost);
`;

export const Row = styled.div<{ $glow?: GlowColor }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0;
  border-bottom: 1px solid var(--t-border);
  ${(p) => p.$glow && `
    margin: 0.35rem 0;
    padding: 0.625rem 0.75rem;
    border: 1px solid ${glowRgba(p.$glow, 0.55)};
    border-left: 4px solid ${colors[p.$glow]};
    border-radius: 8px;
    background: ${glowRgba(p.$glow, 0.07)};
    box-shadow: 0 0 22px ${glowRgba(p.$glow, 0.2)}, inset 0 0 30px ${glowRgba(p.$glow, 0.04)};
  `}
`;

export const TimeLabel = styled.span`
  font-size: 0.625rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textGhost);
  width: 3rem;
  flex-shrink: 0;
  text-align: right;
`;

export const TypeBadge = styled.span<{ $color: string }>`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;
  width: 2.5rem;
  color: ${(p) => p.$color};
`;

export const EventText = styled.span<{ $wrap?: boolean }>`
  font-size: 0.75rem;
  color: ${(p) => (p.$wrap ? "var(--t-text)" : "var(--t-textMuted)")};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: ${(p) => (p.$wrap ? "normal" : "nowrap")};
`;
