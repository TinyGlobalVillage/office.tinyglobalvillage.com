// InboxDrawer's styles — moved out of InboxDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../theme";
import { DrawerPanel, DrawerHeader, DrawerTab, DrawerResizeHandle, PanelIconBtn } from "../styled";

// ── Styled ───────────────────────────────────────────────────────

export const SideTab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "cyan",
}))<{ $openOffset: string; $open: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right" : "left")}: ${(p) => p.$openOffset};
  z-index: 62;
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s;
  backdrop-filter: ${(p) => (p.$open ? "none" : "blur(8px)")};

  @media (max-width: 768px) {
    ${(p) => (p.$anchor === "right"
      ? `right: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`
      : `left: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`)}
    ${(p) => (p.$open ? "display: none;" : "")}
  }
`;

export const Panel = styled(DrawerPanel)<{ $fs?: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  max-width: ${(p) => (p.$fs ? "100vw" : "85vw")};
  ${(p) => (p.$anchor === "right"
    ? `border-left: ${p.$fs ? "none" : `1px solid rgba(${rgb.cyan}, 0.18)`};`
    : `border-right: ${p.$fs ? "none" : `1px solid rgba(${rgb.cyan}, 0.18)`};`)}

  [data-theme="light"] & {
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${rgb.cyan}, 0.1);
  }
`;

export const Header = styled(DrawerHeader)`
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(${rgb.cyan}, 0.15);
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
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  color: #00bfff;
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.cyan}, 0.5);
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
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  color: #00bfff;
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.7);
  cursor: pointer;
  min-width: 44px;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.cyan}, 0.5);
  }

  [data-theme="light"] & { text-shadow: none; }
`;

export const Separator = styled.div`
  width: 1px;
  height: 1.25rem;
  margin: 0 0.375rem;
  background: rgba(${rgb.cyan}, 0.3);
`;

export const ContentWrap = styled.div`
  flex: 1;
  overflow: hidden;
`;

export const Resize = styled(DrawerResizeHandle).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $accent: "cyan",
  $anchor: p.$anchor,
}))<{ $anchor: "left" | "right" }>``;
