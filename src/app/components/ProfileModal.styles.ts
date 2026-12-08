// ProfileModal's styles — moved out of ProfileModal.tsx verbatim, in their original order (t359, split-rules R3).
import { hexToRgb } from "@/app/lib/hexToRgb";
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import { ModalBackdrop } from "@/app/styled";

/* ── Styled ────────────────────────────────────────────────────── */

export const Backdrop = styled(ModalBackdrop)<{ $hidden?: boolean }>`
  z-index: 70;
  padding: 0;
  visibility: ${(p) => (p.$hidden ? "hidden" : "visible")};
`;

export const Card = styled.div<{ $accent: string; $hidden?: boolean }>`
  position: fixed;
  z-index: 71;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(96vw, 520px);
  max-height: 85vh;
  background: var(--t-surface);
  border: 1px solid ${(p) => p.$accent}33;
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.8), 0 0 40px ${(p) => p.$accent}18;
  visibility: ${(p) => (p.$hidden ? "hidden" : "visible")};

  [data-theme="light"] & {
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.12), 0 0 40px ${(p) => p.$accent}08;
  }

  @media (max-width: 768px) {
    top: 0;
    left: 0;
    transform: none;
    width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  flex-shrink: 0;
  border-bottom: 1px solid var(--t-border);
`;

export const NameBlock = styled.div`
  flex: 1;
  min-width: 0;
`;

export const Name = styled.h3<{ $accent?: string }>`
  font-size: 1rem;
  font-weight: 700;
  color: ${(p) => p.$accent ?? "var(--t-text)"};
  margin: 0;
`;

export const Email = styled.p<{ $accent?: string }>`
  font-size: 0.75rem;
  color: ${(p) => (p.$accent ? `${p.$accent}cc` : "var(--t-textFaint)")};
  margin: 0;
`;

export const AvatarWrap = styled.div`
  position: relative;
  flex-shrink: 0;
`;

export const AvatarOverlay = styled.button`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.55);
  opacity: 0;
  transition: opacity 0.15s;
  border: none;
  cursor: pointer;

  ${AvatarWrap}:hover & {
    opacity: 1;
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-shrink: 0;
`;

export const SettingsBtn = styled.button<{ $accent: string }>`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  border: none;
  background: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${(p) => p.$accent};
  cursor: pointer;
  transition: background 0.15s;

  &:hover {
    background: var(--t-inputBg);
  }
`;

export const PingBtn = styled.button<{ $accent: string; $open?: boolean }>`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${(p) => hexToRgb(p.$accent)}, ${(p) => (p.$open ? 0.28 : 0.14)});
  border: 1px solid rgba(${(p) => hexToRgb(p.$accent)}, ${(p) => (p.$open ? 0.6 : 0.45)});
  color: ${(p) => p.$accent};
  filter: drop-shadow(0 0 6px rgba(${(p) => hexToRgb(p.$accent)}, 0.65));

  &:hover {
    background: rgba(${(p) => hexToRgb(p.$accent)}, 0.28);
    box-shadow: 0 0 10px rgba(${(p) => hexToRgb(p.$accent)}, 0.5);
  }

  [data-theme="light"] & { filter: none; }

  svg { width: 16px; height: 16px; }

  @media (max-width: 768px) {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.625rem;
    svg { width: 20px; height: 20px; }
  }
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  scrollbar-width: thin;
`;

export const SectionLabel = styled.p<{ $accent?: string }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => (p.$accent ? `${p.$accent}aa` : "var(--t-textGhost)")};
  margin: 0 0 0.375rem;
`;

export const BioText = styled.p<{ $accent?: string }>`
  font-size: 0.75rem;
  color: ${(p) => (p.$accent ? `${p.$accent}dd` : "var(--t-textMuted)")};
  line-height: 1.625;
  margin: 0;
`;

export const PingBox = styled.div<{ $accent: string }>`
  border-radius: 0.75rem;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: rgba(${(p) => hexToRgb(p.$accent)}, 0.07);
  border: 1px solid ${(p) => p.$accent}33;
`;

export const PingBoxLabel = styled.p<{ $accent: string }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => p.$accent};
  margin: 0;
`;

export const PingInput = styled.input<{ $accent: string }>`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: var(--t-text);
  border: none;
  border-bottom: 1px solid ${(p) => p.$accent}44;
  padding-bottom: 2px;
`;

export const SmallBtn = styled.button<{ $accent: string }>`
  font-size: 0.625rem;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${(p) => hexToRgb(p.$accent)}, 0.2);
  border: 1px solid ${(p) => p.$accent}55;
  color: ${(p) => p.$accent};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const PingCard = styled.div<{ $accent: string }>`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: rgba(${(p) => hexToRgb(p.$accent)}, 0.08);
  border: 1px solid ${(p) => p.$accent}22;
`;

export const PingSender = styled.p<{ $accent: string }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${(p) => p.$accent};
  margin: 0 0 0.125rem;
`;

export const PingText = styled.span`
  font-size: 0.625rem;
  color: var(--t-textMuted);
`;

export const PingTime = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
  flex-shrink: 0;
`;

export const PingCheck = styled.button<{ $accent: string }>`
  font-size: 0.5625rem;
  flex-shrink: 0;
  border: none;
  background: none;
  cursor: pointer;
  color: ${(p) => p.$accent};
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.7;
  }
`;

export const MemoInput = styled.input<{ $accent?: string }>`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: ${(p) => p.$accent ?? "var(--t-textMuted)"};
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : "var(--t-borderStrong)")};

  &::placeholder {
    color: ${(p) => (p.$accent ? `${p.$accent}77` : "var(--t-textGhost)")};
  }
`;

export const MemoAddBtn = styled.button<{ $accent?: string }>`
  font-size: 0.625rem;
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.18)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}66` : "var(--t-borderStrong)")};
  color: ${(p) => p.$accent ?? "var(--t-textMuted)"};

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const MemoCard = styled.div<{ $accent?: string }>`
  border-radius: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.08)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}33` : "var(--t-border)")};
`;

export const MemoContent = styled.p<{ $accent?: string }>`
  font-size: 0.6875rem;
  color: ${(p) => p.$accent ?? "var(--t-text)"};
  opacity: ${(p) => (p.$accent ? 0.95 : 0.75)};
  line-height: 1.625;
  margin: 0;
`;

export const MemoMeta = styled.p<{ $accent?: string }>`
  font-size: 0.5625rem;
  color: ${(p) => (p.$accent ? `${p.$accent}99` : "var(--t-textGhost)")};
  margin: 0.125rem 0 0;
`;

export const MemoActions = styled.div`
  display: flex;
  gap: 0.5rem;
  opacity: 0.55;
  flex-shrink: 0;
  transition: opacity 0.15s;

  ${MemoCard}:hover & {
    opacity: 1;
  }
`;

export const MemoActionBtn = styled.button<{ $accent?: string }>`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  line-height: 1;
  transition: all 0.15s;
  cursor: pointer;
  color: ${(p) => (p.$accent ? p.$accent : "var(--t-textMuted)")};
  background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.14)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : "var(--t-border)")};

  &:hover {
    background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.24)` : "var(--t-inputBg)")};
    border-color: ${(p) => (p.$accent ? `${p.$accent}88` : "var(--t-borderStrong)")};
    color: ${(p) => p.$accent ?? "var(--t-text)"};
    box-shadow: ${(p) => (p.$accent ? `0 0 8px ${p.$accent}55` : "none")};
  }
`;

export const ArchiveBtn = styled.button<{ $accent?: string }>`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  line-height: 1;
  transition: all 0.15s;
  cursor: pointer;
  color: ${(p) => p.$accent ?? colors.violet};
  background: ${(p) =>
    p.$accent
      ? `rgba(${hexToRgb(p.$accent)}, 0.14)`
      : `rgba(${rgb.violet}, 0.15)`};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : `rgba(${rgb.violet}, 0.35)`)};

  &:hover {
    background: ${(p) =>
      p.$accent
        ? `rgba(${hexToRgb(p.$accent)}, 0.24)`
        : `rgba(${rgb.violet}, 0.25)`};
    border-color: ${(p) => (p.$accent ? `${p.$accent}88` : `rgba(${rgb.violet}, 0.5)`)};
    box-shadow: ${(p) =>
      p.$accent
        ? `0 0 8px ${p.$accent}55`
        : `0 0 8px rgba(${rgb.violet}, 0.35)`};
  }
`;

export const DeleteBtn = styled(ArchiveBtn)`
  &:hover {
    background: rgba(${rgb.red}, 0.22);
    border-color: rgba(${rgb.red}, 0.55);
    color: ${colors.red};
    box-shadow: 0 0 10px rgba(${rgb.red}, 0.45);
  }
`;

export const MemoEditInput = styled.input<{ $accent?: string }>`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 0.75rem;
  color: ${(p) => p.$accent ?? "var(--t-text)"};
  border: none;
`;

export const MarkAllBtn = styled.button<{ $accent?: string }>`
  font-size: 0.5625rem;
  color: ${(p) => (p.$accent ? `${p.$accent}cc` : "var(--t-textFaint)")};
  border: none;
  background: none;
  cursor: pointer;

  &:hover {
    color: ${(p) => p.$accent ?? "var(--t-textMuted)"};
  }
`;

export const MemoPager = styled.div<{ $accent?: string }>`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.375rem;
  margin-top: 0.625rem;
`;

export const MemoPagerBtn = styled.button<{ $accent?: string }>`
  height: 1.75rem;
  min-width: 1.75rem;
  padding: 0 0.5rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6875rem;
  font-weight: 700;
  cursor: pointer;
  background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.14)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : "var(--t-border)")};
  color: ${(p) => p.$accent ?? "var(--t-textMuted)"};
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.26)` : "var(--t-inputBg)")};
    border-color: ${(p) => (p.$accent ? `${p.$accent}88` : "var(--t-borderStrong)")};
    box-shadow: ${(p) => (p.$accent ? `0 0 8px ${p.$accent}55` : "none")};
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
`;

export const MemoPagerInfo = styled.span<{ $accent?: string }>`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: ${(p) => (p.$accent ? `${p.$accent}cc` : "var(--t-textMuted)")};
`;

export const MemoDropWrap = styled.div`
  position: relative;
`;

export const MemoDropTrigger = styled.button<{ $accent?: string; $active?: boolean }>`
  height: 1.75rem;
  padding: 0 0.625rem;
  border-radius: 0.5rem;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  background: ${(p) =>
    p.$accent
      ? `rgba(${hexToRgb(p.$accent)}, ${p.$active ? 0.28 : 0.14})`
      : "var(--t-inputBg)"};
  border: 1px solid ${(p) =>
    p.$accent ? `${p.$accent}${p.$active ? "99" : "55"}` : "var(--t-border)"};
  color: ${(p) => p.$accent ?? "var(--t-textMuted)"};
  transition: all 0.15s;

  &:hover {
    background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.28)` : "var(--t-inputBg)")};
    box-shadow: ${(p) => (p.$accent ? `0 0 8px ${p.$accent}55` : "none")};
  }
`;

export const MemoDropMenu = styled.div<{ $accent?: string }>`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.25rem;
  min-width: 96px;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 10;
  background: var(--t-surface);
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : "var(--t-borderStrong)")};
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7);

  [data-theme="light"] & {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }
`;

export const MemoDropItem = styled.button<{ $accent?: string; $active?: boolean }>`
  width: 100%;
  text-align: left;
  padding: 0.5rem 1rem;
  font-size: 0.6875rem;
  border: none;
  cursor: pointer;
  color: ${(p) => (p.$active && p.$accent ? p.$accent : "var(--t-textMuted)")};
  background: transparent;
  transition: background 0.1s;

  &:hover {
    background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.12)` : "var(--t-inputBg)")};
  }
`;

export const MemoCustomInput = styled.input<{ $accent?: string }>`
  width: 3.5rem;
  height: 1.75rem;
  text-align: center;
  font-size: 0.6875rem;
  padding: 0 0.5rem;
  border-radius: 0.5rem;
  outline: none;
  background: ${(p) => (p.$accent ? `rgba(${hexToRgb(p.$accent)}, 0.08)` : "var(--t-inputBg)")};
  color: ${(p) => p.$accent ?? "var(--t-text)"};
  border: 1px solid ${(p) => (p.$accent ? `${p.$accent}55` : "var(--t-border)")};
`;
