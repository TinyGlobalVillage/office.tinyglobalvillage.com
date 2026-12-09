"use client";

import styled from "styled-components";
import { MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── LDM styled ──────────────────────────────────────────────────────────

export const LdmWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`;

export const LdmPreview = styled.div<{ $dark: boolean }>`
  padding: 24px;
  border-radius: 16px;
  background: ${(p) =>
    p.$dark ? "rgba(10,10,10,0.95)" : "rgba(248,246,243,0.95)"};
  border: ${(p) =>
    p.$dark
      ? "1px solid rgba(255,255,255,0.08)"
      : "1px solid rgba(0,0,0,0.08)"};
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
`;

export const LdmModeLabel = styled.span<{ $dark: boolean }>`
  font-size: 10px;
  color: ${(p) => (p.$dark ? MUTED_TEXT : "rgba(0,0,0,0.4)")};
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-weight: 700;
`;

export const LdmToggleBtn = styled.button<{ $dark: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: ${(p) =>
    p.$dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"};
  border: ${(p) =>
    p.$dark
      ? "1px solid rgba(255,255,255,0.12)"
      : "1px solid rgba(0,0,0,0.12)"};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
`;

export const LdmAlertBox = styled.div`
  padding: 16px;
  border-radius: 12px;
  background: rgba(${PINK_RGB}, 0.04);
  border: 1px solid rgba(${PINK_RGB}, 0.2);
  text-align: center;
  max-width: 220px;
`;

export const LdmAlertTitle = styled.div`
  font-size: 10px;
  color: ${PINK};
  font-weight: 700;
  margin-bottom: 8px;
`;

export const LdmAlertActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
`;

export const LdmStayBtn = styled.button`
  font-size: 9px;
  padding: 4px 10px;
  border-radius: 6px;
  background: linear-gradient(135deg, #ff4ecb, #a855f7);
  color: #fff;
  font-weight: 700;
  border: none;
  cursor: pointer;
`;

export const LdmSwitchBtn = styled.button`
  font-size: 9px;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
`;
