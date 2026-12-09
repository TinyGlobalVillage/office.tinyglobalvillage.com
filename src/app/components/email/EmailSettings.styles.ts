// EmailSettings's styles — moved out of EmailSettings.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { ModalBackdrop, CloseBtn } from "../../styled";

/* ------------------------------------------------------------------ */
/*  Styled                                                             */
/* ------------------------------------------------------------------ */

export const Backdrop = styled(ModalBackdrop)`
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const Container = styled.div`
  width: 100%;
  max-width: 28rem;
  margin: 0 16px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-height: 80vh;
  background: rgba(10, 13, 18, 0.99);
  border: 1px solid rgba(${rgb.cyan}, 0.18);
  box-shadow: 0 20px 80px rgba(0, 0, 0, 0.8);

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.99);
    border-color: var(--t-border);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const HeaderTitle = styled.span`
  font-size: 14px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.85);

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const CloseButton = styled(CloseBtn)`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  [data-theme="light"] & {
    color: var(--t-textFaint);
    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
`;

export const ScrollBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const LoadingText = styled.div`
  text-align: center;
  padding: 32px 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const SectionTitle = styled.h3`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 700;
  margin: 0 0 12px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const ToggleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const ToggleRow = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  [data-theme="light"] & {
    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }
  }
`;

export const ToggleInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

export const ToggleName = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const ToggleDesc = styled.div`
  font-size: 10px;
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const SwitchTrack = styled.div<{ $on: boolean }>`
  width: 36px;
  height: 20px;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s;
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.4)` : "rgba(255, 255, 255, 0.1)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "rgba(255, 255, 255, 0.15)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.3)` : "rgba(0, 0, 0, 0.1)")};
    border-color: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.5)` : "rgba(0, 0, 0, 0.15)")};
  }
`;

export const SwitchThumb = styled.div<{ $on: boolean }>`
  position: absolute;
  top: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  transition: all 0.15s;
  left: ${(p) => (p.$on ? "calc(100% - 16px)" : "2px")};
  background: ${(p) => (p.$on ? colors.cyan : "rgba(255, 255, 255, 0.3)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$on ? colors.cyan : "rgba(0, 0, 0, 0.25)")};
  }
`;

export const SubLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 6px;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.6));
`;

export const AccountList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
`;

export const AccountBtn = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  text-align: left;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.12)` : "rgba(255, 255, 255, 0.04)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.35)` : "rgba(255, 255, 255, 0.08)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.08)` : "var(--t-surface)")};
    border-color: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.3)` : "var(--t-border)")};
  }
`;

export const RadioDot = styled.div<{ $active: boolean }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  background: ${(p) => (p.$active ? colors.cyan : "rgba(255, 255, 255, 0.2)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? colors.cyan : "rgba(0, 0, 0, 0.15)")};
  }
`;

export const AccountLabel = styled.span<{ $active: boolean }>`
  font-size: 11px;
  font-weight: 600;
  color: ${(p) => (p.$active ? colors.cyan : "rgba(255, 255, 255, 0.6)")};

  [data-theme="light"] & {
    color: ${(p) => (p.$active ? colors.cyan : "var(--t-textMuted)")};
  }
`;

export const AccountEmail = styled.span`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const ChipRow = styled.div`
  display: flex;
  gap: 6px;
`;

export const Chip = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 6px;
  font-size: 10px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.15)` : "rgba(255, 255, 255, 0.04)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.35)` : "rgba(255, 255, 255, 0.08)")};
  color: ${(p) => (p.$active ? colors.cyan : "rgba(255, 255, 255, 0.4)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.1)` : "var(--t-surface)")};
    border-color: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.3)` : "var(--t-border)")};
    color: ${(p) => (p.$active ? colors.cyan : "var(--t-textMuted)")};
  }
`;

export const ZoomChip = styled(Chip)`
  font-family: monospace;
  font-weight: 700;
`;

export const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  flex-shrink: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.07);

  [data-theme="light"] & {
    border-top-color: var(--t-border);
  }
`;

export const CancelBtn = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.15s;
  color: rgba(255, 255, 255, 0.4);
  background: none;
  border: none;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  [data-theme="light"] & {
    color: var(--t-textMuted);
    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
`;

export const SaveBtn = styled.button<{ $saved: boolean }>`
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) =>
    p.$saved ? `rgba(${rgb.green}, 0.15)` : `rgba(${rgb.cyan}, 0.15)`};
  border: 1px solid
    ${(p) =>
      p.$saved ? `rgba(${rgb.green}, 0.35)` : `rgba(${rgb.cyan}, 0.35)`};
  color: ${(p) => (p.$saved ? `rgba(${rgb.green}, 0.9)` : colors.cyan)};

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  [data-theme="light"] & {
    background: ${(p) =>
      p.$saved ? `rgba(${rgb.green}, 0.1)` : `rgba(${rgb.cyan}, 0.1)`};
  }
`;
