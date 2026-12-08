// PublishControls's styles — moved out of PublishControls.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../../theme";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

export const Wrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const PublishBtn = styled.button<{ $ahead: boolean }>`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 4px 9px;
  border-radius: 999px;
  white-space: nowrap;
  cursor: pointer;
  color: ${({ $ahead }) => ($ahead ? "#03121a" : PINK)};
  background: ${({ $ahead }) => ($ahead ? PINK : `rgba(${PINK_RGB}, 0.08)`)};
  border: 1px solid rgba(${PINK_RGB}, ${({ $ahead }) => ($ahead ? 0.9 : 0.35)});
  &:hover:not(:disabled) {
    background: ${({ $ahead }) => ($ahead ? PINK : `rgba(${PINK_RGB}, 0.16)`)};
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const LiveChip = styled.button`
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 3px 7px;
  border-radius: 999px;
  white-space: nowrap;
  cursor: pointer;
  color: rgba(${PINK_RGB}, 0.85);
  background: transparent;
  border: 1px dashed rgba(${PINK_RGB}, 0.35);
`;

export const Sheet = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 40;
  width: 260px;
  max-height: 260px;
  overflow-y: auto;
  padding: 6px;
  border-radius: 10px;
  background: #0b0d13;
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  box-shadow: 0 12px 32px -12px rgba(0, 0, 0, 0.8);
`;

export const Row = styled.div<{ $live: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 7px;
  border-radius: 7px;
  font-size: 11px;
  color: ${({ $live }) => ($live ? PINK : "rgba(220, 225, 240, 0.75)")};
  background: ${({ $live }) => ($live ? `rgba(${PINK_RGB}, 0.1)` : "transparent")};
  &:hover {
    background: rgba(${PINK_RGB}, 0.07);
  }
`;

export const Meta = styled.div`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 10px;
  opacity: 0.7;
`;

export const MiniBtn = styled.button`
  flex: none;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 3px 7px;
  border-radius: 999px;
  cursor: pointer;
  color: ${PINK};
  background: rgba(${PINK_RGB}, 0.1);
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  &:hover {
    background: rgba(${PINK_RGB}, 0.2);
  }
`;

export const Empty = styled.div`
  padding: 10px 8px;
  font-size: 11px;
  opacity: 0.6;
`;
