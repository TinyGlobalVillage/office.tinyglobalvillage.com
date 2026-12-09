"use client";

import styled from "styled-components";
import { colors, rgb } from "../../../../theme";
import { MUTED, MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── TPG styled ──────────────────────────────────────────────────────────

const TpgTable = styled.div`
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid ${MUTED};
`;

const TpgTableRow = styled.div<{ $alt?: boolean; $last?: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0.5rem 1rem;
  border-bottom: ${(p) => (p.$last ? "none" : `1px solid ${MUTED}`)};
  background: ${(p) => (p.$alt ? "rgba(255,255,255,0.02)" : "transparent")};
`;

const TpgMono = styled.span`
  font-size: 11px;
  font-family: var(--font-geist-mono), monospace;
  color: ${MUTED_TEXT};
`;

const Spacer = styled.span`
  flex: 1;
`;

const TpgDash = styled.span`
  font-size: 10px;
  color: rgba(255, 255, 255, 0.2);
`;

const TpgControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const TpgPageInfo = styled.span`
  color: ${PINK};
  font-size: 11px;
  font-weight: 600;
`;

const TpgSmallBtn = styled.button`
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  background: rgba(${PINK_RGB}, 0.12);
  color: ${PINK};
  font-size: 11px;
`;

const TpgSelect = styled.select`
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  background: rgba(6, 8, 12, 0.9);
  color: ${PINK};
  font-size: 11px;
`;

const TpgNavBtn = styled.button<{ $disabled?: boolean }>`
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  background: rgba(${PINK_RGB}, 0.12);
  color: ${PINK};
  font-size: 12px;
  opacity: ${(p) => (p.$disabled ? 0.4 : 1)};
`;

// ── DDM demo ────────────────────────────────────────────────────────────
// ── TPG demo — canonical Table Pagination Group ───────────────────────
export const TpgDemoWrap = styled.div`
  --tpg-accent: ${colors.cyan};
  --tpg-accent-rgb: ${rgb.cyan};
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 360px;
  padding: 0.75rem 1rem;
  border-radius: 0.625rem;
  background: rgba(${rgb.cyan}, 0.05);
  border: 1px solid rgba(${rgb.cyan}, 0.2);
`;

export const TpgDemoRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  padding: 0.25rem 0;
  border-bottom: 1px dashed rgba(${rgb.cyan}, 0.15);
  &:last-of-type { border-bottom: none; }
`;
