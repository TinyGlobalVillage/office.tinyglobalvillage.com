"use client";

import styled from "styled-components";

export const LsWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 448px;
`;

export const LsHighlightRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  width: 100%;
  min-width: 280px;
`;

export const LsExpandLabel = styled.span`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
`;
