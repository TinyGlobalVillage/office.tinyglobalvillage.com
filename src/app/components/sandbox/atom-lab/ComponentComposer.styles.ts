// ComponentComposer's styles — moved out of ComponentComposer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../../theme";
import { PanelSidebarItem } from "../../../styled";
import { labScrollbar } from "./AtomicEditorPanel";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

// ── Layout ──────────────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
`;

export const Side = styled.aside`
  flex: 0 0 250px;
  width: 250px;
  /* Without min-width the control rows' intrinsic width wins over the basis and
     the column creeps wider, squeezing the canvas stage. */
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid rgba(${PINK_RGB}, 0.16);
  background: rgba(${PINK_RGB}, 0.025);

  /* The shared editor rows reserve 84px for their label; the composer column is
     narrower than the Atomic Editor, so tighten them here. */
  label,
  span {
    min-width: 0;
  }
`;

export const SideHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.14);
`;

export const SideTitle = styled.span`
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.75);
  flex: 1;
`;

export const SmallBtn = styled.button`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(${PINK_RGB}, 0.08);
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  color: ${PINK};
  cursor: pointer;
  white-space: nowrap;
  &:hover:not(:disabled) {
    background: rgba(${PINK_RGB}, 0.18);
  }
  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

export const SideScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px;
  ${labScrollbar}
`;

export const GroupLabel = styled.div`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.55);
  padding: 8px 8px 4px;
`;

export const NodeRow = styled(PanelSidebarItem).attrs({ $accent: "pink" })`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const NodeKind = styled.span`
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.45);
`;

export const EmptyHint = styled.p`
  font-size: 11px;
  line-height: 1.5;
  color: rgba(${PINK_RGB}, 0.5);
  padding: 10px 8px;
`;

// ── Stage ───────────────────────────────────────────────────────────────

export const Stage = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  overflow: auto;
  padding: 40px 34px;
  ${labScrollbar}
`;

export const Canvas = styled.div`
  position: relative;
  flex: none;
  margin: auto;
  border: 1px dashed rgba(${PINK_RGB}, 0.35);
  border-radius: 6px;
  overflow: hidden;
`;

export const NodeBox = styled.div<{ $selected: boolean }>`
  position: absolute;
  cursor: grab;
  outline: ${(p) => (p.$selected ? `1px dashed rgba(${PINK_RGB}, 0.9)` : "none")};
  outline-offset: 4px;
  &:active {
    cursor: grabbing;
  }
`;

export const CanvasLabel = styled.span`
  position: absolute;
  left: 0;
  top: -22px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.6);
`;

export const CanvasDims = styled.span`
  position: absolute;
  right: 0;
  bottom: -22px;
  font-size: 10.5px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.55);
  font-variant-numeric: tabular-nums;
`;

export const StageWrap = styled.div`
  position: relative;
  margin: auto;
  flex: none;
`;

export const CanvasPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px 12px;
  min-width: 0;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.14);

  /* Narrower label gutter than the Atomic Editor's 84px — this column is 250px. */
  & > div > span:first-child {
    flex: 0 0 66px;
  }
`;

export const PanelTitle = styled.span`
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.7);
`;
