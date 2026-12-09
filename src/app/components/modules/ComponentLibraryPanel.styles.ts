// ComponentLibraryPanel's styles — moved out of ComponentLibraryPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 44rem;
`;

export const Lead = styled.p`
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.55;
  color: var(--t-text);
`;

export const Steps = styled.ul`
  margin: 0;
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.86rem;
  line-height: 1.5;
  color: var(--t-textMuted);

  strong { color: ${colors.violet}; }
`;

export const Door = styled.a`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 1.1rem;
  border-radius: 0.6rem;
  font-size: 0.86rem;
  font-weight: 800;
  text-decoration: none;
  color: ${colors.violet};
  background: rgba(${rgb.violet}, 0.14);
  border: 1px solid rgba(${rgb.violet}, 0.45);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: rgba(${rgb.violet}, 0.28);
    box-shadow: 0 0 12px rgba(${rgb.violet}, 0.5);
  }
  &:active { transform: translateY(1px); }
`;

export const Foot = styled.div`
  font-size: 0.74rem;
  color: var(--t-textMuted);
`;
