"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Backdrop, Frame, Header, HeaderTitle, BackBtn, Stage } from "./R3FPreviewModal.styles";

export type R3FPreviewModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export default function R3FPreviewModal({ title, onClose, children }: R3FPreviewModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // On the shared Escape stack this nested preview is topmost, so it closes
  // first without racing the SandboxModal underneath — no capture hack needed.
  useEscapeToClose({ open: true, onClose });

  if (!mounted) return null;

  const node = (
    <Backdrop onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Frame>
        <Header>
          <HeaderTitle>{title}</HeaderTitle>
          <BackBtn onClick={onClose} aria-label="Back to Sandbox">← Back to Sandbox</BackBtn>
        </Header>
        <Stage>{children}</Stage>
      </Frame>
    </Backdrop>
  );

  return createPortal(node, document.body);
}
