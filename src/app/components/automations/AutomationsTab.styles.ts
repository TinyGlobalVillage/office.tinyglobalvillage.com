// AutomationsTab's styles — moved out of AutomationsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../../theme";

export const Wrap = styled.div`
  padding: 1rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.85rem 1rem;
  border: 1px solid var(--t-border);
  border-radius: 8px;
  background: var(--t-surface);
`;

export const Title = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const Subtle = styled.span`
  font-size: 0.78rem;
  color: var(--t-textMuted);
`;

export const Toggle = styled.button<{ $on: boolean }>`
  width: 42px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid var(--t-border);
  background: ${(p) => (p.$on ? `rgb(${rgb.cyan})` : "var(--t-inputBg)")};
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  &::after {
    content: "";
    position: absolute;
    top: 2px;
    left: ${(p) => (p.$on ? "20px" : "2px")};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: white;
    transition: left 120ms;
  }
`;

export const TestBtn = styled.button`
  padding: 0.4rem 0.7rem;
  font-size: 0.78rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: transparent;
  color: var(--t-text);
  cursor: pointer;
  &:hover {
    background: rgba(${rgb.cyan}, 0.08);
  }
`;
