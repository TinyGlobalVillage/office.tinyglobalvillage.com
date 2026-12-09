// CliTerminal's styles — moved out of CliTerminal.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css, keyframes } from "styled-components";
import { colors, rgb } from "../theme";

// ── Animations ────────────────────────────────────────────────────────────────
export const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

// ── Styled components ─────────────────────────────────────────────────────────

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  /* Above DashboardPageModal (z-index 90) so the terminal can overlay the
     popout modal — required when the >_terminal button inside the embedded
     iframe postMessages to the parent. */
  z-index: 100;
`;

export const ToggleButton = styled.button<{ $running: boolean }>`
  position: fixed;
  bottom: 24px;
  right: 24px;
  /* Above DashboardPageModal (z-index 90) so the floating Hide button is
     reachable while a popout modal is open. */
  z-index: 110;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  box-shadow: ${({ $running }) =>
    $running
      ? `0 0 16px rgba(${rgb.gold}, 0.6)`
      : `0 0 16px rgba(${rgb.pink}, 0.5)`};
  background: ${({ $running }) =>
    $running
      ? `linear-gradient(135deg, ${colors.gold}, #ff9900)`
      : `linear-gradient(135deg, ${colors.pink}, #7b2ff7)`};
  color: #000;
  border: none;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    transform: scale(1.05);
  }

  [data-theme="light"] & {
    color: #fff;
    box-shadow: ${({ $running }) =>
      $running
        ? `0 0 16px rgba(${rgb.gold}, 0.4)`
        : `0 0 16px rgba(${rgb.pink}, 0.35)`};
  }

  @media (max-width: 767px) {
    padding: 0;
    width: 44px;
    height: 44px;
    justify-content: center;
    gap: 0;
  }

  body[data-dashboard-modal="open"][data-dashboard-sidebar="hidden"] & {
    display: none;
  }

  body[data-editor-dock="open"] &,
  body[data-editor-dock="closed"] & {
    display: none;
  }
`;

export const ToggleIcon = styled.span`
  font-family: monospace;
  font-size: 14px;
`;

export const ToggleLabel = styled.span`
  @media (max-width: 767px) {
    display: none;
  }
`;

export const ToggleBadgeWrap = styled.span`
  @media (max-width: 767px) {
    display: none;
  }
`;

export const LineBadge = styled.span`
  background: rgba(255, 255, 255, 0.2);
  border-radius: 9999px;
  padding: 2px 6px;
  font-size: 10px;
`;

export const PanelContainer = styled.div`
  position: relative;
  background: rgba(4, 5, 8, 0.98);

  [data-theme="light"] & {
    background: var(--t-bg);
  }
`;

export const ResizeHandleBottom = styled.div`
  flex-shrink: 0;
  height: 6px;
  width: 100%;
  cursor: row-resize;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const ResizeBar = styled.div<{ $orientation: "h" | "v" }>`
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.15);
  transition: background 0.15s;

  ${({ $orientation }) =>
    $orientation === "h"
      ? css`width: 48px; height: 2px;`
      : css`height: 48px; width: 2px;`}

  ${ResizeHandleBottom}:hover &,
  *:hover > & {
    background: rgba(${rgb.pink}, 0.6);
  }

  [data-theme="light"] & {
    background: var(--t-border);
  }
`;

export const ResizeHandleSide = styled.div<{ $side: "left" | "right" }>`
  position: absolute;
  ${({ $side }) => ($side === "left" ? "left: 0;" : "right: 0;")}
  top: 0;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const FloatEdge = styled.div<{ $cursor: string; $inset: string }>`
  position: absolute;
  ${({ $inset }) => $inset}
  cursor: ${({ $cursor }) => $cursor};
  z-index: 10;
`;

export const FloatCorner = styled.div<{ $cursor: string; $pos: string }>`
  position: absolute;
  ${({ $pos }) => $pos}
  width: 12px;
  height: 12px;
  cursor: ${({ $cursor }) => $cursor};
  z-index: 20;
`;

export const FloatTitleBar = styled.div`
  flex-shrink: 0;
  height: 24px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 8px;
  cursor: move;
  user-select: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const FloatTitleText = styled.span`
  font-size: 9px;
  font-family: monospace;
  letter-spacing: 0.1em;
  color: rgba(${rgb.pink}, 0.35);

  [data-theme="light"] & {
    color: ${colors.pink};
  }
`;

export const FloatTitleHint = styled.span`
  font-size: 9px;
  color: rgba(255, 255, 255, 0.1);

  [data-theme="light"] & {
    color: var(--t-textGhost);
  }
`;

export const TabBar = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  flex-shrink: 0;
  overflow-x: auto;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const TabBarPrefix = styled.span`
  font-size: 10px;
  font-family: monospace;
  color: rgba(255, 255, 255, 0.3);
  flex-shrink: 0;
  margin-right: 4px;

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const TabPill = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  background: ${({ $active }) =>
    $active ? `rgba(${rgb.pink}, 0.15)` : "transparent"};
  border: 1px solid
    ${({ $active }) =>
      $active ? `rgba(${rgb.pink}, 0.35)` : "rgba(255, 255, 255, 0.07)"};
  border-radius: 6px;
  padding: 2px 6px;

  [data-theme="light"] & {
    background: ${({ $active }) =>
      $active ? `rgba(${rgb.pink}, 0.1)` : "transparent"};
    border-color: ${({ $active }) =>
      $active ? colors.pink : "var(--t-border)"};
  }
`;

export const TabButton = styled.button<{ $active: boolean }>`
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  color: ${({ $active }) =>
    $active ? colors.pink : "rgba(255, 255, 255, 0.3)"};

  [data-theme="light"] & {
    color: ${({ $active }) =>
      $active ? colors.pink : "var(--t-textMuted)"};
  }
`;

export const TabLineCount = styled.span`
  margin-left: 4px;
  opacity: 0.5;
`;

export const TabCloseBtn = styled.button`
  font-size: 9px;
  color: rgba(255, 255, 255, 0.2);
  background: none;
  border: none;
  cursor: pointer;
  margin-left: 2px;
  transition: color 0.15s;

  &:hover {
    color: ${colors.red};
  }

  [data-theme="light"] & {
    color: var(--t-textGhost);
    &:hover {
      color: ${colors.red};
    }
  }
`;

export const AddTabBtn = styled.button`
  flex-shrink: 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.25);
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 4px;
  padding: 2px 6px;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: ${colors.cyan};
  }

  [data-theme="light"] & {
    color: var(--t-textGhost);
    border-color: var(--t-border);
    &:hover {
      color: ${colors.cyan};
    }
  }
`;

export const Divider = styled.div<{ $h?: number }>`
  width: 1px;
  height: ${({ $h }) => $h ?? 16}px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0 4px;
  flex-shrink: 0;

  [data-theme="light"] & {
    background: var(--t-border);
  }
`;

export const ModeButton = styled.button<{ $active: boolean; $claude?: boolean }>`
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.15s;
  background: ${({ $active, $claude }) =>
    $active
      ? $claude
        ? "rgba(139, 92, 246, 0.2)"
        : "rgba(0, 191, 255, 0.15)"
      : "transparent"};
  border: 1px solid
    ${({ $active, $claude }) =>
      $active
        ? $claude
          ? "rgba(139, 92, 246, 0.5)"
          : "rgba(0, 191, 255, 0.3)"
        : "rgba(255, 255, 255, 0.07)"};
  color: ${({ $active, $claude }) =>
    $active
      ? $claude
        ? "#a78bfa"
        : "#00bfff"
      : "rgba(255, 255, 255, 0.25)"};

  [data-theme="light"] & {
    color: ${({ $active, $claude }) =>
      $active
        ? $claude
          ? "#7c3aed"
          : colors.cyan
        : "var(--t-textMuted)"};
    border-color: ${({ $active, $claude }) =>
      $active
        ? $claude
          ? "#7c3aed"
          : colors.cyan
        : "var(--t-border)"};
    background: ${({ $active, $claude }) =>
      $active
        ? $claude
          ? "rgba(139, 92, 246, 0.08)"
          : "rgba(0, 212, 255, 0.08)"
        : "transparent"};
  }
`;

export const KillButton = styled.button`
  font-size: 12px;
  font-family: monospace;
  color: ${colors.red};
  background: none;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  margin-right: 4px;

  &:hover {
    color: #ff6b6b;
  }
`;

export const ClearButton = styled.button`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.25);
  background: none;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  margin-right: 4px;
  transition: color 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
  }

  [data-theme="light"] & {
    color: var(--t-textMuted);
    &:hover {
      color: var(--t-text);
    }
  }
`;

export const PosButton = styled.button<{ $active: boolean }>`
  flex-shrink: 0;
  font-size: 11px;
  padding: 2px 4px;
  border-radius: 4px;
  background: ${({ $active }) =>
    $active ? `rgba(${rgb.pink}, 0.12)` : "transparent"};
  color: ${({ $active }) =>
    $active ? colors.pink : "rgba(255, 255, 255, 0.2)"};
  border: none;
  cursor: pointer;
  transition: all 0.15s;

  [data-theme="light"] & {
    color: ${({ $active }) =>
      $active ? colors.pink : "var(--t-textMuted)"};
  }
`;

export const PopoutButton = styled.button`
  flex-shrink: 0;
  font-size: 11px;
  padding: 2px 4px;
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.2);
  background: none;
  border: none;
  cursor: pointer;
  margin-left: 2px;
  transition: color 0.15s;

  &:hover {
    color: ${colors.cyan};
  }

  [data-theme="light"] & {
    color: var(--t-textMuted);
    &:hover {
      color: ${colors.cyan};
    }
  }
`;

export const MinimizeButton = styled.button`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.25);
  background: none;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
  }

  [data-theme="light"] & {
    color: var(--t-textMuted);
    &:hover {
      color: var(--t-text);
    }
  }
`;

export const LogControls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  flex-shrink: 0;
  flex-wrap: wrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const LogLabel = styled.span`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const LogSelect = styled.select`
  font-size: 12px;
  font-family: monospace;
  border-radius: 4px;
  padding: 4px 8px;
  outline: none;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 191, 255, 0.2);
  color: #d4d4d4;

  [data-theme="light"] & {
    background: var(--t-inputBg);
    border-color: var(--t-border);
    color: var(--t-text);
  }
`;

export const LogInfo = styled.span`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const LogLoading = styled.span`
  font-size: 10px;
  color: rgba(${rgb.gold}, 0.7);
  animation: ${pulse} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
`;

export const LogPageBtn = styled.button`
  font-size: 10px;
  padding: 2px 8px;
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.4);
  background: none;
  border: 1px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: ${colors.cyan};
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  [data-theme="light"] & {
    color: var(--t-textMuted);
    border-color: var(--t-border);
    &:hover:not(:disabled) {
      color: ${colors.cyan};
    }
  }
`;

export const OutputArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px;
  font-family: monospace;
  font-size: 12px;
  line-height: 1.65;
  scrollbar-width: thin;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const EmptyHint = styled.span`
  color: rgba(255, 255, 255, 0.2);

  [data-theme="light"] & {
    color: var(--t-textGhost);
  }
`;

export const ClaudeEmptyWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: rgba(255, 255, 255, 0.2);

  [data-theme="light"] & {
    color: var(--t-textGhost);
  }
`;

export const ClaudeEmptyIcon = styled.span`
  font-size: 16px;
`;

export const ClaudeEmptyContext = styled.p`
  font-size: 10px;
`;

export const ClaudeRow = styled.div<{ $user: boolean }>`
  margin-bottom: 12px;
  ${({ $user }) => $user && "display: flex; justify-content: flex-end;"}
`;

export const ClaudeUserBubble = styled.div`
  max-width: 85%;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  background: rgba(139, 92, 246, 0.2);
  border: 1px solid rgba(139, 92, 246, 0.3);
  color: #e2d9f3;

  [data-theme="light"] & {
    background: rgba(139, 92, 246, 0.08);
    border-color: rgba(139, 92, 246, 0.25);
    color: #4c1d95;
  }
`;

export const ClaudeAssistantWrap = styled.div`
  font-size: 11px;
  line-height: 1.625;
  color: #d4d4d4;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const ClaudeLabel = styled.span`
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.05em;
  margin-right: 8px;
  color: #a78bfa;

  [data-theme="light"] & {
    color: #7c3aed;
  }
`;

export const ClaudeCursor = styled.span`
  display: inline-block;
  margin-left: 2px;
  animation: ${pulse} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  color: #a78bfa;

  [data-theme="light"] & {
    color: #7c3aed;
  }
`;

export const ClearConvoBtn = styled.button`
  font-size: 9px;
  color: rgba(255, 255, 255, 0.15);
  background: none;
  border: none;
  cursor: pointer;
  margin-top: 4px;
  transition: color 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.4);
  }

  [data-theme="light"] & {
    color: var(--t-textGhost);
    &:hover {
      color: var(--t-textMuted);
    }
  }
`;

export const LogLine = styled.div`
  color: rgba(255, 255, 255, 0.5);
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.375;

  [data-theme="light"] & {
    color: var(--t-textMuted);
  }
`;

export const RunningCursor = styled.span`
  display: inline-block;
  margin-top: 4px;
  color: ${colors.gold};
`;

export const InputBar = styled.form<{ $claude: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  flex-shrink: 0;
  border-top: 1px solid
    ${({ $claude }) =>
      $claude ? "rgba(139, 92, 246, 0.15)" : "rgba(255, 255, 255, 0.06)"};

  [data-theme="light"] & {
    border-top-color: var(--t-border);
  }
`;

export const ShellPrompt = styled.span`
  font-family: monospace;
  font-size: 12px;
  flex-shrink: 0;
  color: #4ade80;

  [data-theme="light"] & {
    color: ${colors.green};
  }
`;

export const ClaudePrompt = styled.span`
  font-family: monospace;
  font-size: 12px;
  flex-shrink: 0;
  color: #a78bfa;

  [data-theme="light"] & {
    color: #7c3aed;
  }
`;

export const CommandInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  font-family: monospace;
  font-size: 12px;
  color: #fff;
  border: none;

  &::placeholder {
    color: rgba(255, 255, 255, 0.2);
  }

  &:disabled {
    opacity: 0.4;
  }

  [data-theme="light"] & {
    color: var(--t-text);
    &::placeholder {
      color: var(--t-textGhost);
    }
  }
`;

export const SubmitBtn = styled.button<{ $claude: boolean }>`
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  background: ${({ $claude }) =>
    $claude ? "rgba(139, 92, 246, 0.15)" : "rgba(74, 222, 128, 0.12)"};
  border: 1px solid
    ${({ $claude }) =>
      $claude ? "rgba(139, 92, 246, 0.4)" : "rgba(74, 222, 128, 0.3)"};
  color: ${({ $claude }) => ($claude ? "#a78bfa" : "#4ade80")};

  &:disabled {
    opacity: 0.2;
    cursor: default;
  }

  [data-theme="light"] & {
    color: ${({ $claude }) => ($claude ? "#7c3aed" : colors.green)};
    border-color: ${({ $claude }) =>
      $claude ? "#7c3aed" : colors.green};
    background: ${({ $claude }) =>
      $claude ? "rgba(139, 92, 246, 0.08)" : `rgba(${rgb.green}, 0.08)`};
  }
`;

// ── Markdown sub-components ───────────────────────────────────────────────────

export const MdCodeBlock = styled.pre`
  margin: 8px 0;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 10px;
  overflow-x: auto;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #d4d4d4;

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: var(--t-border);
    color: var(--t-text);
  }
`;

export const MdCodeLang = styled.div`
  font-size: 9px;
  color: rgba(255, 255, 255, 0.3);
  margin-bottom: 4px;
  font-weight: 700;
  text-transform: uppercase;

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const MdInlineCode = styled.code`
  padding: 0 4px;
  border-radius: 4px;
  font-size: 10px;
  background: rgba(0, 0, 0, 0.35);
  color: #f7b700;

  [data-theme="light"] & {
    background: var(--t-surface);
    color: #b45309;
  }
`;

export const MdBold = styled.strong`
  color: #fff;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const Spacer = styled.div`
  flex: 1;
`;
