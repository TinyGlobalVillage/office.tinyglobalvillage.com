"use client";

import styled from "styled-components";
import { MUTED, MUTED_TEXT, PINK, PINK_RGB } from "./shared.styles";

// ── SBDM styled ─────────────────────────────────────────────────────────

export const SbdmWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 448px;
  min-height: 360px;
`;

export const SbdmFieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const SbdmFieldLabel = styled.label<{ $active?: boolean }>`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${(p) => (p.$active ? PINK : MUTED_TEXT)};
`;

export const SbdmFieldInput = styled.input`
  width: 100%;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid ${MUTED};
  color: ${MUTED_TEXT};
`;

export const SbdmRelGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
`;

export const SbdmSearchWrap = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 320px;
  position: relative;
`;

export const SbdmSearchIcon = styled.span`
  position: absolute;
  left: 10px;
  color: rgba(${PINK_RGB}, 0.7);
  font-size: 12px;
  pointer-events: none;
`;

export const SbdmSearchInput = styled.input`
  flex: 1;
  padding: 6px 40px 6px 32px;
  border-radius: 8px;
  outline: none;
  font-size: 12px;
  background: rgba(${PINK_RGB}, 0.06);
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  color: ${PINK};
`;

export const SbdmDropdownBtn = styled.button<{ $open?: boolean }>`
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: ${(p) =>
    p.$open
      ? `rgba(${PINK_RGB}, 0.25)`
      : `rgba(${PINK_RGB}, 0.12)`};
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  color: ${PINK};
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const SbdmPanel = styled.div`
  position: absolute;
  top: 80px;
  left: 0;
  right: 0;
  z-index: 20;
  max-height: 240px;
  padding: 6px;
  background: rgba(6, 8, 12, 0.99);
  border: 1px solid rgba(${PINK_RGB}, 0.45);
  border-radius: 10px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7),
    0 0 18px rgba(${PINK_RGB}, 0.2);
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const SbdmPanelHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px;
`;

export const SbdmInnerInput = styled.input`
  flex: 1;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  outline: none;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  color: rgba(255, 255, 255, 0.85);
`;

export const SbdmSortBtn = styled.button`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: rgba(${PINK_RGB}, 0.14);
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  color: ${PINK};
  white-space: nowrap;
`;

export const SbdmScrollList = styled.div`
  overflow-y: auto;
  max-height: 180px;
  scrollbar-width: thin;
`;

export const SbdmEmptyMsg = styled.div`
  padding: 16px 12px;
  text-align: center;
  font-size: 10px;
  color: ${MUTED_TEXT};
`;

export const SbdmOptionBtn = styled.button<{ $active?: boolean }>`
  width: 100%;
  text-align: left;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 11px;
  color: ${(p) => (p.$active ? PINK : "rgba(255,255,255,0.7)")};
  background: ${(p) =>
    p.$active ? `rgba(${PINK_RGB}, 0.1)` : "transparent"};
  border: none;
  cursor: pointer;
`;

export const SbdmFooter = styled.div`
  padding: 4px 8px;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${MUTED_TEXT};
  border-top: 1px solid rgba(${PINK_RGB}, 0.15);
`;
