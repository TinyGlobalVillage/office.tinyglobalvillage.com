"use client";

import styled from "styled-components";

// ── ADDM (Accordion Dropdown) demo ─────────────────────────────────────

export const AddmDemoWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 280px;
  padding: 0.75rem;
  border-radius: 10px;
  background: linear-gradient(160deg, color-mix(in srgb, #ff4ecb 6%, #0a0a12), #05050a);
  border: 1px solid color-mix(in srgb, #ff4ecb 22%, transparent);
`;

export const AddmHeaderDemo = styled.button<{ $open: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  box-sizing: border-box;
  min-height: 1.85rem;
  padding: 0.3rem 0.75rem 0.3rem 0.5rem;
  background: ${(p) => (p.$open ? "rgba(255, 78, 203, 0.06)" : "transparent")};
  border: 1px solid ${(p) => (p.$open ? "rgba(255, 78, 203, 0.22)" : "rgba(255,255,255,0.08)")};
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  color: ${(p) => (p.$open ? "#ff4ecb" : "rgba(255, 78, 203, 0.65)")};
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: background 0.15s, border-color 0.15s, color 0.15s;

  &:hover {
    background: rgba(255, 78, 203, 0.1);
    border-color: rgba(255, 78, 203, 0.35);
    color: #ff4ecb;
  }
`;

export const AddmLabelDemo = styled.span`
  flex: 1;
`;

export const AddmCountDemo = styled.span`
  font-size: 0.6rem;
  color: rgba(255, 78, 203, 0.55);
  font-weight: 600;
`;

export const AddmBodyDemo = styled.div<{ $open: boolean }>`
  display: ${(p) => (p.$open ? "flex" : "none")};
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.2rem 0.4rem 0.4rem;
`;

export const AddmBodyItem = styled.div`
  font-size: 0.65rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.55);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  &:hover { background: rgba(255, 78, 203, 0.08); color: rgba(255, 78, 203, 0.9); }
`;
