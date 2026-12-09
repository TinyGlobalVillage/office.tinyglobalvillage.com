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
  border-bottom: 1px solid rgba(${rgb.gold}, 0.2);
`;

export const Title = styled.span`
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #f7b700;
  text-shadow: 0 0 8px rgba(${rgb.gold}, 0.6);
  display: flex;
  align-items: center;
  gap: 0.5rem;

  [data-theme="light"] & { text-shadow: none; }
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem;
`;
