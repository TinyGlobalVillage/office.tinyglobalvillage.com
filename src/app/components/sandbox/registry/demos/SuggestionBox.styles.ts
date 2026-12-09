"use client";

import styled from "styled-components";
import { MUTED, PINK, PINK_RGB } from "./shared.styles";

// ── SuggestionBox styled ────────────────────────────────────────────────

export const SbWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

export const SbDashedBox = styled.div<{ $open: boolean }>`
  width: 140px;
  height: 100px;
  border-radius: 16px;
  border: 2px dashed ${(p) => (p.$open ? PINK : MUTED)};
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: border-color 0.2s;
`;

export const SbCta = styled.button`
  padding: 6px 16px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff4ecb, #a855f7);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(${PINK_RGB}, 0.3);
`;

export const SbModalPreview = styled.div`
  width: 220px;
  padding: 16px;
  border-radius: 12px;
  background: rgba(${PINK_RGB}, 0.04);
  border: 1px solid rgba(${PINK_RGB}, 0.2);
`;

export const SbModalTitle = styled.div`
  font-size: 10px;
  color: ${PINK};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
`;

export const SbLines = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const SbLine = styled.div<{ $color: string; $width: string }>`
  height: 6px;
  border-radius: 3px;
  background: ${(p) => p.$color};
  width: ${(p) => p.$width};
`;

export const SbFooter = styled.div`
  margin-top: 10px;
  display: flex;
  justify-content: center;
`;

export const SbSendBadge = styled.span`
  font-size: 9px;
  padding: 3px 10px;
  border-radius: 6px;
  background: linear-gradient(135deg, #ff4ecb, #a855f7);
  color: #fff;
  font-weight: 700;
`;
