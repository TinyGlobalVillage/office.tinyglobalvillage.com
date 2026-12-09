// MessageView's styles — moved out of MessageView.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { ModalBackdrop, CloseBtn } from "../../styled";

/* ------------------------------------------------------------------ */
/*  Styled                                                             */
/* ------------------------------------------------------------------ */

export const Root = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
`;

export const CenteredMsg = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
`;

export const LoadingLabel = styled.div`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const EmptyWrap = styled.div`
  text-align: center;
  color: rgba(255, 255, 255, 0.15);

  [data-theme="light"] & {
    color: var(--t-textGhost);
  }
`;

export const EmptyIcon = styled.div`
  font-size: 30px;
  margin-bottom: 8px;
`;

export const EmptyText = styled.div`
  font-size: 11px;
`;

export const HeaderPane = styled.div`
  flex-shrink: 0;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const Subject = styled.h2`
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 12px;
  color: rgba(255, 255, 255, 0.9);

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const MetaBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  margin-bottom: 12px;
  color: rgba(255, 255, 255, 0.4);

  [data-theme="light"] & {
    color: var(--t-textMuted);
  }
`;

export const MetaRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 4px;
`;

export const MetaLabel = styled.span`
  font-weight: 600;
  flex-shrink: 0;
  min-width: 30px;
  color: rgba(255, 255, 255, 0.25);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const MetaValue = styled.span<{ $dim?: boolean }>`
  color: ${(p) => (p.$dim ? "rgba(255, 255, 255, 0.5)" : "rgba(255, 255, 255, 0.7)")};

  [data-theme="light"] & {
    color: ${(p) => (p.$dim ? "var(--t-textMuted)" : "var(--t-text)")};
  }
`;

export const AttachmentRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
`;

export const AttachmentChip = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 10px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.5);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: var(--t-border);
    color: var(--t-textMuted);
  }
`;

export const AttachmentSize = styled.span`
  color: rgba(255, 255, 255, 0.25);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const ActionBar = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const ReplyBtn = styled.button`
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 600;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.1);
  border: 1px solid rgba(${rgb.cyan}, 0.25);
  color: ${colors.cyan};

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

export const ActionsWrap = styled.div`
  position: relative;
`;

export const ActionsBtn = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 600;
  transition: all 0.15s;
  cursor: pointer;
  background: ${(p) => (p.$open ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.05)")};
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.5);

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  [data-theme="light"] & {
    background: ${(p) => (p.$open ? "rgba(0, 0, 0, 0.06)" : "var(--t-surface)")};
    border-color: var(--t-border);
    color: var(--t-textMuted);
  }
`;

export const Chevron = styled.svg<{ $open: boolean }>`
  transform: ${(p) => (p.$open ? "rotate(180deg)" : "none")};
  transition: transform 0.15s;
`;

export const ActionsDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  border-radius: 12px;
  overflow: hidden;
  z-index: 50;
  min-width: 200px;
  background: rgba(8, 10, 16, 0.99);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.8);

  [data-theme="light"] & {
    background: #fff;
    border-color: var(--t-border);
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12);
  }
`;

export const ActionDivider = styled.div`
  height: 1px;
  background: rgba(255, 255, 255, 0.06);
  margin: 3px 0;

  [data-theme="light"] & {
    background: var(--t-border);
  }
`;

export const ActionItem = styled.button<{ $danger?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 500;
  text-align: left;
  transition: background 0.1s;
  background: none;
  border: none;
  cursor: pointer;
  color: ${(p) => (p.$danger ? "rgba(255, 100, 100, 0.8)" : "rgba(255, 255, 255, 0.65)")};

  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }

  [data-theme="light"] & {
    color: ${(p) => (p.$danger ? colors.red : "var(--t-text)")};
    &:hover {
      background: rgba(0, 0, 0, 0.04);
    }
  }
`;

export const ActionIcon = styled.span<{ $danger?: boolean }>`
  width: 16px;
  text-align: center;
  flex-shrink: 0;
  font-size: 10px;
  color: ${(p) => (p.$danger ? "rgba(255, 100, 100, 0.6)" : "rgba(255, 255, 255, 0.3)")};

  [data-theme="light"] & {
    color: ${(p) => (p.$danger ? `rgba(${rgb.red}, 0.6)` : "var(--t-textFaint)")};
  }
`;

export const BodyPane = styled.div`
  flex: 1;
  overflow: hidden;
`;

export const TextBody = styled.div`
  height: 100%;
  overflow-y: auto;
  padding: 12px 16px;
`;

export const TextPre = styled.pre`
  font-size: 11px;
  white-space: pre-wrap;
  font-family: monospace;
  line-height: 1.625;
  color: rgba(255, 255, 255, 0.6);

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const HtmlFrame = styled.iframe`
  width: 100%;
  height: 100%;
  border: none;
  background: transparent;
`;

/* --- RawMessageModal styled --- */

export const RawBackdrop = styled(ModalBackdrop)`
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const RawContainer = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  width: min(96vw, 720px);
  max-height: 80vh;
  background: rgba(8, 10, 16, 0.99);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.8);

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.99);
    border-color: var(--t-border);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.15);
  }
`;

export const RawHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const RawTitle = styled.span`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.4);

  [data-theme="light"] & {
    color: var(--t-textMuted);
  }
`;

export const RawCloseBtn = styled(CloseBtn)`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.35);
  background: none;
  border: none;
  cursor: pointer;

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

export const RawBody = styled.pre`
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  font-size: 11px;
  font-family: monospace;
  line-height: 1.625;
  white-space: pre-wrap;
  color: rgba(255, 255, 255, 0.6);
  scrollbar-width: thin;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;
