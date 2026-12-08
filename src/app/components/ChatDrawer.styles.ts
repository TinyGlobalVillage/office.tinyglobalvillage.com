// ChatDrawer's styles — moved out of ChatDrawer.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../theme";
import { DrawerPanel, DrawerHeader, DrawerTab, DrawerResizeHandle, PanelIconBtn } from "../styled";
import { ChatIcon } from "./icons";

export function hexToRgb(hex: string): string {
  const c = hex.replace("#", "");
  return `${parseInt(c.slice(0,2),16)},${parseInt(c.slice(2,4),16)},${parseInt(c.slice(4,6),16)}`;
}

// ── Styled: shared across sub-components ──────────────────────────────────────

export const SideTab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "green",
}))<{ $openOffset: string; $open: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right" : "left")}: ${(p) => p.$openOffset};
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s, box-shadow 0.2s;
  backdrop-filter: ${(p) => (p.$open ? "none" : "blur(8px)")};

  @media (max-width: 768px) {
    ${(p) => (p.$anchor === "right"
      ? `right: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`
      : `left: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`)}
    ${(p) => (p.$open ? "display: none;" : "")}
  }
`;

export const UnreadBadge = styled.span`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 7px;
  font-weight: 700;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  top: -6px;
  right: -6px;
  background: ${colors.cyan};
  color: #060810;
`;

export const Panel = styled(DrawerPanel)<{ $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  max-width: 85vw;
  ${(p) => (p.$anchor === "right"
    ? `border-left: 1px solid rgba(${rgb.green}, 0.18);`
    : `border-right: 1px solid rgba(${rgb.green}, 0.18);`)}

  [data-theme="light"] & {
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${rgb.green}, 0.1);
  }
`;

export const Header = styled(DrawerHeader)`
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
`;

export const ControlBtn = styled(PanelIconBtn)`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(${rgb.green}, 0.14);
  border: 1px solid rgba(${rgb.green}, 0.45);
  color: #4ade80;
  text-shadow: 0 0 6px rgba(${rgb.green}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.green}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.5);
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
    svg { width: 16px; height: 16px; }
  }
`;

export const TitleWrap = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const TitleText = styled.span<{ $color?: string }>`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${(p) => p.$color || colors.green};
  ${(p) => !p.$color ? `text-shadow: 0 0 8px rgba(${rgb.green}, 0.9), 0 0 20px rgba(${rgb.green}, 0.55);` : ""}

  [data-theme="light"] & {
    text-shadow: none;
  }
`;

export const TitleChatIcon = styled(ChatIcon)`
  color: ${colors.green};
  filter: drop-shadow(0 0 6px rgba(${rgb.green}, 0.8));

  [data-theme="light"] & {
    filter: none;
  }
`;

export const DmTag = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
`;

export const GroupManageBtn = styled.button`
  display: inline-flex; align-items: center; gap: 0.2rem;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: rgba(${rgb.green}, 0.12);
  border: 1px solid rgba(${rgb.green}, 0.35);
  color: ${colors.green};
  font-size: 0.625rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: rgba(${rgb.green}, 0.22); box-shadow: 0 0 6px rgba(${rgb.green}, 0.3); }
`;

export const AvatarChips = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
  position: relative;
`;

export const OnlineOverflowBtn = styled.button<{ $open?: boolean }>`
  height: 2.125rem;
  padding: 0 0.625rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.3125rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => (p.$open ? `rgba(${rgb.green}, 0.28)` : `rgba(${rgb.green}, 0.14)`)};
  border: 1px solid rgba(${rgb.green}, 0.45);
  color: ${colors.green};

  &:hover { background: rgba(${rgb.green}, 0.28); box-shadow: 0 0 10px rgba(${rgb.green}, 0.5); }

  @media (max-width: 768px) {
    height: 2.75rem;
    padding: 0 0.75rem;
    border-radius: 0.625rem;
    font-size: 0.875rem;
  }
`;

export const OnlineOverflowMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border-radius: 0.75rem;
  padding: 0.5rem;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 6px 22px rgba(0,0,0,0.38);
  z-index: 220;
  min-width: 180px;
`;

export const OnlineOverflowItem = styled.button<{ $accent?: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border: none;
  border-radius: 0.5rem;
  background: transparent;
  cursor: pointer;
  font-size: 0.6875rem;
  color: var(--t-text);
  text-align: left;
  transition: background 0.12s, color 0.12s;

  &:hover {
    background: ${(p) => (p.$accent ? `${p.$accent}18` : `rgba(${rgb.green}, 0.12)`)};
    color: ${(p) => p.$accent ?? colors.green};
  }
`;

export const OnlinePresenceDot = styled.span<{ $online?: boolean }>`
  position: absolute;
  bottom: -1px;
  right: -1px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.5px solid var(--t-surface);
  background: ${(p) => (p.$online ? colors.green : "var(--t-textGhost)")};
  box-shadow: ${(p) => (p.$online ? `0 0 4px ${colors.green}` : "none")};
`;

export const Resize = styled(DrawerResizeHandle).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $accent: "green",
  $anchor: p.$anchor,
}))<{ $anchor: "left" | "right" }>``;

export const MsgScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  scrollbar-width: thin;
  scrollbar-color: rgba(${rgb.green}, 0.45) transparent;

  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(${rgb.green}, 0.35);
    border-radius: 4px;
    box-shadow: 0 0 6px rgba(${rgb.green}, 0.4) inset;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(${rgb.green}, 0.6);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.6) inset;
  }

  [data-theme="light"] & {
    scrollbar-color: rgba(${rgb.green}, 0.55) transparent;

    &::-webkit-scrollbar-thumb {
      background: rgba(${rgb.green}, 0.5);
      box-shadow: none;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: rgba(${rgb.green}, 0.7);
      box-shadow: none;
    }
  }
`;

export const EmptyChat = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 0.75rem;
  color: var(--t-textGhost);
`;

export const EmptyIcon = styled.span`
  font-size: 2.5rem;
`;

export const EmptyText = styled.p`
  font-size: 0.75rem;
`;

export const DayDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.25rem;
  margin: 0.25rem 0;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--t-border);
  }
`;

export const DayDividerLabel = styled.span`
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--t-textMuted);
  background: rgba(${rgb.green}, 0.06);
  padding: 0.2rem 0.625rem;
  border-radius: 999px;
  border: 1px solid rgba(${rgb.green}, 0.18);
  white-space: nowrap;
`;

export const InputArea = styled.div`
  flex-shrink: 0;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border-top: 1px solid var(--t-border);
`;

export const conversionPulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(${rgb.green}, 0.45); }
  50%      { box-shadow: 0 0 14px 2px rgba(${rgb.green}, 0.55); }
`;

export const ConversionStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const ConversionStrip = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0.55rem;
  border-radius: 0.75rem;
  background: color-mix(in srgb, ${(p) => p.$accent} 10%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 36%, transparent);
  animation: ${conversionPulse} 1.6s ease-in-out 2;
`;

export const ConversionThumb = styled.img`
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
`;

export const ConversionThumbPlaceholder = styled.div`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  border-radius: 6px;
  background: rgba(0,0,0,0.35);
  flex-shrink: 0;
`;

export const ConversionMeta = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
`;

export const ConversionName = styled.span`
  font-size: 0.75rem;
  color: var(--t-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ConversionStatus = styled.span<{ $accent?: string; $error?: boolean }>`
  font-size: 0.6875rem;
  color: ${(p) => p.$error ? "#ef4444" : (p.$accent ?? "var(--t-textMuted)")};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ConversionProgressWrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

export const ConversionProgressBar = styled.div<{ $pct: number }>`
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: rgba(${rgb.green}, 0.18);
  position: relative;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    width: ${(p) => Math.max(4, Math.min(100, p.$pct))}%;
    background: linear-gradient(90deg, rgba(${rgb.green}, 0.6), ${colors.green});
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.55);
  }
`;

export const ConversionProgressPct = styled.span`
  font-size: 0.6875rem;
  color: ${colors.green};
  min-width: 2.5rem;
  text-align: right;
`;

export const ConversionSendBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.green}, 0.14);
  border: 1px solid rgba(${rgb.green}, 0.45);
  color: ${colors.green};
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.green}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.5);
  }
  &:active { transform: scale(0.94); }
`;

export const ConversionCancelWrap = styled.span`
  display: inline-flex;
  align-items: center;
`;

export const FilePreview = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  border-radius: 0.75rem;
  background: rgba(${rgb.cyan}, 0.08);
  border: 1px solid rgba(${rgb.cyan}, 0.25);

  [data-theme="light"] & {
    background: rgba(${rgb.cyan}, 0.04);
    border-color: rgba(${rgb.cyan}, 0.15);
  }
`;

export const FilePreviewName = styled.span`
  font-size: 0.75rem;
  color: ${colors.cyan};
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const FilePreviewSize = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
`;

export const FilePreviewClose = styled.button`
  font-size: 0.5625rem;
  background: none;
  border: none;
  color: var(--t-textGhost);
  cursor: pointer;
  &:hover { color: #f87171; }
`;

export const CloseBtn = styled.button`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.2);
  color: ${colors.green};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.15);
    box-shadow: 0 0 14px rgba(${rgb.green}, 0.6);
  }
`;

export const ThumbPreview = styled.div`
  position: relative;
  display: inline-flex;
  align-items: flex-start;
`;

export const ThumbImg = styled.img`
  width: 60px;
  height: 45px;
  object-fit: cover;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  cursor: pointer;
`;

export const ThumbRemove = styled.button`
  position: absolute;
  top: -5px;
  right: -5px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #1a1a2e;
  border: 1px solid rgba(255,255,255,0.2);
  color: #f87171;
  font-size: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  line-height: 1;

  &:hover { background: #2a1a1a; }
`;

// ── FileLightbox ──────────────────────────────────────────────────────────────

export const LightboxOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 11000;
  background: rgba(0,0,0,0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.75rem;
`;

export const LightboxImg = styled.img<{ $scale: number }>`
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
  transform: scale(${(p) => p.$scale});
  transform-origin: center;
  transition: transform 0.15s;
  border-radius: 0.5rem;
`;

export const LightboxControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const LightboxBtn = styled.button`
  padding: 0.375rem 0.875rem;
  border-radius: 0.5rem;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: #fff;
  font-size: 0.75rem;
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.18); }
`;

export const LightboxScaleText = styled.span`
  font-size: 0.6875rem;
  color: rgba(255,255,255,0.6);
  min-width: 3rem;
  text-align: center;
`;

export const TypingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.25rem 0.25rem;
  justify-content: flex-start;
`;

export const TypingBubble = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 7px 11px;
  border-radius: 14px 14px 14px 4px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);

  &::before {
    content: "";
    position: absolute;
    bottom: -1px;
    left: -5px;
    width: 9px;
    height: 9px;
    background: var(--t-surface);
    border-left: 1px solid var(--t-border);
    border-bottom: 1px solid var(--t-border);
    border-bottom-left-radius: 3px;
    clip-path: polygon(0 0, 100% 100%, 100% 0);
  }
`;

export const TypingDot = styled.span<{ $delay: number }>`
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--t-textMuted);
  animation: typingBounce 1.2s ease-in-out ${(p) => p.$delay}s infinite;

  @keyframes typingBounce {
    0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
    40% { transform: translateY(-3px); opacity: 1; }
  }
`;

export const TypingText = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textGhost);
  font-style: italic;
`;

export const InputRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
`;

export const AttachBtn = styled.button`
  width: 2rem;
  height: 2rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.3);
  color: ${colors.green};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.14);
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.3);
  }

  [data-theme="light"] & {
    background: rgba(${rgb.green}, 0.05);
    border-color: rgba(${rgb.green}, 0.2);
  }
`;

export const AttachMenuAnchor = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const PickerAnchor = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const PickerBtn = styled.button`
  width: 2rem;
  height: 2rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.3);
  color: ${colors.green};
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.14);
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.35);
  }
`;

export const AttachMenuPopup = styled.div`
  position: absolute;
  bottom: calc(100% + 6px);
  left: 0;
  z-index: 220;
  min-width: 210px;
  padding: 0.3rem 0;
  border-radius: 10px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 10px 28px rgba(0,0,0,0.42);
`;

export const AttachMenuItem = styled.button<{ $disabled?: boolean }>`
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 0.5rem 0.8rem;
  font-size: 0.75rem;
  color: var(--t-text);
  cursor: ${(p) => (p.$disabled ? "default" : "pointer")};
  opacity: ${(p) => (p.$disabled ? 0.5 : 1)};
  display: flex;
  align-items: center;
  gap: 0.6rem;
  white-space: nowrap;
  &:hover {
    background: ${(p) => (p.$disabled ? "transparent" : `rgba(${rgb.cyan}, 0.12)`)};
    color: ${(p) => (p.$disabled ? "var(--t-text)" : colors.cyan)};
  }
`;

export const AttachMenuIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: ${colors.green};
`;

export const AttachMenuSoon = styled.span`
  font-size: 0.5rem;
  margin-left: auto;
  padding: 0.1rem 0.35rem;
  border-radius: 999px;
  background: var(--t-inputBg);
  color: var(--t-textGhost);
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

export const ChatTextarea = styled.textarea<{ $accent?: string }>`
  flex: 1 1 0;
  min-width: 100px;
  background: transparent;
  outline: none;
  color: var(--t-text);
  opacity: 0.8;
  resize: none;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid ${(p) => p.$accent ? `${p.$accent}44` : "var(--t-borderStrong)"};
  max-height: 80px;

  &::placeholder {
    color: var(--t-textGhost);
  }
`;

export const ComposerMoreBtn = styled.button<{ $open?: boolean }>`
  width: 2rem;
  height: 2rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(${rgb.green}, ${(p) => (p.$open ? 0.18 : 0.08)});
  border: 1px solid rgba(${rgb.green}, ${(p) => (p.$open ? 0.55 : 0.3)});
  color: ${colors.green};
  cursor: pointer;
  transition: all 0.15s;
  font-size: 1rem;
  line-height: 1;

  &:hover {
    background: rgba(${rgb.green}, 0.18);
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.35);
  }
`;

export const ComposerMoreAnchor = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const ComposerMorePopup = styled.div`
  position: absolute;
  bottom: calc(100% + 6px);
  left: 0;
  z-index: 220;
  min-width: 180px;
  padding: 0.3rem 0;
  border-radius: 10px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 10px 28px rgba(0,0,0,0.42);
  display: flex;
  flex-direction: column;
`;

export const ComposerMoreItem = styled.button`
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 0.5rem 0.8rem;
  font-size: 0.75rem;
  color: var(--t-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  white-space: nowrap;
  &:hover {
    background: rgba(${rgb.green}, 0.1);
    color: ${colors.green};
  }
`;

export const SendBtn = styled.button<{ $color?: string }>`
  width: 2rem;
  height: 2rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => p.$color ? `${p.$color}22` : `rgba(${rgb.green}, 0.15)`};
  border: 1px solid ${(p) => p.$color ? `${p.$color}55` : `rgba(${rgb.green}, 0.4)`};
  color: ${(p) => p.$color || colors.green};

  &:hover:not(:disabled) {
    box-shadow: 0 0 10px ${(p) => p.$color ? `${p.$color}55` : `rgba(${rgb.green}, 0.4)`};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

// ── Styled: Bubble ────────────────────────────────────────────────────────────

export const BubbleRow = styled.div<{ $isMe?: boolean }>`
  display: flex;
  gap: 0.5rem;
  flex-direction: ${(p) => (p.$isMe ? "row-reverse" : "row")};
`;

export const BubbleCol = styled.div<{ $isMe?: boolean }>`
  display: flex;
  flex-direction: column;
  max-width: 75%;
  align-items: ${(p) => (p.$isMe ? "flex-end" : "flex-start")};
`;

export const BubbleMeta = styled.div<{ $isMe?: boolean }>`
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.125rem;
  flex-direction: ${(p) => (p.$isMe ? "row-reverse" : "row")};
`;

export const BubbleName = styled.span<{ $color?: string }>`
  font-size: 0.625rem;
  font-weight: 700;
  color: ${(p) => p.$color || colors.pink};
`;

export const BubbleTime = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
`;

export const BubbleCard = styled.div<{ $isMe?: boolean; $accent?: string }>`
  position: relative;
  --tgv-reaction-bg: var(--t-surface);
  --tgv-reaction-ink: var(--t-text);
  border-radius: ${(p) => (p.$isMe ? "18px 4px 18px 18px" : "4px 18px 18px 18px")};
  padding: 0.5rem 0.75rem;
  background: ${(p) =>
    p.$isMe
      ? `rgba(${p.$accent ? hexToRgb(p.$accent) : rgb.pink}, 0.18)`
      : "var(--t-inputBg)"};
  border: 1px solid
    ${(p) =>
      p.$isMe
        ? `${p.$accent || colors.pink}44`
        : "var(--t-borderStrong)"};
  color: ${(p) => (p.$isMe ? "#fff" : "var(--t-text)")};
  opacity: ${(p) => (p.$isMe ? 1 : 0.8)};

  /* WhatsApp-style tail jutting from the outer top corner */
  &::before {
    content: "";
    position: absolute;
    top: -1px;
    ${(p) => (p.$isMe ? "right: -7px;" : "left: -7px;")}
    width: 0;
    height: 0;
    border-style: solid;
    ${(p) =>
      p.$isMe
        ? `border-width: 0 0 8px 8px;
           border-color: transparent transparent transparent ${p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.18)` : `rgba(${rgb.pink}, 0.18)`};`
        : `border-width: 0 8px 8px 0;
           border-color: transparent var(--t-inputBg) transparent transparent;`}
    filter: drop-shadow(${(p) => (p.$isMe ? "1px 0" : "-1px 0")} 0 ${(p) => (p.$isMe ? `${p.$accent || colors.pink}44` : "var(--t-borderStrong)")});
  }

  [data-theme="light"] & {
    background: ${(p) =>
      p.$isMe
        ? `rgba(${p.$accent ? hexToRgb(p.$accent) : rgb.pink}, 0.1)`
        : "rgba(0, 0, 0, 0.03)"};
    color: var(--t-text);

    &::before {
      ${(p) =>
        p.$isMe
          ? `border-color: transparent transparent transparent rgba(${p.$accent ? hexToRgb(p.$accent) : rgb.pink}, 0.1);`
          : `border-color: transparent rgba(0,0,0,0.03) transparent transparent;`}
    }
  }
`;

export const BubbleActions = styled.div<{ $isMe?: boolean }>`
  position: absolute;
  top: 0;
  ${(p) => (p.$isMe ? "left: 0; transform: translateX(-100%); padding-right: 0.35rem;" : "right: 0; transform: translateX(100%); padding-left: 0.35rem;")}
  display: flex;
  align-items: center;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.15s;

  ${BubbleRow}:hover & {
    opacity: 1;
  }
`;

export const BubbleActionBtn = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  color: ${colors.green};
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, color 0.15s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.green}, 0.12);
    border-color: rgba(${rgb.green}, 0.45);
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.35);
    color: ${(p) => (p.$danger ? colors.red : colors.green)};
    transform: scale(1.06);
  }

  &:active { transform: scale(0.96); }
`;

export const BubbleChevron = styled.button<{ $isMe: boolean; $accent: string }>`
  position: absolute;
  top: 4px;
  ${(p) => (p.$isMe ? "right: 4px;" : "right: 4px;")}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 9999px;
  background: ${(p) => `linear-gradient(to bottom, transparent, ${p.$isMe ? `rgba(${rgb.green}, 0.18)` : "rgba(0,0,0,0.18)"})`};
  color: ${(p) => (p.$isMe ? colors.green : "var(--t-textMuted)")};
  cursor: pointer;
  opacity: 0;
  transform: translateY(-2px);
  transition: opacity 0.15s, background 0.15s, color 0.15s;

  ${BubbleRow}:hover & {
    opacity: 1;
  }

  &:hover,
  &[data-open="true"] {
    opacity: 1;
    background: rgba(${rgb.green}, 0.22);
    color: ${colors.green};
  }

  svg {
    display: block;
  }
`;

export const BubbleMenuPopup = styled.div<{ $accent: string }>`
  position: fixed;
  z-index: 10050;
  min-width: 184px;
  border-radius: 10px;
  padding: 6px 0;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.green}, 0.25);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.45),
    0 0 18px rgba(${rgb.green}, 0.18);
  font-size: 0.8125rem;
  animation: bm-in 0.12s ease-out;

  @keyframes bm-in {
    from { opacity: 0; transform: translateY(-3px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  [data-theme="light"] & {
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12);
  }
`;

export const BubbleMenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.5rem 0.9rem;
  background: none;
  border: none;
  text-align: left;
  color: ${(p) => (p.$danger ? colors.red : colors.green)};
  cursor: pointer;
  transition: background 0.12s;

  &:hover {
    background: ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.14)` : `rgba(${rgb.green}, 0.14)`)};
  }
`;

export const BubbleMenuGlyph = styled.span`
  display: inline-flex;
  width: 16px;
  font-size: 0.875rem;
  color: currentColor;
  justify-content: center;
`;

export const BubbleMenuDivider = styled.div`
  height: 1px;
  margin: 4px 0;
  background: var(--t-border);
`;

export const ReactEmojiBtn = styled.button<{ $isMe: boolean; $accent: string }>`
  position: absolute;
  bottom: -8px;
  ${(p) => (p.$isMe ? "left: -10px;" : "right: -10px;")}
  width: 26px;
  height: 26px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.green}, 0.35);
  color: ${(p) => p.$accent};
  cursor: pointer;
  font-size: 0.875rem;
  line-height: 1;
  opacity: 0;
  transform: scale(0.9);
  transition: opacity 0.15s, transform 0.15s, box-shadow 0.15s, background 0.15s;

  ${BubbleRow}:hover & {
    opacity: 1;
    transform: scale(1);
  }

  &:hover {
    opacity: 1;
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.45);
    background: rgba(${rgb.green}, 0.12);
  }
`;

export const ReactionTray = styled.div<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  padding: 0.3rem 0.4rem;
  border-radius: 9999px;
  background: #0a0f14;
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5), 0 0 14px color-mix(in srgb, ${(p) => p.$accent} 35%, transparent);
  animation: rt-in 0.12s ease-out;

  [data-theme="light"] & {
    background: #ffffff;
  }

  @keyframes rt-in {
    from { opacity: 0; transform: translateY(-3px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

export const ReactionTrayBtn = styled.button<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  transition: background 0.12s, transform 0.1s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 18%, transparent);
    transform: scale(1.15);
  }
`;

export const ReactionTrayStack = styled.div`
  position: fixed;
  z-index: 10060;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
`;

export const ReactionCustomizeBtn = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.22)` : "transparent")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.green}, 0.65)` : "transparent")};
  cursor: pointer;
  color: ${colors.green};
  filter: drop-shadow(0 0 4px rgba(${rgb.green}, 0.7));
  transition: background 0.12s, transform 0.1s, border-color 0.12s;
  margin-left: 0.25rem;

  &:hover {
    background: rgba(${rgb.green}, 0.2);
    transform: scale(1.1);
  }

  svg { display: block; }
`;

export const ReactionSlotEmpty = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9999px;
  background: rgba(${rgb.green}, 0.08);
  border: 1px dashed rgba(${rgb.green}, 0.6);
  cursor: default;
  color: ${colors.green};
  filter: drop-shadow(0 0 4px rgba(${rgb.green}, 0.55));

  svg { display: block; }
`;

export const ReactionPickerPanel = styled.div`
  background: #0a0f14;
  border: 1px solid rgba(${rgb.green}, 0.45);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5), 0 0 14px rgba(${rgb.green}, 0.35);
  border-radius: 14px;
  padding: 0.4rem;
  display: grid;
  grid-template-columns: repeat(8, 28px);
  gap: 0.15rem;
  max-width: 260px;

  [data-theme="light"] & {
    background: #ffffff;
  }
`;

export const ReactionPickerBtn = styled.button<{ $on: boolean }>`
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.green}, 0.22)` : "transparent")};
  border: ${(p) => (p.$on ? `1px solid rgba(${rgb.green}, 0.6)` : "1px solid transparent")};
  transition: background 0.12s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.green}, 0.16);
    transform: scale(1.15);
  }
`;

export const MsgScrollWrap = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

export const ScrollToBottomBtn = styled.button<{ $visible: boolean }>`
  position: absolute;
  right: 1rem;
  bottom: 1rem;
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(${rgb.green}, 0.6);
  background: #0a0f14;
  color: ${colors.green};
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5), 0 0 14px rgba(${rgb.green}, 0.35);
  z-index: 30;
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  pointer-events: ${(p) => (p.$visible ? "auto" : "none")};
  transform: ${(p) => (p.$visible ? "translateY(0)" : "translateY(6px)")};
  transition: opacity 0.18s, transform 0.18s, box-shadow 0.15s, background 0.15s;

  [data-theme="light"] & {
    background: #ffffff;
  }

  &:hover {
    background: #111820;
    box-shadow: 0 6px 22px rgba(0, 0, 0, 0.55), 0 0 20px rgba(${rgb.green}, 0.6);
  }
  [data-theme="light"] &:hover {
    background: #f4f6f8;
  }

  svg { display: block; }
`;

export const EditInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  color: inherit;
  border: none;
`;

export const EditSave = styled.button`
  font-size: 0.5625rem;
  background: none;
  border: none;
  color: var(--t-textMuted);
  cursor: pointer;
  &:hover { color: var(--t-text); }
`;

export const EditCancel = styled.button`
  font-size: 0.5625rem;
  background: none;
  border: none;
  color: var(--t-textGhost);
  cursor: pointer;
`;

// ── Styled: reply quote (inside incoming bubble) ─────────────────────────────

export const QuotedReply = styled.button<{ $accent: string }>`
  display: block;
  width: 100%;
  text-align: left;
  padding: 6px 8px 6px 10px;
  margin: 0 0 6px 0;
  border: none;
  border-left: 3px solid ${(p) => p.$accent};
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: background 0.15s;

  &:hover { background: rgba(255, 255, 255, 0.08); }
`;

export const QuotedFrom = styled.div<{ $accent: string }>`
  font-size: 0.6875rem;
  font-weight: 600;
  color: ${(p) => p.$accent};
  margin-bottom: 2px;
`;

export const QuotedExcerpt = styled.div<{ $expanded?: boolean }>`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  ${(p) => p.$expanded
    ? "white-space: pre-wrap; word-break: break-word;"
    : "overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;"}
`;

export const MoreBtn = styled.span`
  display: inline-block;
  margin-top: 2px;
  font-size: 0.6875rem;
  color: ${colors.green};
  cursor: pointer;

  &:hover { text-decoration: underline; }
`;

// ── Styled: composer reply chip ──────────────────────────────────────────────

export const ReplyChipRow = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 6px 10px;
  margin-bottom: 0.25rem;
  border-radius: 8px 8px 0 0;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  border-left: 3px solid ${(p) => p.$accent};
`;

export const ReplyChipCol = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

export const ReplyChipFrom = styled.div<{ $accent: string }>`
  font-size: 0.6875rem;
  font-weight: 600;
  color: ${(p) => p.$accent};
`;

export const ReplyChipExcerpt = styled.div`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ReplyChipClose = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--t-textMuted);
  cursor: pointer;
  border-radius: 4px;

  &:hover { background: rgba(255, 255, 255, 0.06); color: var(--t-text); }
`;

// ── Styled: inline GIF embed (auto-loops by default as `<img>`) ──────────────

export const InlineGif = styled.img`
  display: block;
  max-width: min(220px, 70%);
  max-height: 200px;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  margin-top: 0.35rem;
`;

export const GifPreviewStrip = styled.div`
  display: flex;
  gap: 0.35rem;
  padding: 0.3rem 0.4rem;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--t-border);
`;

export const GifPreviewItem = styled.div`
  position: relative;
  width: 70px;
  height: 70px;
  border-radius: 0.4rem;
  overflow: hidden;
  border: 1px solid var(--t-border);

  img { width: 100%; height: 100%; object-fit: cover; display: block; }
`;

export const GifPreviewRemove = styled.button`
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.65);
  color: #fff;
  font-size: 9px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover { background: rgba(0, 0, 0, 0.85); }
`;

export const OgCard = styled.a`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.375rem;
  padding: 0.5rem;
  border-radius: 0.625rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  text-decoration: none;
  color: inherit;
  max-width: 320px;
  transition: border-color 0.15s, box-shadow 0.15s;

  &:hover {
    border-color: rgba(${rgb.green}, 0.45);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.2);
  }
`;
export const OgThumb = styled.img`
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 0.5rem;
  flex-shrink: 0;
  background: var(--t-surface);
`;
export const OgCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
  flex: 1;
`;
export const OgSite = styled.span`
  font-size: 0.5rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.green};
`;
export const OgTitle = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--t-text);
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;
export const OgDesc = styled.span`
  font-size: 0.625rem;
  color: var(--t-textFaint);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

// ── Styled: File attachment ───────────────────────────────────────────────────

export const AttachImage = styled.img`
  max-width: 180px;
  max-height: 140px;
  border-radius: 0.75rem;
  object-fit: cover;
  border: 1px solid var(--t-borderStrong);
  margin-top: 0.375rem;
  display: block;
`;

export const AttachFile = styled.a`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.375rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  text-decoration: none;
  transition: background 0.15s;

  &:hover {
    background: var(--t-border);
  }
`;

export const AttachGlyph = styled.span`
  font-size: 1rem;
  flex-shrink: 0;
`;

export const AttachName = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140px;
`;

export const AttachSize = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
`;

export const AttachDl = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
  flex-shrink: 0;
  margin-left: auto;
`;

// ── Styled: Members panel ─────────────────────────────────────────────────────

/* ── Two-column body + sidebar ─────────────────────────────────── */

export const Body = styled.div`
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
`;

export const Sidebar = styled.div<{ $width: number }>`
  width: ${(p) => p.$width}px;
  min-width: 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--t-border);
  background: rgba(${rgb.green}, 0.02);
  overflow: hidden;

  @media (max-width: 768px) {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 4;
    background: rgba(7, 9, 13, 0.99);
    border-right: 1px solid rgba(${rgb.green}, 0.35);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.6);

    [data-theme="light"] & {
      background: var(--t-surface);
    }
  }
`;

// ── Mobile WhatsApp-style list view ───────────────────────────────────────────

export const MobileList = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--t-surface, rgba(7, 9, 13, 0.99));
  overflow: hidden;
`;

export const MobileListHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 0.875rem 0.5rem;
  flex-shrink: 0;
`;

export const MobileTitle = styled.h2`
  flex: 1;
  font-size: 1.25rem;
  font-weight: 700;
  color: ${colors.green};
  margin: 0;
  letter-spacing: -0.01em;
`;

export const MobileHeaderBtn = styled.button<{ $primary?: boolean }>`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => (p.$primary ? `rgba(${rgb.green}, 0.25)` : "rgba(255,255,255,0.05)")};
  border: 1px solid rgba(${rgb.green}, ${(p) => (p.$primary ? 0.55 : 0.18)});
  color: ${colors.green};
  cursor: pointer;
  transition: background 0.15s;
  &:hover { background: rgba(${rgb.green}, ${(p) => (p.$primary ? 0.35 : 0.14)}); }
`;

export const MobileSearchWrap = styled.div`
  padding: 0 0.875rem 0.5rem;
  flex-shrink: 0;
`;

export const MobileSearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2rem;
  border-radius: 999px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(${rgb.green}, 0.18);
  color: var(--t-text);
  font-size: 0.8125rem;
  outline: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2300ff87' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='7' cy='7' r='5'/><path d='M11 11l3.5 3.5'/></svg>");
  background-repeat: no-repeat;
  background-position: 0.625rem center;
  background-size: 14px 14px;

  &:focus { border-color: rgba(${rgb.green}, 0.4); }
  &::placeholder { color: var(--t-textGhost); }
`;

export const MobilePillRow = styled.div`
  display: flex;
  gap: 0.375rem;
  padding: 0 0.875rem 0.625rem;
  overflow-x: auto;
  flex-shrink: 0;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const MobilePill = styled.button<{ $active?: boolean }>`
  padding: 0.3125rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid rgba(${rgb.green}, ${(p) => (p.$active ? 0.55 : 0.2)});
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.2)` : "transparent")};
  color: ${(p) => (p.$active ? colors.green : "var(--t-textMuted)")};
  transition: all 0.15s;
  &:hover { background: rgba(${rgb.green}, ${(p) => (p.$active ? 0.28 : 0.08)}); }
`;

export const MobileScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
`;

export const MobileArchivedBar = styled.button`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.625rem 0.875rem;
  background: transparent;
  border: none;
  border-bottom: 1px solid rgba(${rgb.green}, 0.1);
  color: var(--t-textMuted);
  font-size: 0.8125rem;
  cursor: pointer;
  text-align: left;
  &:hover { background: rgba(${rgb.green}, 0.04); }
`;

export const MobileArchivedIcon = styled.span`
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(${rgb.green}, 0.12);
  color: ${colors.green};
  flex-shrink: 0;
`;

export const MobileRowWrap = styled.div<{ $active?: boolean }>`
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
`;

export const MobileRow = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.625rem 0.875rem;
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.06)` : "transparent")};
  border: none;
  border-bottom: 1px solid rgba(${rgb.green}, 0.08);
  color: var(--t-text);
  cursor: pointer;
  text-align: left;
  &:hover { background: rgba(${rgb.green}, 0.05); }
`;

export const MobileMoreBtn = styled.button<{ $open?: boolean }>`
  position: absolute;
  top: 50%;
  right: 0.25rem;
  transform: translateY(-50%);
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  border: none;
  background: ${(p) => (p.$open ? `rgba(${rgb.green}, 0.18)` : "transparent")};
  color: ${(p) => (p.$open ? colors.green : "var(--t-textGhost)")};
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  opacity: ${(p) => (p.$open ? 1 : 0)};
  transition: opacity 0.15s, background 0.15s, color 0.15s;
  z-index: 3;
  @media (hover: hover) {
    display: inline-flex;
    ${MobileRowWrap}:hover & { opacity: 1; }
  }
  &:hover { color: ${colors.green}; background: rgba(${rgb.green}, 0.14); }
`;

export const MobileRowMenu = styled.div`
  position: absolute;
  top: calc(100% - 6px);
  right: 0.5rem;
  z-index: 200;
  min-width: 200px;
  padding: 0.25rem 0;
  border-radius: 10px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 10px 32px rgba(0,0,0,0.5);
`;

export const MobileRowAvatar = styled.span`
  position: relative;
  width: 2.75rem;
  height: 2.75rem;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const MobileRowBody = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
`;

export const MobileRowName = styled.span<{ $accent?: string }>`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${(p) => p.$accent ?? "var(--t-text)"};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const MobileRowSub = styled.span`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

export const MobileRowMeta = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  flex-shrink: 0;
  min-width: 0;
`;

export const MobileRowDot = styled.span<{ $online?: boolean }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: ${(p) => (p.$online ? colors.green : "var(--t-textGhost)")};
  box-shadow: ${(p) => (p.$online ? `0 0 6px rgba(${rgb.green}, 0.6)` : "none")};
`;

export const MobileRowBadge = styled.span`
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.375rem;
  border-radius: 999px;
  background: ${colors.green};
  color: #060810;
  font-size: 0.6875rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const MobileRowEmpty = styled.div`
  padding: 1.5rem 0.875rem;
  text-align: center;
  color: var(--t-textGhost);
  font-size: 0.75rem;
`;

export const MobileBackBtn = styled.button`
  display: none;
  @media (max-width: 768px) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    margin-right: 0.25rem;
    border-radius: 50%;
    background: rgba(${rgb.green}, 0.12);
    border: 1px solid rgba(${rgb.green}, 0.3);
    color: ${colors.green};
    cursor: pointer;
    flex-shrink: 0;
  }
`;

export const SidebarMobileCollapse = styled.button`
  display: none;

  @media (max-width: 768px) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border-radius: 8px;
    cursor: pointer;
    border: 1px solid rgba(${rgb.green}, 0.35);
    background: rgba(${rgb.green}, 0.12);
    color: ${colors.green};
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.3);
  }
`;

export const SidebarBackdrop = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 3;
    background: rgba(0, 0, 0, 0.45);
  }
`;

export const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 0.5rem 0.375rem;
  flex-shrink: 0;
  min-width: 0;
  overflow: hidden;
`;

export const SidebarTabSwitch = styled.div`
  display: flex;
  align-items: center;
  border-radius: 9999px;
  padding: 0.125rem;
  flex: 1 1 0;
  min-width: 0;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.green}, 0.18);
`;

export const SidebarTabBtn = styled.button<{ $active?: boolean; $narrow?: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: ${(p) => (p.$narrow ? "0.25rem 0.25rem" : "0.25rem 0.375rem")};
  border-radius: 9999px;
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.green}, 0.4)` : "transparent")};
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.18)` : "transparent")};
  color: ${(p) => (p.$active ? colors.green : "var(--t-textFaint)")};
  cursor: pointer;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  overflow: hidden;

  svg { flex-shrink: 0; }
`;

export const SidebarPlusBtn = styled.button`
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  background: rgba(${rgb.green}, 0.12);
  border: 1px solid rgba(${rgb.green}, 0.4);
  color: ${colors.green};
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.22);
  }
`;

export const SidebarList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.25rem 0.375rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  scrollbar-width: thin;
  scrollbar-color: rgba(${rgb.green}, 0.4) transparent;

  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: rgba(${rgb.green}, 0.4); border-radius: 3px; }
  &::-webkit-scrollbar-track { background: transparent; }

  [data-theme="light"] & {
    scrollbar-color: rgba(${rgb.green}, 0.55) transparent;
    &::-webkit-scrollbar-thumb { background: rgba(${rgb.green}, 0.55); }
  }
`;

export const SidebarRowWrap = styled.div<{ $active?: boolean }>`
  position: relative;
  display: flex;
  align-items: stretch;
  border-radius: 8px;
  transition: all 0.12s;
  background: ${(p) => (p.$active ? `rgba(${rgb.green}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.green}, 0.35)` : "transparent")};

  &:hover { background: rgba(${rgb.green}, 0.08); }
`;

export const SidebarRow = styled.button<{ $active?: boolean; $accent?: string }>`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.5rem;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  color: ${(p) => (p.$active ? colors.green : "var(--t-textMuted)")};
  min-width: 0;
`;

export const SidebarRowName = styled.span`
  flex: 1;
  min-width: 0;
  font-size: 0.6875rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const SidebarRowPresence = styled.span<{ $online?: boolean }>`
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${(p) => (p.$online ? colors.green : "var(--t-textGhost)")};
  box-shadow: ${(p) => (p.$online ? `0 0 4px ${colors.green}` : "none")};
`;

export const RowHoverMenuBtn = styled.button<{ $open?: boolean }>`
  width: 1.25rem;
  align-self: stretch;
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: var(--t-textGhost);
  cursor: pointer;
  opacity: ${(p) => (p.$open ? 1 : 0)};
  transition: opacity 0.15s, color 0.15s, background 0.15s;
  border-radius: 0 7px 7px 0;
  display: flex;
  align-items: center;
  justify-content: center;

  ${SidebarRowWrap}:hover & { opacity: 1; }
  &:hover { color: ${colors.green}; background: rgba(${rgb.green}, 0.14); }
`;

export const RowHoverMenu = styled.div`
  position: absolute;
  top: calc(100% + 2px);
  right: 0;
  z-index: 200;
  min-width: 170px;
  padding: 0.25rem 0;
  border-radius: 8px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 6px 22px rgba(0,0,0,0.38);
`;

export const RowHoverMenuItem = styled.button<{ $danger?: boolean; $highlight?: boolean }>`
  width: 100%;
  text-align: left;
  background: ${(p) => p.$highlight ? `rgba(${rgb.green}, 0.18)` : "none"};
  border: none;
  padding: 0.4rem 0.75rem;
  font-size: 0.6875rem;
  color: ${(p) => p.$danger ? "#e86a6a" : p.$highlight ? colors.green : "var(--t-text)"};
  cursor: pointer;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  position: relative;
  &:hover {
    background: ${(p) => p.$danger ? "rgba(232, 106, 106, 0.12)" : `rgba(${rgb.green}, 0.12)`};
    color: ${(p) => p.$danger ? "#e86a6a" : colors.green};
  }
`;

export const RowMenuGlyph = styled.span`
  width: 14px;
  height: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: currentColor;
`;

export const RowMenuCaret = styled.span`
  margin-left: auto;
  font-size: 0.75rem;
  opacity: 0.7;
`;

export const RowMenuDivider = styled.div`
  height: 1px;
  background: var(--t-border);
  margin: 0.25rem 0;
`;

export const ArchivedToggle = styled.button<{ $open: boolean }>`
  width: 100%;
  margin-top: 0.4rem;
  padding: 0.4rem 0.55rem;
  border-radius: 7px;
  border: 1px solid rgba(${rgb.green}, ${(p) => p.$open ? 0.45 : 0.22});
  background: ${(p) => p.$open ? `rgba(${rgb.green}, 0.14)` : "transparent"};
  color: ${colors.green};
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  transition: background 0.15s, border-color 0.15s;
  &:hover { background: rgba(${rgb.green}, 0.12); }
`;

export const MuteSubmenu = styled.div`
  position: absolute;
  top: 0;
  left: 100%;
  margin-left: 4px;
  min-width: 120px;
  padding: 0.25rem 0;
  border-radius: 8px;
  background: var(--t-surface);
  border: 1px solid var(--t-border);
  box-shadow: 0 6px 22px rgba(0,0,0,0.38);
  z-index: 210;
`;

export const PinBadge = styled.span`
  font-size: 0.5rem;
  color: ${colors.green};
  flex-shrink: 0;
  opacity: 0.7;
`;

export const ClearConfirmOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(2px);
  z-index: 410;
  display: flex; align-items: center; justify-content: center;
`;

export const ContactInfoOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(2px);
  z-index: 420;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
`;

export const ContactInfoCard = styled.div<{ $accent: string }>`
  width: min(360px, 94vw);
  border-radius: 14px;
  background: var(--t-surface);
  border: 1px solid ${(p) => p.$accent}55;
  box-shadow: 0 24px 64px rgba(0,0,0,0.55);
  display: flex; flex-direction: column;
  overflow: hidden;
  position: relative;
`;

export const ContactInfoClose = styled.button`
  position: absolute;
  top: 0.4rem;
  right: 0.4rem;
  width: 1.4rem;
  height: 1.4rem;
  border: none;
  background: rgba(0,0,0,0.25);
  color: #fff;
  border-radius: 50%;
  font-size: 0.75rem;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  z-index: 2;
  &:hover { background: rgba(0,0,0,0.4); }
`;

export const ContactInfoHeader = styled.div<{ $accent: string }>`
  padding: 1.25rem 1rem 1rem;
  display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
  background: linear-gradient(180deg, ${(p) => p.$accent}22 0%, transparent 100%);
  border-bottom: 1px solid var(--t-border);
`;

export const ContactInfoName = styled.div`
  font-size: 1rem;
  font-weight: 700;
  color: var(--t-text);
  text-align: center;
`;

export const ContactInfoTitle = styled.div`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  text-align: center;
`;

export const ContactInfoBody = styled.div`
  padding: 0.75rem 1rem 1rem;
  display: flex; flex-direction: column; gap: 0.65rem;
`;

export const ContactInfoField = styled.div`
  display: flex; flex-direction: column; gap: 0.15rem;
`;

export const ContactInfoLabel = styled.div`
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textGhost);
`;

export const ContactInfoValue = styled.div`
  font-size: 0.8125rem;
  color: var(--t-text);
  line-height: 1.4;
  word-break: break-word;
`;

export const ClearConfirmCard = styled.div`
  width: min(460px, 94vw);
  padding: 1.1rem 1.15rem;
  border-radius: 14px;
  background: var(--t-surface);
  border: 1px solid var(--t-borderStrong);
  box-shadow: 0 24px 64px rgba(0,0,0,0.55);
  display: flex; flex-direction: column; gap: 0.75rem;
`;

export const ClearConfirmTitle = styled.h3`
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${colors.red};
`;

export const ClearConfirmBody = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  line-height: 1.5;
`;

export const ClearConfirmActions = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.4rem; justify-content: flex-end;
`;

export const GhostBtn = styled.button`
  padding: 0.4rem 0.75rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-text);
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.04); }
`;

export const PrimaryBtn = styled.button`
  padding: 0.4rem 0.8rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: rgba(${rgb.green}, 0.18);
  border: 1px solid rgba(${rgb.green}, 0.55);
  color: ${colors.green};
  cursor: pointer;
  &:hover { box-shadow: 0 0 8px rgba(${rgb.green}, 0.35); }
`;

export const DangerBtn = styled.button`
  padding: 0.4rem 0.8rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: rgba(${rgb.red}, 0.12);
  border: 1px solid rgba(${rgb.red}, 0.45);
  color: ${colors.red};
  cursor: pointer;
  &:hover { box-shadow: 0 0 8px rgba(${rgb.red}, 0.35); }
`;

export const SidebarDTog = styled.div<{ $dragging?: boolean }>`
  width: 8px;
  cursor: col-resize;
  flex-shrink: 0;
  position: relative;
  touch-action: none;
  background: ${(p) => p.$dragging ? `rgba(${rgb.green}, 0.2)` : "transparent"};
  transition: background 0.15s, box-shadow 0.15s;

  @media (max-width: 768px) {
    width: 14px;
  }

  /* left hairline */
  &::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: 1px;
    background: ${(p) => p.$dragging ? `rgba(${rgb.green}, 0.6)` : "var(--t-border)"};
  }
  /* right hairline (outside, paired with the row divider above) */
  &::after {
    content: "";
    position: absolute;
    inset: 0 0 0 auto;
    width: 1px;
    background: ${(p) => p.$dragging ? `rgba(${rgb.green}, 0.6)` : `rgba(${rgb.green}, 0.35)`};
  }

  > svg {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    color: ${colors.green};
    opacity: 1;
    pointer-events: none;
    ${(p) => p.$dragging && `filter: drop-shadow(0 0 3px rgba(${rgb.green}, 0.55));`}
  }

  [data-theme="light"] & > svg { color: rgba(${rgb.green}, 0.9); }

  &:hover {
    background: rgba(${rgb.green}, 0.1);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.35), inset 0 0 6px rgba(${rgb.green}, 0.18);
    &::before { background: rgba(${rgb.green}, 0.4); }
    &::after { background: rgba(${rgb.green}, 0.6); }
    > svg { opacity: 1; color: ${colors.green}; filter: drop-shadow(0 0 3px rgba(${rgb.green}, 0.55)); }
  }
`;

export const DTogTab = styled.button`
  position: absolute;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 40px;
  padding: 0;
  border-radius: 0 8px 8px 0;
  border: 1px solid rgba(${rgb.green}, 0.35);
  border-left: none;
  background: rgba(${rgb.green}, 0.12);
  color: ${colors.green};
  cursor: pointer;
  z-index: 5;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.22);
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.35);
  }

  @media (max-width: 768px) {
    width: 28px;
    height: 56px;
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.3);

    > svg {
      width: 18px;
      height: 18px;
    }
  }
`;

export const ConvPane = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  position: relative;
`;

// ── Chat header row ────────────────────────────────────────────────────────────

export const ChatHeaderRow = styled.div<{ $accent: string }>`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid color-mix(in srgb, ${(p) => p.$accent} 22%, transparent);
  background: color-mix(in srgb, ${(p) => p.$accent} 5%, transparent);
`;

export const ChatHeaderLeft = styled.button<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
  background: none;
  border: none;
  padding: 0.25rem 0.4rem;
  border-radius: 8px;
  cursor: pointer;
  color: ${(p) => p.$accent};
  transition: background 0.15s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 14%, transparent);
  }
`;

export const ChatHeaderName = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
`;

export const ChatHeaderSub = styled.span`
  font-size: 0.6875rem;
  opacity: 0.65;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const ChatHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
`;

export const ChatHeaderIconBtn = styled.button<{ $accent: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: color-mix(in srgb, ${(p) => p.$accent} 10%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 40%, transparent);
  color: ${(p) => p.$accent};
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 22%, transparent);
    box-shadow: 0 0 8px color-mix(in srgb, ${(p) => p.$accent} 50%, transparent);
  }
  &:active { transform: scale(0.94); }
`;

export const ChatHeaderMemberDropdown = styled.div<{ $accent: string }>`
  position: absolute;
  top: 100%;
  left: 0.75rem;
  right: 0.75rem;
  margin-top: 0.25rem;
  z-index: 40;
  background: rgba(8, 8, 16, 0.96);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  border-radius: 10px;
  box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.7),
              0 0 24px -8px color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  padding: 0.5rem;
  max-height: 14rem;
  overflow: auto;
`;

export const ChatHeaderMemberSearch = styled.input<{ $accent: string }>`
  width: 100%;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 30%, transparent);
  border-radius: 8px;
  padding: 0.4rem 0.6rem;
  color: var(--t-text);
  font-size: 0.75rem;
  outline: none;
  margin-bottom: 0.4rem;

  &:focus {
    border-color: ${(p) => p.$accent};
    box-shadow: 0 0 0 2px color-mix(in srgb, ${(p) => p.$accent} 25%, transparent);
  }
`;

export const ChatHeaderMemberItem = styled.button<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.35rem 0.5rem;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  color: var(--t-text);
  font-size: 0.75rem;
  text-align: left;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 16%, transparent);
  }
`;

export const HeaderMenuDivider = styled.div<{ $accent: string }>`
  height: 1px;
  margin: 0.35rem -0.25rem;
  background: color-mix(in srgb, ${(p) => p.$accent} 30%, transparent);
`;

export const HeaderMenuActionRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 0.4rem;
  padding: 0.25rem 0.1rem 0.1rem;
`;

export const HeaderMenuActionBtn = styled.button<{ $accent: string }>`
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 1.9rem;
  border-radius: 8px;
  background: color-mix(in srgb, ${(p) => p.$accent} 10%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 38%, transparent);
  color: ${(p) => p.$accent};
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 22%, transparent);
    box-shadow: 0 0 8px color-mix(in srgb, ${(p) => p.$accent} 50%, transparent);
  }
  &:active { transform: scale(0.94); }
`;

export const HeaderMenuFooterBtn = styled.button<{ $accent: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.45rem 0.5rem;
  margin-top: 0.1rem;
  background: color-mix(in srgb, ${(p) => p.$accent} 10%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 38%, transparent);
  color: ${(p) => p.$accent};
  border-radius: 8px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: color-mix(in srgb, ${(p) => p.$accent} 22%, transparent);
    box-shadow: 0 0 8px color-mix(in srgb, ${(p) => p.$accent} 50%, transparent);
  }
`;

export const MemoComposerOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(2px);
  z-index: 450;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
`;

export const MemoComposerCard = styled.div<{ $accent: string }>`
  width: min(420px, 94vw);
  border-radius: 14px;
  background: var(--t-surface);
  border: 1px solid ${(p) => p.$accent}55;
  box-shadow: 0 24px 64px rgba(0,0,0,0.55);
  display: flex; flex-direction: column;
  overflow: hidden;
`;

export const MemoComposerHeader = styled.div<{ $accent: string }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 0.8rem;
  border-bottom: 1px solid color-mix(in srgb, ${(p) => p.$accent} 22%, transparent);
  background: color-mix(in srgb, ${(p) => p.$accent} 8%, transparent);
  color: ${(p) => p.$accent};
  font-size: 0.8rem;
  font-weight: 600;
`;

export const MemoComposerBody = styled.div`
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const MemoComposerTextarea = styled.textarea<{ $accent: string }>`
  min-height: 120px;
  resize: vertical;
  padding: 0.5rem 0.6rem;
  border-radius: 8px;
  background: rgba(0,0,0,0.35);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 32%, transparent);
  color: var(--t-text);
  font-size: 0.85rem;
  outline: none;
  font-family: inherit;

  &:focus {
    border-color: ${(p) => p.$accent};
    box-shadow: 0 0 0 2px color-mix(in srgb, ${(p) => p.$accent} 25%, transparent);
  }
`;

export const MemoComposerFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
`;

export const MemoComposerSendBtn = styled.button<{ $accent: string }>`
  padding: 0.4rem 0.9rem;
  border-radius: 8px;
  background: ${(p) => p.$accent};
  border: 1px solid ${(p) => p.$accent};
  color: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  letter-spacing: 0.02em;

  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:hover:not(:disabled) { box-shadow: 0 0 12px color-mix(in srgb, ${(p) => p.$accent} 70%, transparent); }
`;

export const MemoComposerCancelBtn = styled.button<{ $accent: string }>`
  padding: 0.4rem 0.9rem;
  border-radius: 8px;
  background: transparent;
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 35%, transparent);
  color: var(--t-text);
  font-size: 0.75rem;
  cursor: pointer;

  &:hover { background: color-mix(in srgb, ${(p) => p.$accent} 12%, transparent); }
`;
