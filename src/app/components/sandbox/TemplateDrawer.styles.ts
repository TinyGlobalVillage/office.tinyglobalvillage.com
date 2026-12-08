// TemplateDrawer's styles — moved out of TemplateDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { PanelSidebarItem } from "../../styled";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

// ── Styles ──────────────────────────────────────────────────────────────

export const Drawer = styled.aside`
  flex: 0 0 250px;
  width: 250px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid rgba(${PINK_RGB}, 0.16);
  background: rgba(${PINK_RGB}, 0.025);

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.04);
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.14);
`;

export const HeadTitle = styled.span`
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.75);
`;

export const HeadCount = styled.span`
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

export const Scroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px;

  &::-webkit-scrollbar {
    width: 8px;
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

export const Group = styled.div<{ $dropping?: boolean }>`
  margin-bottom: 0.6rem;
  border-radius: 8px;
  outline: ${(p) => (p.$dropping ? `1px dashed rgba(${PINK_RGB}, 0.8)` : "none")};
  outline-offset: 2px;
`;

export const GroupHead = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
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

export const Items = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const Item = styled(PanelSidebarItem).attrs({ $accent: "pink" })`
  text-align: left;
`;

export const ItemRow = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const ItemLabel = styled.span`
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ItemSub = styled.span<{ $active?: boolean }>`
  font-size: 10px;
  color: ${(p) => (p.$active ? `rgba(${PINK_RGB}, 0.85)` : `rgba(${PINK_RGB}, 0.5)`)};
`;

export const EmptyGroup = styled.div`
  font-size: 10.5px;
  font-style: italic;
  color: rgba(${PINK_RGB}, 0.4);
  padding: 6px 10px;
`;

export const Hint = styled.p`
  font-size: 11px;
  line-height: 1.5;
  color: rgba(${PINK_RGB}, 0.5);
  padding: 8px;
`;

export const AddCatBtn = styled.button`
  margin-top: 4px;
  width: 100%;
  text-align: left;
  padding: 7px 10px;
  font-size: 11.5px;
  font-weight: 700;
  color: rgba(${PINK_RGB}, 0.8);
  background: transparent;
  border: 1px dashed rgba(${PINK_RGB}, 0.4);
  border-radius: 8px;
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.08);
    color: ${PINK};
  }
`;

export const NewCatRow = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 4px;
`;

export const NewCatInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 6px 8px;
  font-size: 11.5px;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  border-radius: 7px;
  outline: none;
  &:focus {
    border-color: rgba(${PINK_RGB}, 0.7);
  }
`;

export const NewCatBtn = styled.button`
  flex: none;
  padding: 0 10px;
  font-size: 10.5px;
  font-weight: 800;
  text-transform: uppercase;
  color: ${PINK};
  background: rgba(${PINK_RGB}, 0.1);
  border: 1px solid rgba(${PINK_RGB}, 0.4);
  border-radius: 7px;
  cursor: pointer;
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const Rail = styled.button`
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

export const RailGlyph = styled.span`
  font-size: 14px;
  font-weight: 800;
`;

export const RailLabel = styled.span`
  writing-mode: vertical-rl;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.65);
`;

export const HeaderDdmWrap = styled.div`
  min-width: 180px;
  max-width: 260px;
  & button[aria-haspopup="menu"] {
    padding: 6px 12px;
    font-size: 12.5px;
  }
`;
