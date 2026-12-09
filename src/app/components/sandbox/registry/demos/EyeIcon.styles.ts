"use client";

import styled from "styled-components";
import { PINK, PINK_RGB } from "./shared.styles";

// ── EyeIcon styled ──────────────────────────────────────────────────────

export const EyeWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 448px;
`;

export const EyeBtnStyled = styled.button<{ $visible: boolean; $highlighted?: boolean }>`
  width: 22px;
  height: 22px;
  border-radius: 4px;
  border: 1px solid
    rgba(
      ${(p) => (p.$highlighted ? PINK_RGB : "0,228,253")},
      ${(p) => (p.$visible ? 0.5 : 0.2)}
    );
  background: rgba(
    ${(p) => (p.$highlighted ? PINK_RGB : "0,228,253")},
    ${(p) => (p.$visible ? 0.15 : 0.04)}
  );
  color: ${(p) =>
    p.$visible
      ? p.$highlighted
        ? PINK
        : "rgba(0,228,253,0.6)"
      : "rgba(255,255,255,0.3)"};
  box-shadow: ${(p) =>
    p.$visible && p.$highlighted
      ? `0 0 10px rgba(${PINK_RGB}, 0.5)`
      : "none"};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
`;

export const EyeRowLabel = styled.span`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
`;
