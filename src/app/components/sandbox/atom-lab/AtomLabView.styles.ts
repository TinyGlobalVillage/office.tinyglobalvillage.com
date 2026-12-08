// AtomLabView's styles — moved out of AtomLabView.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../../../theme";
import { PanelSidebarItem } from "../../../styled";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

export const labScrollbar = css`
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(${PINK_RGB}, 0.3);
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(${PINK_RGB}, 0.5);
  }
`;

// ── Layout ──────────────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
`;

export const Menu = styled.aside`
  flex: 0 0 250px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid rgba(${PINK_RGB}, 0.16);
  background: rgba(${PINK_RGB}, 0.025);

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.04);
  }
`;

export const MenuHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.14);
`;

export const MenuTitle = styled.span`
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.75);
`;

export const MenuCount = styled.span`
  font-size: 10.5px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.5);
`;

export const CollapseBtn = styled.button`
  margin-left: auto;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(${PINK_RGB}, 0.08);
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  border-radius: 6px;
  color: ${PINK};
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.16);
  }
`;

export const MenuScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px;
  ${labScrollbar}
`;

export const GroupHead = styled.button<{ $open: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.06);
  }
`;

export const GroupLabel = styled.span`
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.7);
  flex: 1;
  text-align: left;
`;

export const GroupCount = styled.span`
  font-size: 10px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.45);
`;

export const AtomItem = styled(PanelSidebarItem).attrs({ $accent: "pink" })`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const DirtyDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${PINK};
  box-shadow: 0 0 6px rgba(${PINK_RGB}, 0.8);
  flex: none;
  margin-left: auto;
`;

export const ExpandRail = styled.button`
  flex: 0 0 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(${PINK_RGB}, 0.05);
  border: none;
  border-right: 1px solid rgba(${PINK_RGB}, 0.2);
  color: ${PINK};
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.12);
  }
`;

export const ExpandGlyph = styled.span`
  font-size: 14px;
  font-weight: 800;
`;

export const ExpandLabel = styled.span`
  writing-mode: vertical-rl;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.65);
`;

// ── Stage ───────────────────────────────────────────────────────────────

export const Stage = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  overflow: auto;
  padding: 34px;
  ${labScrollbar}
`;

export const CanvasFrame = styled.div`
  position: relative;
  flex: none;
  margin: auto;
  border: 1px dashed rgba(${PINK_RGB}, 0.35);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const CanvasDims = styled.span`
  position: absolute;
  right: 0;
  bottom: -22px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: rgba(${PINK_RGB}, 0.55);
  font-variant-numeric: tabular-nums;
`;

export const AtomName = styled.span`
  position: absolute;
  left: 0;
  top: -22px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.6);
`;
