"use client";

import styled from "styled-components";
import { colors, rgb } from "../../../../theme";

// ── TgvNav / UnifiedBottomBar demos (non-fixed mock replicas — both real
// components are position:fixed viewport chrome, so the demos render scaled
// inline mocks; the balloon is the real TgvBalloon brand mark) ──────────────
export const TgvNavDemoWrap = styled.div`
  display: grid;
  gap: 10px;
  width: min(460px, 100%);
`;

export const TgvNavDemoBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.625rem 1rem;
  border-radius: 1rem;
  background: rgba(${rgb.pink}, 0.03);
  border: 1px solid rgba(${rgb.pink}, 0.12);
`;

export const TgvNavDemoTrigger = styled.button<{ $open?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 2rem;
  padding: 0 0.75rem 0 0.5rem;
  border-radius: 0.5rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  cursor: pointer;
  background: ${(p) => (p.$open ? `rgba(${rgb.pink}, 0.25)` : `rgba(${rgb.pink}, 0.08)`)};
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};
`;

export const TgvNavDemoMenu = styled.div`
  border-radius: 0.75rem;
  overflow: hidden;
  min-width: 200px;
  width: max-content;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.pink}, 0.25);
  box-shadow: 0 8px 40px rgba(${rgb.pink}, 0.12);
`;

export const TgvNavDemoItem = styled.div<{ $accent?: string }>`
  padding: 0.5rem 0.875rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) => p.$accent ?? "var(--t-textFaint)"};
`;

export const TgvNavDemoTab = styled.div`
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 4px 14px;
  border-radius: 0 0 10px 10px;
  border: 1px solid rgba(${rgb.pink}, 0.35);
  border-top: none;
  background: rgba(${rgb.pink}, 0.12);
  color: ${colors.pink};
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
`;
