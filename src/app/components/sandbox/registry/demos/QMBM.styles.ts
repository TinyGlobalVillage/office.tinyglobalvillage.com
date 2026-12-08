"use client";

import styled from "styled-components";
import { MUTED, MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── QMBM styled ─────────────────────────────────────────────────────────

export const QmbmBubbleStyled = styled.button<{ $highlighted?: boolean }>`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid
    rgba(${(p) => (p.$highlighted ? PINK_RGB : "247,183,0")}, 0.6);
  background: rgba(
    ${(p) => (p.$highlighted ? PINK_RGB : "247,183,0")},
    0.15
  );
  color: ${(p) => (p.$highlighted ? PINK : "rgba(247,183,0,0.6)")};
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  box-shadow: ${(p) =>
    p.$highlighted
      ? `0 0 8px rgba(${PINK_RGB}, 0.5)`
      : "none"};
`;

export const QmbmWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 448px;
  min-height: 200px;
`;

export const QmbmFieldRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const QmbmFieldLabel = styled.label`
  font-size: 12px;
  color: ${MUTED_TEXT};
`;

export const QmbmFieldLabelActive = styled.label`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
`;

export const QmbmInput = styled.input`
  width: 100%;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid ${MUTED};
  color: ${MUTED_TEXT};
`;

export const QmbmRelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
`;

export const QmbmCard = styled.div`
  position: absolute;
  top: 26px;
  left: 0;
  z-index: 10;
  width: 260px;
  padding: 12px;
  border-radius: 10px;
  background: rgba(6, 8, 12, 0.98);
  border: 1px solid rgba(${PINK_RGB}, 0.45);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7),
    0 0 16px rgba(${PINK_RGB}, 0.2);
`;

export const QmbmCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

export const QmbmCardTitle = styled.span`
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${PINK};
`;

export const QmbmCloseBtn = styled.button`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  background: none;
  border: none;
  cursor: pointer;
`;

export const QmbmCardBody = styled.p`
  font-size: 11px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
`;

// ── DDM styled ──────────────────────────────────────────────────────────

export const DdmWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 448px;
  min-height: 200px;
`;

export const DdmFieldLabel = styled.label`
  font-size: 12px;
  color: ${MUTED_TEXT};
`;

export const DdmMutedBtn = styled.button`
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 11px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid ${MUTED};
  color: ${MUTED_TEXT};
`;

export const DdmRelWrap = styled.div`
  position: relative;
`;

export const DdmTriggerBtn = styled.button`
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(${PINK_RGB}, 0.14);
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  color: ${PINK};
`;

export const DdmArrow = styled.span`
  font-size: 8px;
`;

export const DdmMenu = styled.div`
  position: absolute;
  top: 52px;
  left: 8px;
  z-index: 10;
  width: 180px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(6, 8, 12, 0.98);
  border: 1px solid rgba(${PINK_RGB}, 0.45);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7),
    0 0 16px rgba(${PINK_RGB}, 0.2);
`;

export const DdmMenuItem = styled.button<{ $active?: boolean }>`
  width: 100%;
  text-align: left;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 11px;
  color: ${(p) => (p.$active ? PINK : "rgba(255,255,255,0.7)")};
  background: ${(p) =>
    p.$active ? `rgba(${PINK_RGB}, 0.1)` : "transparent"};
  border: none;
  cursor: pointer;
`;
