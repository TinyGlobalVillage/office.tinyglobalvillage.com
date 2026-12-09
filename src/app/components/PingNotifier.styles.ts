// PingNotifier's styles — moved out of PingNotifier.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../theme";

export const COLOR_MEMO = "#a259ff";

// ── animations ───────────────────────────────────────────────────────────────
export const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

// ── styled components: MemoGallery ───────────────────────────────────────────

export const GalleryBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 300;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(6px);

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.4);
  }
`;

export const GalleryModal = styled.div`
  position: fixed;
  z-index: 301;
  display: flex;
  flex-direction: column;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(94vw, 480px);
  max-height: 80vh;
  background: rgba(8, 6, 20, 0.98);
  border: 1px solid ${COLOR_MEMO}44;
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.85), 0 0 60px ${COLOR_MEMO}18;

  [data-theme="light"] & {
    background: var(--t-bg);
    border-color: ${COLOR_MEMO}66;
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.15), 0 0 40px ${COLOR_MEMO}10;
  }
`;

export const GalleryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  flex-shrink: 0;
  border-bottom: 1px solid ${COLOR_MEMO}22;

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const GalleryHeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const GalleryHeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const GalleryTag = styled.span`
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${COLOR_MEMO};
`;

export const GallerySender = styled.span`
  font-size: 10px;
  font-weight: 600;
  color: ${COLOR_MEMO};
`;

export const PaginationDots = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const PaginationDot = styled.button<{ $active: boolean }>`
  border-radius: 9999px;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.2s;
  width: ${({ $active }) => ($active ? "18px" : "7px")};
  height: 7px;
  background: ${({ $active }) => ($active ? COLOR_MEMO : `${COLOR_MEMO}50`)};
  box-shadow: ${({ $active }) => ($active ? `0 0 8px ${COLOR_MEMO}` : "none")};
`;

export const GalleryCloseBtn = styled.button`
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  color: ${COLOR_MEMO};
  background: ${COLOR_MEMO}18;

  [data-theme="light"] & {
    background: ${COLOR_MEMO}10;
  }
`;

export const GalleryBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

export const GalleryContent = styled.p`
  font-size: 14px;
  line-height: 1.625;
  white-space: pre-wrap;
  color: ${COLOR_MEMO};

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const GalleryDate = styled.p`
  font-size: 10px;
  margin-top: 16px;
  font-weight: 600;
  color: ${COLOR_MEMO}90;
`;

export const GalleryActions = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
`;

export const GalleryActionBtn = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: ${COLOR_MEMO};
  background: ${COLOR_MEMO}18;
  border: 1px solid ${COLOR_MEMO}40;

  ${({ $danger }) =>
    $danger &&
    `
    &:hover {
      background: rgba(${rgb.red}, 0.2);
      border-color: rgba(${rgb.red}, 0.4);
      color: ${colors.red};
    }
  `}

  [data-theme="light"] & {
    background: ${COLOR_MEMO}08;
    border-color: ${COLOR_MEMO}30;
  }
`;

export const GalleryFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  flex-shrink: 0;
  border-top: 1px solid ${COLOR_MEMO}30;

  [data-theme="light"] & {
    border-top-color: var(--t-border);
  }
`;

export const GalleryNavBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  color: ${COLOR_MEMO};
  background: ${COLOR_MEMO}22;
  border: 1px solid ${COLOR_MEMO}44;

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  [data-theme="light"] & {
    background: ${COLOR_MEMO}0A;
    border-color: ${COLOR_MEMO}30;
  }
`;

export const GalleryPageInfo = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: ${COLOR_MEMO};
`;

// ── styled components: Toast cards ───────────────────────────────────────────

export const ToastCard = styled.div<{ $color: string }>`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  border-radius: 16px;
  padding: 12px 16px;
  background: rgba(6, 5, 16, 0.97);
  border: 1px solid ${({ $color }) => $color}44;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.75),
    0 0 24px ${({ $color }) => $color}16;
  backdrop-filter: blur(14px);

  [data-theme="light"] & {
    background: var(--t-bg);
    border-color: ${({ $color }) => $color}66;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1),
      0 0 16px ${({ $color }) => $color}10;
  }
`;

export const AccentBar = styled.div<{ $color: string }>`
  width: 2px;
  align-self: stretch;
  border-radius: 9999px;
  flex-shrink: 0;
  background: linear-gradient(
    to bottom,
    ${({ $color }) => $color},
    ${({ $color }) => $color}44
  );
`;

export const ToastContent = styled.div<{ $clickable: boolean }>`
  flex: 1;
  min-width: 0;
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};
`;

export const ToastSender = styled.p<{ $color: string }>`
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
  color: ${({ $color }) => $color};
`;

export const ToastBody = styled.p`
  font-size: 11px;
  line-height: 1.625;
  color: rgba(255, 255, 255, 0.65);

  [data-theme="light"] & {
    color: var(--t-textMuted);
  }
`;

export const ToastMemoHint = styled.p<{ $color: string }>`
  font-size: 9px;
  margin-top: 6px;
  font-weight: 600;
  color: ${({ $color }) => $color}88;
`;

export const DismissBtn = styled.button`
  color: rgba(255, 255, 255, 0.2);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  flex-shrink: 0;
  margin-top: 2px;
  transition: color 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.5);
  }

  [data-theme="light"] & {
    color: var(--t-textGhost);
    &:hover {
      color: var(--t-textMuted);
    }
  }
`;
