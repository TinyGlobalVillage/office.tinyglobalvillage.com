"use client";

import styled from "styled-components";
import { colors, rgb } from "../../../../theme";

// ── Registry ────────────────────────────────────────────────────────────
// Entries are sorted alphabetically by `name` within each category, and
// `CATEGORIES` below is sorted alphabetically by category name. Array order
// drives render order in SandboxModal, so keep new entries inserted in the
// correct alphabetical position — don't just append.
// ── Admin Wizard (Preview Toggle) demo ──────────────────────────────────
export const AwWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  width: 100%;
  max-width: 360px;
`;

export const AwMutedLine = styled.div`
  font-size: 0.72rem;
  color: var(--t-textMuted);
  letter-spacing: 0.02em;
`;

export const AwPreviewBar = styled.div<{ $on: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.4)` : "rgba(245,158,11,0.5)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.06)` : "rgba(245,158,11,0.08)")};
`;

export const AwPreviewText = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--t-text);
`;

export const AwToggle = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  cursor: pointer;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--t-text);
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.55)` : "rgba(245,158,11,0.55)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "rgba(245,158,11,0.12)")};
`;

export const AwKnob = styled.span<{ $on: boolean }>`
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.cyan : "#f59e0b")};
  box-shadow: 0 0 8px ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "rgba(245,158,11,0.6)")};
`;
