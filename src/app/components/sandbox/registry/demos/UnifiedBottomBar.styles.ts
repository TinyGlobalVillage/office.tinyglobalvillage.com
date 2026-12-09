"use client";

import styled from "styled-components";

export const UBBDemoShell = styled.div`
  position: relative;
  width: min(420px, 100%);
  height: 64px;
  display: grid;
  grid-template-columns: 1fr 1fr auto 1fr 1fr;
  align-items: center;
  border-radius: 22px;
  background: rgba(6, 12, 16, 0.72);
  border: 1px solid rgba(0, 228, 253, 0.22);
  box-shadow: 0 0 0 1px rgba(0, 228, 253, 0.08) inset, 0 16px 36px rgba(0, 0, 0, 0.35);
`;

export const UBBDemoItem = styled.span`
  display: grid;
  place-items: center;
  font-size: 0.5625rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(230, 255, 255, 0.78);
`;

export const UBBDemoCenter = styled.span`
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.12);
  border: 2px solid rgba(0, 228, 253, 0.65);
  color: #00e4fd;
  margin: 0 12px;
`;
