// error's styles — moved out of error.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";

/* ── Styled ────────────────────────────────────────────────── */

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--t-bg);
`;

export const Box = styled.div`
  text-align: center;
  padding: 0 32px;
  max-width: 384px;
`;

export const Icon = styled.div`
  font-size: 30px;
  margin-bottom: 16px;
`;

export const Heading = styled.div`
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(${rgb.pink}, 0.8);
`;

export const Message = styled.div`
  font-size: 11px;
  margin-bottom: 24px;
  font-family: monospace;
  color: var(--t-textGhost);
`;

export const RetryBtn = styled.button`
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  transition: all 0.15s;
  cursor: pointer;
  background: rgba(${rgb.pink}, 0.12);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};

  &:hover {
    filter: brightness(1.25);
  }

  [data-theme="light"] & {
    background: rgba(${rgb.pink}, 0.08);
    border-color: rgba(${rgb.pink}, 0.3);
  }
`;
