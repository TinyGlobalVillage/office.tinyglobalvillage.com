"use client";

/**
 * Generic confirmation modal — matches the existing TGV Office modal styling
 * (uses the shared ModalBackdrop/ModalContainer/ModalHeader/ModalBody/CloseBtn
 * primitives from app/styled.ts).
 *
 * Two intents:
 *   - "danger"  — pink accent, destructive. Default for permanent-delete flows.
 *   - "primary" — cyan accent, neutral confirm.
 */

import { type ReactNode } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "../../theme";
import { ModalContainer, ModalHeader, ModalHeaderLeft, ModalTitle, ModalBody, CloseBtn } from "../../styled";
import { ConfirmBackdrop, Footer, Btn, Detail, Message } from "./ConfirmModal.styles";

type Intent = "danger" | "primary";

type Props = {
  open: boolean;
  title: string;
  message: string;
  detail?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  intent?: Intent;
  /** Notice mode: hide the cancel button (OK-only dialogs, alert() replacement). */
  hideCancel?: boolean;
  /** Optional slot between detail and the footer (e.g. the prompt input). */
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
};

export default function ConfirmModal({
  open,
  title,
  message,
  detail,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  intent = "danger",
  hideCancel = false,
  children,
  onConfirm,
  onCancel,
}: Props) {
  useEscapeToClose({ open, onClose: onCancel });

  if (!open) return null;

  const accent = intent === "danger" ? "pink" : "cyan";
  const titleColor = intent === "danger" ? colors.pink : colors.cyan;

  return (
    <ConfirmBackdrop data-tgv-modal="1" onClick={onCancel}>
      <ModalContainer
        $accent={accent}
        $maxWidth="28rem"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle id="confirm-modal-title" $color={titleColor}>{title}</ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onCancel} aria-label="Cancel">×</CloseBtn>
        </ModalHeader>
        <ModalBody>
          <Message>{message}</Message>
          {detail && <Detail>{detail}</Detail>}
          {children}
          <Footer>
            {!hideCancel && <Btn $variant="ghost" onClick={onCancel}>{cancelLabel}</Btn>}
            <Btn $variant={intent === "danger" ? "danger" : "primary"} onClick={onConfirm} autoFocus>
              {confirmLabel}
            </Btn>
          </Footer>
        </ModalBody>
      </ModalContainer>
    </ConfirmBackdrop>
  );
}
