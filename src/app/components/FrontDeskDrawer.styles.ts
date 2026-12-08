// FrontDeskDrawer's styles — moved out of FrontDeskDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../theme";
import { DrawerPanel, DrawerHeader, DrawerTab, DrawerResizeHandle, PanelIconBtn } from "../styled";

// ── Styled ───────────────────────────────────────────────────────

export const SideTab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "gold",
}))<{ $openOffset: number; $open: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right" : "left")}: ${(p) => p.$openOffset}px;
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s;

  @media (max-width: 768px) {
    ${(p) => (p.$open ? "display: none;" : "")}
  }
`;

export const Panel = styled(DrawerPanel)<{ $fs?: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  max-width: ${(p) => (p.$fs ? "100vw" : "85vw")};

  /* The base DrawerPanel bakes 40px of tab-rail clearance onto the ANCHOR edge
     only; the far edge gets none, so the Front Desk view hugs the non-anchored
     side. Mirror that 40px onto the far edge too so the whole view sits
     symmetrically inside the drawer (Gio 2026-07-04). */
  ${(p) => (p.$anchor === "right" ? "padding-left: 40px;" : "padding-right: 40px;")}

  /* Amber-neon scrollbars for the whole Front Desk view — overrides the app's
     global cyan/pink scrollbar (globals.css) so every scrollable tab matches
     the drawer's gold accent (Gio 2026-07-04). Webkit-only, matching the app's
     scrollbar convention: keeps the global 6px width, just recolours to gold.
     (Deliberately no scrollbar-color: it would force Chromium's wider standard
     renderer and lose the 6px width.) */
  & ::-webkit-scrollbar-track {
    background: rgba(${rgb.gold}, 0.06);
  }
  & ::-webkit-scrollbar-thumb {
    background: rgba(${rgb.gold}, 0.55);
    border-radius: 3px;
    box-shadow: 0 0 6px rgba(${rgb.gold}, 0.45);
  }
  & ::-webkit-scrollbar-thumb:hover {
    background: #f7b700;
    box-shadow: 0 0 8px rgba(${rgb.gold}, 0.7);
  }

  ${(p) => (p.$anchor === "right"
    ? `border-left: ${p.$fs ? "none" : `1px solid rgba(${rgb.gold}, 0.18)`};`
    : `border-right: ${p.$fs ? "none" : `1px solid rgba(${rgb.gold}, 0.18)`};`)}

  [data-theme="light"] & {
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${rgb.gold}, 0.1);
  }
`;

export const Header = styled(DrawerHeader)`
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.15);
`;

export const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: auto;
`;

export const ControlBtn = styled(PanelIconBtn)`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(${rgb.gold}, 0.14);
  border: 1px solid rgba(${rgb.gold}, 0.45);
  color: #f7b700;
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.5);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }

  @media (max-width: 768px) {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1.1875rem;
    border-radius: 0.625rem;
  }
`;

export const ZoomLabel = styled.button`
  font-size: 0.6875rem;
  font-weight: 800;
  font-family: var(--font-geist-mono), monospace;
  padding: 0 0.5rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.14);
  border: 1px solid rgba(${rgb.gold}, 0.45);
  color: #f7b700;
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.7);
  cursor: pointer;
  min-width: 44px;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.gold}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.gold}, 0.5);
  }

  [data-theme="light"] & { text-shadow: none; }
`;

export const Separator = styled.div`
  width: 1px;
  height: 1.25rem;
  margin: 0 0.375rem;
  background: rgba(${rgb.gold}, 0.3);
`;

// Desktop-only inline zoom trio — hidden on mobile; replaced by ZoomDDM below.
export const ZoomTrio = styled.div`
  display: contents;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const ZoomDDMWrap = styled.div`
  position: relative;
  display: none;
  flex-shrink: 0;

  @media (max-width: 768px) {
    display: block;
  }
`;

export const ZoomDDMTrigger = styled.button<{ $open: boolean }>`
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
  background: ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.28)` : `rgba(${rgb.gold}, 0.14)`)};
  border: 1px solid rgba(${rgb.gold}, ${(p) => (p.$open ? 0.6 : 0.45)});
  color: #f7b700;
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.7);

  [data-theme="light"] & { text-shadow: none; }
`;

export const ZoomDDMArrow = styled.span<{ $open: boolean }>`
  font-size: 9px;
  transition: transform 0.2s;
  transform: ${(p) => (p.$open ? "rotate(180deg)" : "rotate(0deg)")};
  opacity: 0.8;
`;

export const ZoomDDMPanel = styled.div`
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
  border: 1px solid rgba(${rgb.gold}, 0.4);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65), 0 0 20px rgba(${rgb.gold}, 0.25);
`;

export const ZoomDDMItem = styled.button<{ $disabled?: boolean }>`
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
  color: #f7b700;

  & + & {
    border-top: 1px solid rgba(${rgb.gold}, 0.18);
  }

  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.12);
  }
`;

export const ZoomDDMGlyph = styled.span`
  font-size: 1rem;
  font-weight: 900;
  min-width: 1rem;
  text-align: center;
`;

export const TabBar = styled.div`
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 0;
  padding: 0 0.5rem;
  border-radius: 0.5rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.15);
  background: rgba(${rgb.gold}, 0.035);
`;

export const TabBtn = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 0.85rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${(p) => (p.$active ? "#f7b700" : "var(--t-textGhost)")};
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.14)` : "transparent")};
  border: none;
  border-bottom: 2px solid ${(p) => (p.$active ? "#f7b700" : "transparent")};
  text-shadow: ${(p) => (p.$active ? `0 0 6px rgba(${rgb.gold}, 0.55)` : "none")};
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;

  &:hover {
    color: #f7b700;
    background: rgba(${rgb.gold}, 0.08);
  }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }
`;

export const ContentWrap = styled.div`
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

/* Front-Desk-only symmetric gutter (operator spec 2026-07-03): 0.75rem of
   mirrored side air normally; 2.25rem in fullscreen — the dashboard's knob
   clearance (28px pill + 8px) — since that's the only mode where the
   viewport-edge drawer knobs can overlap this drawer's content. */
export const Gutter = styled.div<{ $fs: boolean }>`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0 ${(p) => (p.$fs ? "2.25rem" : "0.75rem")};
`;

export const Resize = styled(DrawerResizeHandle).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $accent: "gold",
  $anchor: p.$anchor,
}))<{ $anchor: "left" | "right" }>``;
