// ConfirmModal's styles — moved out of ConfirmModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { ModalBackdrop } from "../../styled";

// A confirm spawned FROM another modal must stack above it. The shared ModalBackdrop
// sits at z-index 100, but callers live higher (e-sign modals 1000, MediaConverter
// 10500, ChatDrawer 11000) — so this dialog gets its own top layer.
export const ConfirmBackdrop = styled(ModalBackdrop)`
  z-index: 12000;
`;

export const Footer = styled.div`
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
  margin-top: 1.25rem;
`;

export const Btn = styled.button<{ $variant: "primary" | "danger" | "ghost" }>`
  appearance: none;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.55rem 1rem;
  border-radius: 0.5rem;
  border: 1px solid
    ${({ $variant }) =>
      $variant === "danger"
        ? `rgba(${rgb.pink}, 0.5)`
        : $variant === "primary"
          ? `rgba(${rgb.cyan}, 0.5)`
          : "var(--t-border)"};
  background: ${({ $variant }) =>
    $variant === "danger"
      ? `rgba(${rgb.pink}, 0.12)`
      : $variant === "primary"
        ? `rgba(${rgb.cyan}, 0.12)`
        : "transparent"};
  color: ${({ $variant }) =>
    $variant === "danger" ? colors.pink : $variant === "primary" ? colors.cyan : "var(--t-text)"};
  transition: background 0.15s ease, transform 0.05s ease;
  &:hover:not(:disabled) {
    background: ${({ $variant }) =>
      $variant === "danger"
        ? `rgba(${rgb.pink}, 0.22)`
        : $variant === "primary"
          ? `rgba(${rgb.cyan}, 0.22)`
          : "var(--t-inputBg)"};
  }
  &:active:not(:disabled) { transform: translateY(1px); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const Detail = styled.div`
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: var(--t-textFaint);
  line-height: 1.5;
`;

export const Message = styled.div`
  font-size: 0.95rem;
  color: var(--t-text);
  line-height: 1.5;
`;
