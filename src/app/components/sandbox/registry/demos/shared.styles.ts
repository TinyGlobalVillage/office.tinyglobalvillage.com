"use client";

import styled from "styled-components";
import { colors, rgb } from "../../../../theme";

export const PINK = colors.pink;

export const PINK_RGB = rgb.pink;

export const MUTED = "rgba(255,255,255,0.18)";

export const MUTED_TEXT = "rgba(255,255,255,0.35)";

// ── Reusable highlighter ────────────────────────────────────────────────

export const HighlightWrap = styled.div`
  position: relative;
  display: inline-flex;
  padding: 8px;
  border-radius: 12px;
  border: 1px dashed rgba(${PINK_RGB}, 0.55);
  box-shadow: 0 0 22px rgba(${PINK_RGB}, 0.28),
    inset 0 0 12px rgba(${PINK_RGB}, 0.08);
  background: rgba(${PINK_RGB}, 0.04);

  [data-theme="light"] & {
    border-color: rgba(${PINK_RGB}, 0.35);
    box-shadow: 0 0 12px rgba(${PINK_RGB}, 0.1);
    background: rgba(${PINK_RGB}, 0.02);
  }
`;

export const HighlightLabel = styled.span`
  position: absolute;
  top: -9px;
  left: 10px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  padding: 1px 6px;
  background: rgba(6, 8, 12, 1);
  color: ${PINK};
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  border-radius: 4px;

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${PINK_RGB}, 0.3);
  }
`;

const DemoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
`;

export const MutedRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid ${MUTED};
`;

export const MutedLabel = styled.span`
  font-size: 0.75rem;
  color: ${MUTED_TEXT};
`;

// ── Lightswitch styled ──────────────────────────────────────────────────

export const LsTrack = styled.button<{ $on: boolean; $highlighted?: boolean }>`
  position: relative;
  width: 44px;
  height: 18px;
  border-radius: 999px;
  border: 1px solid
    ${(p) =>
      p.$on
        ? `rgba(${p.$highlighted ? PINK_RGB : "255,255,255"}, 0.7)`
        : "rgba(255,255,255,0.15)"};
  background: ${(p) =>
    p.$on
      ? `rgba(${p.$highlighted ? PINK_RGB : "255,255,255"}, 0.18)`
      : "rgba(255,255,255,0.04)"};
  box-shadow: ${(p) =>
    p.$on && p.$highlighted
      ? `0 0 12px rgba(${PINK_RGB}, 0.5)`
      : "none"};
  transition: all 0.2s;
`;

export const LsThumb = styled.span<{ $on: boolean; $highlighted?: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "26px" : "2px")};
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${(p) =>
    p.$on
      ? p.$highlighted
        ? PINK
        : "rgba(255,255,255,0.4)"
      : "rgba(255,255,255,0.3)"};
  box-shadow: ${(p) =>
    p.$on && p.$highlighted
      ? `0 0 10px rgba(${PINK_RGB}, 0.8), 0 0 2px rgba(${PINK_RGB}, 1)`
      : "0 1px 2px rgba(0,0,0,0.3)"};
  transition: all 0.2s;
`;

// ── Drawer / DrawerIcon / DrawerMenuButton / NeonButton / concrete-drawer demos ─

export const DrawerWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  padding: 0.75rem;
  width: 100%;
`;

export const DrawerCaption = styled.p`
  margin: 0;
  font-size: 0.6875rem;
  color: rgba(255, 255, 255, 0.45);
  text-align: center;
  line-height: 1.4;
  max-width: 36ch;
`;
