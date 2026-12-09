"use client";

import styled from "styled-components";
import { PINK, PINK_RGB } from "./shared.styles";

// ── React Three Fiber demos ─────────────────────────────────────────────
// Constrained-size demo wrappers for the r3f primitives. The fullscreen
// planet demos render a placeholder instead of trying to embed a
// position:fixed canvas inside a sandbox cell.

// Click-to-open card. The card itself is a small thumbnail with a label;
// clicking it opens R3FPreviewModal with the actual scene rendered inside
// a controlled-viewport Stage. This is the only practical way to host
// fullscreen / position:fixed r3f canvases in a sandbox cell.
export const R3FCard = styled.button`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  max-width: 320px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px dashed rgba(${PINK_RGB}, 0.45);
  background: rgba(${PINK_RGB}, 0.04);
  color: rgba(255, 255, 255, 0.85);
  font-size: 12px;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  font: inherit;
  &:hover {
    background: rgba(${PINK_RGB}, 0.08);
    border-color: rgba(${PINK_RGB}, 0.7);
  }
`;

export const R3FCardLabel = styled.span`
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: ${PINK};
  font-size: 11px;
`;

export const R3FCardHint = styled.span`
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
`;

export const ModalFill = styled.div`
  position: absolute;
  inset: 0;
`;

export const CenteredCaption = styled.div`
  color: #00ffff;
  font-size: 14px;
  text-align: center;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.4);
`;

export const PortalStageCenter = styled.div`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
`;

export const PortalStageBox = styled.div`
  width: 100%;
  max-width: 520px;
  /* CRITICAL: PortalShell sizes via 100cqi, which resolves to the nearest
     ancestor with container-type. Without this, the portal canvas would
     expand to the modal Stage width instead of staying inside 520px. */
  container-type: inline-size;
`;
