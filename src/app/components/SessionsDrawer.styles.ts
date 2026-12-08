// SessionsDrawer's styles — moved out of SessionsDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../theme";
import { DrawerPanel, DrawerHeader, DrawerTab, DrawerResizeHandle, DrawerTitle, PanelIconBtn } from "../styled";

// ── Constants ────────────────────────────────────────────────────────────────

export const PINK     = colors.pink;
export const PINK_RGB = rgb.pink;

export const MOBILE_BREAK    = 768;

// ── Styled ───────────────────────────────────────────────────────────────────

export const SideTab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "pink",
}))<{ $openOffset: number; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right" : "left")}: ${(p) => p.$openOffset}px;
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s;
`;

export const Panel = styled(DrawerPanel)<{ $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  max-width: 85vw;
  ${(p) => (p.$anchor === "right"
    ? `border-left: 1px solid rgba(${PINK_RGB}, 0.18);`
    : `border-right: 1px solid rgba(${PINK_RGB}, 0.18);`)}
  display: flex;
  flex-direction: column;
  overflow: hidden;

  [data-theme="light"] & {
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${PINK_RGB}, 0.1);
  }

  @media (max-width: ${MOBILE_BREAK}px) {
    width: 100vw !important;
    max-width: 100vw;
  }
`;

export const Header = styled(DrawerHeader)`
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.12);
`;

export const TitleText = styled(DrawerTitle).attrs({ $accent: "pink" })`
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* overflow:hidden (needed for the ellipsis) clips the neon text-shadow to a
     hard box. Push the clip edge past the 20px glow radius and pull the same
     amount back with negative margins — net-zero layout, uncropped glow. */
  padding: 1.5rem;
  margin: -1.5rem;
`;

export const ControlBtn = styled(PanelIconBtn)`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(${PINK_RGB}, 0.14);
  border: 1px solid rgba(${PINK_RGB}, 0.45);
  color: ${PINK};
  text-shadow: 0 0 6px rgba(${PINK_RGB}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${PINK_RGB}, 0.28);
    box-shadow: 0 0 10px rgba(${PINK_RGB}, 0.5);
  }

  &:active:not(:disabled) { transform: translateY(1px); }
  &:disabled { opacity: 0.3; cursor: not-allowed; }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }

  @media (max-width: ${MOBILE_BREAK}px) {
    width: 2.75rem; height: 2.75rem; font-size: 1.1875rem; border-radius: 0.625rem;
  }
`;

export const Resize = styled(DrawerResizeHandle).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $accent: "pink",
  $anchor: p.$anchor,
}))<{ $anchor: "left" | "right" }>``;

export const Body = styled.div`
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  min-height: 0;

  @media (max-width: ${MOBILE_BREAK}px) {
    flex-direction: column;
  }
`;

export const SidebarCol = styled.aside<{ $mobileHidden?: boolean }>`
  width: 16rem;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(${PINK_RGB}, 0.12);
  min-height: 0;

  @media (max-width: ${MOBILE_BREAK}px) {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid rgba(${PINK_RGB}, 0.12);
    display: ${p => p.$mobileHidden ? "none" : "flex"};
    flex: 1;
  }
`;

export const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.625rem;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.08);
`;

export const SearchWrap = styled.label`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.5rem;
  border-radius: 8px;
  border: 1px solid rgba(217, 119, 87, 0.3);
  background: rgba(217, 119, 87, 0.05);
  color: ${colors.orange};

  & > svg { flex-shrink: 0; opacity: 0.85; }
`;

export const SearchInput = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--t-text);
  font-size: 0.8125rem;

  &::placeholder { color: rgba(217, 119, 87, 0.6); }
`;

export const SidebarList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.375rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const CategoryHead = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.375rem 0.5rem 0.25rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${p => p.$accent};
  opacity: 0.75;

  span.count {
    font-weight: 600;
    opacity: 0.7;
  }
`;

export const RowWrap = styled.div<{ $active?: boolean; $accent: string }>`
  position: relative;
  border-radius: 0.5rem;
  ${p => p.$active && css`
    outline: 1px solid ${p.$accent};
    outline-offset: -1px;
    box-shadow: 0 0 0 2px rgba(${PINK_RGB}, 0.12);
  `}
`;

export const SessionRow = styled.button<{ $active?: boolean; $accent: string }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4375rem 0.5625rem;
  border-radius: 0.5rem;
  border: 1px solid ${p => p.$active ? p.$accent : "rgba(255,255,255,0.06)"};
  background: ${p => p.$active
    ? `rgba(${PINK_RGB}, 0.12)`
    : "transparent"};
  color: var(--t-text);
  cursor: pointer;
  text-align: left;
  font-size: 0.8125rem;
  transition: background 0.15s, border-color 0.15s;

  &:hover {
    background: rgba(${PINK_RGB}, 0.08);
    border-color: rgba(${PINK_RGB}, 0.3);
  }

  [data-theme="light"] & {
    border-color: ${p => p.$active ? p.$accent : "rgba(0,0,0,0.06)"};
  }
`;

export const RowIconSlot = styled.span<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 0.375rem;
  background: rgba(${PINK_RGB}, 0.1);
  color: ${p => p.$accent};
  flex-shrink: 0;

  svg { width: 12px; height: 12px; }
`;

export const RowBody = styled.span`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.0625rem;
  min-width: 0;
`;

export const RowName = styled.span`
  font-weight: 600;
  color: var(--t-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const RowSub = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
`;

export const OccupancyPill = styled.span<{ $accent: string; $full?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  font-size: 0.625rem;
  font-weight: 700;
  padding: 0.125rem 0.375rem;
  border-radius: 999px;
  background: rgba(${PINK_RGB}, 0.1);
  color: ${p => p.$full ? colors.red : p.$accent};
  border: 1px solid ${p => p.$full ? `rgba(${rgb.red}, 0.4)` : "rgba(255,255,255,0.08)"};
  white-space: nowrap;
`;

export const DaBTile = styled.div<{ $editing: boolean }>`
  margin-top: 0.25rem;
  padding: ${p => p.$editing ? "0.625rem" : "0.5rem"};
  border-radius: 0.5rem;
  border: 1.5px dashed rgba(${PINK_RGB}, 0.55);
  background: rgba(${PINK_RGB}, 0.06);
  display: flex;
  flex-direction: column;
  gap: 0.4375rem;
  cursor: ${p => p.$editing ? "default" : "pointer"};
  transition: background 0.15s, border-color 0.15s;

  &:hover {
    border-color: rgba(${PINK_RGB}, 0.85);
    background: rgba(${PINK_RGB}, 0.12);
  }
`;

export const DaBLabel = styled.span`
  display: block;
  text-align: center;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${PINK};
  opacity: 0.7;
`;

export const DaBInput = styled.input`
  width: 100%;
  padding: 0.375rem 0.5rem;
  border-radius: 6px;
  border: 1px solid rgba(${PINK_RGB}, 0.4);
  background: rgba(${PINK_RGB}, 0.05);
  color: var(--t-text);
  font-size: 0.8125rem;
  outline: none;

  &:focus { border-color: rgba(${PINK_RGB}, 0.75); }
`;

export const DaBBtnRow = styled.div`
  display: flex;
  gap: 0.375rem;
  justify-content: flex-end;
`;

export const DaBBtn = styled.button<{ $primary?: boolean }>`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.3125rem 0.625rem;
  border-radius: 0.375rem;
  cursor: pointer;
  border: 1px solid ${p => p.$primary ? `rgba(${PINK_RGB}, 0.5)` : "rgba(255,255,255,0.12)"};
  background: ${p => p.$primary ? `rgba(${PINK_RGB}, 0.15)` : "transparent"};
  color: ${p => p.$primary ? PINK : "var(--t-textMuted)"};

  &:hover:not(:disabled) {
    background: ${p => p.$primary ? `rgba(${PINK_RGB}, 0.25)` : "rgba(255,255,255,0.06)"};
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const RoomCol = styled.section<{ $mobileHidden?: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;

  @media (max-width: ${MOBILE_BREAK}px) {
    display: ${p => p.$mobileHidden ? "none" : "flex"};
  }
`;

export const RoomHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.12);
`;

export const RoomTitle = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.0625rem;
`;

export const RoomName = styled.span`
  font-size: 0.9375rem;
  font-weight: 700;
  color: ${PINK};
  text-shadow: 0 0 8px rgba(${PINK_RGB}, 0.5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  /* Same glow-room trick as TitleText — keep the ellipsis clip past the 8px
     glow radius so the shadow isn't boxed. */
  padding: 0.625rem;
  margin: -0.625rem;
`;

export const RoomSub = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const RoomActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
`;

export const MobileBackBtn = styled.button`
  display: none;
  width: 2rem;
  height: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  background: rgba(${PINK_RGB}, 0.08);
  color: ${PINK};
  cursor: pointer;

  @media (max-width: ${MOBILE_BREAK}px) { display: inline-flex; }
`;

export const RoomBody = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  position: relative;

  --lk-bg: var(--t-bg);
  --lk-fg: var(--t-text);
`;

export const EmptyRoomPad = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem;
  text-align: center;
  color: var(--t-textMuted);

  svg { opacity: 0.6; }
`;

export const EmptyLine = styled.p`
  font-size: 0.875rem;
  margin: 0;
  max-width: 20rem;
`;

export const ErrorPad = styled.div`
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: #f87171;
  text-align: center;
  border-top: 1px solid rgba(${rgb.red}, 0.2);
`;
