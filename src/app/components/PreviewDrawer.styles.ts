// PreviewDrawer's styles — moved out of PreviewDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";
import { DrawerBackdrop, DrawerPanel, DrawerHeader } from "../styled";

// ── Styled ───────────────────────────────────────────────────────

export const Backdrop = styled(DrawerBackdrop)`
  z-index: 100;
  background: rgba(0, 0, 0, 0.5);
`;

export const Panel = styled(DrawerPanel)`
  right: 0;
  /* right-anchored without $anchor: swap the baked tab-rail gutter to this edge */
  padding-left: 0;
  padding-right: 40px;
  z-index: 110;
  width: clamp(320px, 65vw, 1100px);
  border-left: 1px solid rgba(${rgb.pink}, 0.2);
  box-shadow: -8px 0 40px rgba(0, 0, 0, 0.7);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  [data-theme="light"] & {
    border-left-color: rgba(${rgb.pink}, 0.12);
    box-shadow: -8px 0 40px rgba(0, 0, 0, 0.06);
  }
`;

export const Header = styled(DrawerHeader)`
  gap: 0.75rem;
  padding: 0.75rem 1rem;
`;

export const ProjectSelect = styled.select`
  flex: 1;
  font-size: 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  outline: none;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.3);
  color: var(--t-text);
  transition: border-color 0.15s;

  &:focus {
    border-color: rgba(${rgb.pink}, 0.5);
  }

  [data-theme="light"] & {
    border-color: rgba(${rgb.pink}, 0.2);
  }
`;

export const UrlBar = styled.div`
  display: flex;
  align-items: center;
  padding: 0.375rem 1rem;
  flex-shrink: 0;
  font-size: 0.75rem;
  font-family: var(--font-geist-mono), monospace;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid var(--t-border);
  color: var(--t-textGhost);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.02);
  }
`;

export const LockIcon = styled.span`
  color: ${colors.green};
`;

export const IframeWrap = styled.div`
  flex: 1;
  position: relative;
  background: #000;

  [data-theme="light"] & {
    background: #f0f0f0;
  }

  iframe {
    width: 100%;
    height: 100%;
    border: 0;
  }
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
  color: var(--t-textGhost);
`;

export const EmptyIcon = styled.span`
  font-size: 3rem;
`;

export const EmptyText = styled.p`
  font-size: 0.875rem;
`;

export const QuickLink = styled.button`
  font-size: 0.75rem;
  background: none;
  border: none;
  color: var(--t-textGhost);
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: ${colors.pink};
  }
`;

export const LinkBtn = styled.a`
  color: var(--t-textFaint);
  font-size: 0.875rem;
  transition: color 0.15s;
  text-decoration: none;

  &:hover {
    color: ${colors.pink};
  }
`;
