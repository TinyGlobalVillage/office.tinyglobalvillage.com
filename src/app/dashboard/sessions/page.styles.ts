// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../../theme";

export const Shell = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  background: var(--t-bg);
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid rgba(${rgb.pink}, 0.2);
`;

export const Title = styled.span`
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #ff4ecb;
  text-shadow: 0 0 8px rgba(${rgb.pink}, 0.6);
  display: flex;
  align-items: center;
  gap: 0.5rem;

  [data-theme="light"] & { text-shadow: none; }
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const Placeholder = styled.div`
  text-align: center;
  color: var(--t-textGhost);
  font-size: 0.9375rem;
  max-width: 32rem;
  line-height: 1.6;
`;
