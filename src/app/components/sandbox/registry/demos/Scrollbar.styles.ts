"use client";

import styled from "styled-components";

export const ScrollBox = styled.div`
  width: 280px;
  height: 160px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, #ff4ecb 25%, transparent);
  background: linear-gradient(160deg, color-mix(in srgb, #ff4ecb 6%, #0a0a12), #05050a);
  padding: 0.75rem 0.9rem;
  overflow: auto;
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.55;

  scrollbar-width: thin;
  scrollbar-color: rgba(255, 78, 203, 0.35) transparent;

  &::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 78, 203, 0.3);
    border: 2px solid transparent;
    background-clip: padding-box;
    border-radius: 999px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 78, 203, 0.55);
    background-clip: padding-box;
  }
`;
