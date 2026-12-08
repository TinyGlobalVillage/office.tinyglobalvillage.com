// EmailClient's styles — moved out of EmailClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ------------------------------------------------------------------ */
/*  Styled                                                             */
/* ------------------------------------------------------------------ */

export const Root = styled.div<{ $zoom: number }>`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-size: ${(p) => p.$zoom * 100}%;
  background: var(--t-bg, #060810);
  color: var(--t-text, rgba(255, 255, 255, 0.85));
`;

export const SwitcherBar = styled.div`
  flex-shrink: 0;
`;

/* --- Mobile layout --- */

export const MobileWrap = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  @media (min-width: 640px) {
    display: none;
  }
`;

export const MobilePane = styled.div`
  flex: 1;
  overflow: hidden;
`;

export const MobileTabBar = styled.div`
  flex-shrink: 0;
  display: flex;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: var(--t-bg, rgba(6, 8, 16, 0.95));

  [data-theme="light"] & {
    border-top-color: var(--t-border);
    background: var(--t-bg);
  }
`;

export const MobileTab = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 10px 0;
  font-size: 10px;
  font-weight: 600;
  text-align: center;
  transition: all 0.15s;
  background: none;
  border: none;
  cursor: pointer;
  color: ${(p) => (p.$active ? colors.cyan : "rgba(255, 255, 255, 0.3)")};
  border-top: 2px solid ${(p) => (p.$active ? colors.cyan : "transparent")};

  [data-theme="light"] & {
    color: ${(p) => (p.$active ? colors.cyan : "var(--t-textFaint)")};
  }
`;

/* --- Desktop layout --- */

export const DesktopWrap = styled.div`
  flex: 1;
  display: none;
  overflow: hidden;

  @media (min-width: 640px) {
    display: flex;
  }
`;

export const MailboxCol = styled.div`
  flex-shrink: 0;
  overflow-y: auto;
  border-right: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-right-color: var(--t-border);
  }
`;

export const ListCol = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-right-color: var(--t-border);
  }
`;

export const PreviewCol = styled.div`
  flex: 1;
  overflow: hidden;
`;

export const HorizontalTop = styled.div`
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const HorizontalBottom = styled.div`
  flex: 1;
  overflow: hidden;
`;

/* --- DragHandle --- */

export const DragHandleBar = styled.div<{ $dir: "vertical" | "horizontal" }>`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${(p) => (p.$dir === "vertical" ? "col-resize" : "row-resize")};
  user-select: none;
  width: ${(p) => (p.$dir === "vertical" ? "6px" : "auto")};
  height: ${(p) => (p.$dir === "horizontal" ? "6px" : "auto")};
  background: transparent;
  transition: background 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.08);
  }

  &:active {
    background: rgba(${rgb.cyan}, 0.15);
  }
`;

export const DragDot = styled.div<{ $dir: "vertical" | "horizontal" }>`
  width: ${(p) => (p.$dir === "vertical" ? "2px" : "16px")};
  height: ${(p) => (p.$dir === "vertical" ? "16px" : "2px")};
  border-radius: 1px;
  background: rgba(255, 255, 255, 0.15);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.15);
  }
`;

/* --- Error / retry --- */

export const ErrorBlock = styled.div`
  padding: 16px;
  text-align: center;
`;

export const ErrorMsg = styled.div`
  font-size: 12px;
  margin-bottom: 8px;
  color: rgba(${rgb.red}, 0.8);

  [data-theme="light"] & {
    color: ${colors.red};
  }
`;

export const RetryBtn = styled.button`
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.12);
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  color: ${colors.cyan};
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.2);
  }
`;

export const ComposeFloatBtn = styled.button`
  position: fixed;
  bottom: 72px;
  right: 16px;
  z-index: 40;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.2);
  border: 1px solid rgba(${rgb.cyan}, 0.4);
  color: ${colors.cyan};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.3);
  }

  @media (min-width: 640px) {
    display: none;
  }

  [data-theme="light"] & {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  }
`;

export const SettingsBtn = styled.button`
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.4);
  transition: all 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: var(--t-border);
    color: var(--t-textMuted);
    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
`;

export const DesktopComposeBtn = styled.button`
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.15);
  border: 1px solid rgba(${rgb.cyan}, 0.35);
  color: ${colors.cyan};
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.25);
  }
`;

export const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;
