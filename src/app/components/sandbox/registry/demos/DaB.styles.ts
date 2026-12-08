"use client";

import styled from "styled-components";

// ── DaB (Dashed+Add Button) demo ────────────────────────────────────────
export const DabRow = styled.div`
  display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: flex-start;
`;

export const DabTile = styled.button<{ $accent: string; $accentRgb: string }>`
  display: flex; align-items: center; justify-content: center;
  gap: 0.45rem;
  min-width: 160px;
  min-height: 72px;
  padding: 0.85rem 1.1rem;
  border-radius: 12px;
  background: color-mix(in srgb, ${p => p.$accent} 4%, transparent);
  border: 1.5px dashed color-mix(in srgb, ${p => p.$accent} 45%, transparent);
  color: ${p => p.$accent};
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${p => p.$accentRgb}, 0.08);
    border-color: color-mix(in srgb, ${p => p.$accent} 70%, transparent);
    box-shadow: 0 0 14px rgba(${p => p.$accentRgb}, 0.25);
  }
`;

export const DabForm = styled.div<{ $accent: string; $accentRgb: string }>`
  display: flex; flex-direction: column; gap: 0.45rem;
  min-width: 220px;
  padding: 0.65rem 0.75rem;
  border-radius: 12px;
  background: rgba(${p => p.$accentRgb}, 0.06);
  border: 1.5px dashed color-mix(in srgb, ${p => p.$accent} 55%, transparent);
`;

export const DabInput = styled.input<{ $accent: string }>`
  width: 100%;
  padding: 0.45rem 0.6rem;
  font-size: 0.8125rem;
  background: var(--t-inputBg);
  border-radius: 6px;
  border: 1px solid var(--t-border);
  color: var(--t-text);
  outline: none;
  &:focus { border-color: ${p => p.$accent}; }
`;

export const DabActions = styled.div`
  display: flex; gap: 0.4rem; justify-content: flex-end;
`;

export const DabBtn = styled.button<{ $accent?: string; $accentRgb?: string; $ghost?: boolean }>`
  padding: 0.35rem 0.7rem;
  font-size: 0.6875rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  background: ${p => p.$ghost ? "transparent" : `rgba(${p.$accentRgb}, 0.18)`};
  border: 1px solid ${p => p.$ghost ? "var(--t-border)" : `rgba(${p.$accentRgb}, 0.55)`};
  color: ${p => p.$ghost ? "var(--t-textMuted)" : (p.$accent ?? "var(--t-text)")};
  &:hover { opacity: 0.9; }
`;
