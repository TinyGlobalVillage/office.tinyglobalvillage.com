"use client";

import styled from "styled-components";
import { MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── TSG styled ──────────────────────────────────────────────────────────

export const TsgWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 512px;
`;

export const TsgControlBar = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  width: 100%;
  min-width: 360px;
  background: rgba(${PINK_RGB}, 0.04);
`;

export const TsgToggleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const TsgToggleLabel = styled.span<{ $active?: boolean }>`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) => (p.$active ? PINK : MUTED_TEXT)};
`;

export const TsgPinkLabel = styled.span`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${PINK};
`;
