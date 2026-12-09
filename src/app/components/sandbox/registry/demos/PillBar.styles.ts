"use client";

import styled from "styled-components";

// ── PillBar demo (v1 canon vs flat, + count chips) ──────────────────────────
export const PillBarDemoWrap = styled.div`
  display: grid;
  gap: 14px;
  justify-items: center;
`;

export const PillBarDemoLabel = styled.div`
  font-size: 0.5625rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--t-textFaint);
  text-align: center;
  margin-bottom: 4px;
`;
