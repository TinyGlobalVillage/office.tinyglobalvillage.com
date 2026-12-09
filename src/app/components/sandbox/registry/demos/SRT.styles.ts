"use client";

import styled from "styled-components";
import { MUTED, MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── SRT styled ──────────────────────────────────────────────────────────

export const SrtWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 448px;
`;

export const SrtRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.5rem 0.75rem;
  width: 100%;
  min-width: 360px;
`;

export const SrtLabel = styled.span<{ $active?: boolean }>`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  width: 56px;
  color: ${(p) => (p.$active ? PINK : MUTED_TEXT)};
`;

export const SrtSlider = styled.input`
  flex: 1;
  accent-color: ${PINK};
`;

export const SrtResetBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  background: rgba(${PINK_RGB}, 0.15);
  color: ${PINK};
  font-size: 11px;
`;

export const SrtValueInput = styled.input`
  width: 48px;
  text-align: center;
  border-radius: 4px;
  font-size: 12px;
  padding: 2px 4px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  color: ${PINK};
  font-variant-numeric: tabular-nums;
`;

export const SrtMutedRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid ${MUTED};
`;

export const SrtMutedTrack = styled.div`
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
`;

export const SrtMutedFill = styled.div<{ $pct: string }>`
  height: 100%;
  border-radius: 999px;
  width: ${(p) => p.$pct};
  background: rgba(255, 255, 255, 0.15);
`;

export const SrtMutedVal = styled.span`
  font-size: 10px;
  color: ${MUTED_TEXT};
`;

// ── Reset Button styled ─────────────────────────────────────────────────

export const RstWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 448px;
`;

export const RstRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid ${MUTED};
`;

export const RstLabel = styled.span<{ $active?: boolean }>`
  font-size: 11px;
  width: 56px;
  color: ${(p) => (p.$active ? "rgba(255,255,255,0.85)" : MUTED_TEXT)};
`;

export const RstMutedResetBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(0, 228, 253, 0.2);
  background: rgba(0, 228, 253, 0.05);
  color: rgba(0, 228, 253, 0.4);
  font-size: 10px;
`;

export const RstHighlightBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  background: rgba(${PINK_RGB}, 0.15);
  color: ${PINK};
  font-size: 12px;
  font-weight: 700;
`;

export const RstActiveFill = styled.div<{ $pct: string }>`
  height: 100%;
  border-radius: 999px;
  width: ${(p) => p.$pct};
  background: rgba(0, 191, 255, 0.4);
`;

export const RstMonoVal = styled.span`
  font-size: 10px;
  font-family: var(--font-geist-mono), monospace;
  color: rgba(255, 255, 255, 0.5);
`;
