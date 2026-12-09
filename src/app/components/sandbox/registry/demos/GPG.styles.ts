"use client";

import styled from "styled-components";
import { MUTED, MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── Demo styled helpers ─────────────────────────────────────────────────

export const DemoCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
`;

export const MutedNote = styled.span`
  font-size: 0.625rem;
  color: ${MUTED_TEXT};
`;

// ── GPG styled (tile visuals only — grid + pager come from the library GPG) ──

export const GpgTile = styled.div`
  aspect-ratio: 1;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid ${MUTED};
`;

export const GpgTileNum = styled.span`
  font-size: 10px;
  font-family: var(--font-geist-mono), monospace;
  color: ${MUTED_TEXT};
`;

// ── ACR styled ──────────────────────────────────────────────────────────

export const AcrViewportLabel = styled.span`
  font-size: 10px;
  font-family: var(--font-geist-mono), monospace;
  color: ${PINK};
`;

export const AcrGrid = styled.div<{ $cols: number }>`
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(${(p) => p.$cols}, 1fr);
  width: 320px;
`;

export const AcrTile = styled.div`
  aspect-ratio: 1;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid ${MUTED};
`;

// ── ECL styled ──────────────────────────────────────────────────────────

export const EclWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 448px;
`;

export const EclRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid ${MUTED};
`;

export const EclSectionLabel = styled.span`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${MUTED_TEXT};
`;

export const EclTrackBar = styled.div`
  flex: 1;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
`;

export const EclFill = styled.div<{ $pct: string }>`
  height: 100%;
  border-radius: 999px;
  width: ${(p) => p.$pct};
  background: rgba(0, 191, 255, 0.4);
`;

export const EclResetBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(0, 228, 253, 0.25);
  background: rgba(0, 228, 253, 0.08);
  color: rgba(0, 228, 253, 0.8);
  font-size: 11px;
`;

export const EclInput = styled.input`
  width: 40px;
  text-align: center;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  padding: 2px 4px;
`;

export const EclToggleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const EclToggleLabel = styled.span`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${PINK};
`;

// ── RRT demo ────────────────────────────────────────────────────────────
export const RrtList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  width: 100%;
  max-width: 360px;
`;

export const RrtRow = styled.button<{ $active?: boolean }>`
  all: unset;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  border-radius: 6px;
  background: ${(p) => (p.$active ? "rgba(255,255,255,0.06)" : "transparent")};
  border: 1px solid ${(p) => (p.$active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)")};
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.78);

  &:hover {
    background: rgba(255, 255, 255, 0.04);
  }

  [data-theme="light"] & {
    color: rgba(0, 0, 0, 0.72);
    border-color: rgba(0, 0, 0, 0.08);
    background: ${(p) => (p.$active ? "rgba(0,0,0,0.04)" : "transparent")};
  }
`;

export const RrtLabel = styled.span`
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
`;

export const RrtTag = styled.span`
  margin-left: auto;
  flex-shrink: 0;
  padding: 0.1rem 0.35rem;
  font-size: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-family: var(--font-geist-sans, system-ui), sans-serif;
  color: ${PINK};
  background: rgba(${PINK_RGB}, 0.15);
  border: 1px solid rgba(${PINK_RGB}, 0.6);
  border-radius: 999px;
  text-shadow: 0 0 4px rgba(${PINK_RGB}, 0.85);
  box-shadow:
    0 0 6px rgba(${PINK_RGB}, 0.5),
    inset 0 0 4px rgba(${PINK_RGB}, 0.25);

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.12);
    text-shadow: none;
    box-shadow: 0 0 4px rgba(${PINK_RGB}, 0.4);
  }
`;

export const RrtHint = styled.div`
  margin-top: 0.4rem;
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.45);
  [data-theme="light"] & { color: rgba(0, 0, 0, 0.5); }
`;
