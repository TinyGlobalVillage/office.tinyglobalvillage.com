"use client";

/**
 * AlertSettingsModal — Front Desk gold modal wrapping the reusable
 * AlertSettingsPanel. Opened by the gear in the Scheduled-alerts section.
 * (The same panel is also embedded directly in the Profile.)
 */

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CloseBtn } from "../../styled";
import AlertSettingsPanel from "./AlertSettingsPanel";
import { Backdrop, Shell, Header, Title, Body } from "./AlertSettingsModal.styles";

export default function AlertSettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <Backdrop onClick={onClose}>
      <Shell onClick={(e) => e.stopPropagation()}>
        <Header>
          <Title>Alert preferences</Title>
          <CloseBtn onClick={onClose} title="Close">✕</CloseBtn>
        </Header>
        <Body>
          <AlertSettingsPanel />
        </Body>
      </Shell>
    </Backdrop>,
    document.body
  );
}
