// LegendDrawer's styles — moved out of LegendDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba } from "../theme";
import { DrawerPanel, DrawerHeader, DrawerTab, DrawerTitle, DrawerFooter } from "../styled";

// ── Styled ───────────────────────────────────────────────────────

export const PANEL_WIDTH = 300;

export const Tab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "cyan",
}))<{ $open: boolean; $anchor: "left" | "right" }>`
  ${(p) => p.$anchor === "right"
    ? `right: ${p.$open ? `${PANEL_WIDTH}px` : "0"};`
    : `left: ${p.$open ? `${PANEL_WIDTH}px` : "0"};`}
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  padding-top: 14px;
  padding-bottom: 14px;
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s;
  background: ${(p) => (p.$open ? `rgba(${rgb.cyan}, 0.22)` : `rgba(${rgb.cyan}, 0.08)`)};
  box-shadow: ${(p) => (p.$open
    ? (p.$anchor === "right" ? `-4px 0 16px rgba(${rgb.cyan}, 0.25)` : `4px 0 16px rgba(${rgb.cyan}, 0.25)`)
    : "none")};
`;

export const Panel = styled(DrawerPanel)<{ $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  width: ${PANEL_WIDTH}px;
  background: #07090d;
  ${(p) => (p.$anchor === "right"
    ? `border-left: 1px solid rgba(${rgb.cyan}, 0.25);`
    : `border-right: 1px solid rgba(${rgb.cyan}, 0.25);`)}
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  [data-theme="light"] & {
    background: var(--t-surface);
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${rgb.cyan}, 0.2);
  }
`;

export const Header = styled(DrawerHeader)`
  justify-content: space-between;
  padding: 1rem 1.25rem;
`;

export const HeaderLabel = styled.p`
  font-size: 0.5625rem;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  color: var(--t-textGhost);
  margin: 0 0 0.125rem;
`;

export const HeaderTitle = styled(DrawerTitle).attrs({ $accent: "cyan" })``;

export const ItemList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Item = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
`;

export const ItemGlyph = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.875rem;
  font-weight: 700;
  flex-shrink: 0;
  width: 2.5rem;
  text-align: right;
  color: ${colors.cyan};
  line-height: 1.4;
`;

export const ItemLabel = styled.p`
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--t-textMuted);
  margin: 0;
  line-height: 1.3;
`;

export const ItemDesc = styled.p`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  margin: 0.125rem 0 0;
  line-height: 1.4;
`;

export const Footer = styled(DrawerFooter)``;

export const ActionBtn = styled.button`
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
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid ${glowRgba("cyan", 0.45)};
  color: ${colors.cyan};
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.cyan}, 0.5);
  }

  &:active {
    transform: translateY(1px);
  }

  [data-theme="light"] & {
    text-shadow: none;
  }
`;
