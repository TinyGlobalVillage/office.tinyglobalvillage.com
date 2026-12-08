// GlossaryModal's styles — moved out of GlossaryModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, glowRgba } from "../../../theme";

export const Layout = styled.div`
  display: flex;
  gap: 1rem;
  min-height: 0;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

export const List = styled.div`
  flex: 0 0 200px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  @media (max-width: 768px) {
    flex: none;
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

export const ListItem = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  color: ${(p) => (p.$active ? colors.violet : "var(--t-text)")};
  background: ${(p) => (p.$active ? glowRgba("violet", 0.14) : "transparent")};
  border: 1px solid ${(p) => (p.$active ? glowRgba("violet", 0.45) : "transparent")};

  &:hover {
    background: ${glowRgba("violet", 0.1)};
  }
`;

export const TermChip = styled.span`
  flex: none;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 2px 6px;
  border-radius: 5px;
  color: ${colors.violet};
  background: ${glowRgba("violet", 0.14)};
  border: 1px solid ${glowRgba("violet", 0.3)};
`;

export const Detail = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const DetailTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 700;
  color: ${colors.violet};
`;

export const DemoArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem 1rem;
  border-radius: 0.75rem;
  background: ${glowRgba("violet", 0.04)};
  border: 1px solid ${glowRgba("violet", 0.12)};
`;

export const Label = styled.span`
  font-size: 0.625rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${glowRgba("violet", 0.75)};
  margin-top: 0.25rem;
`;

export const Body = styled.p`
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.72));
`;

export const Canonical = styled.code`
  font-size: 0.6875rem;
  color: ${glowRgba("violet", 0.8)};
  word-break: break-word;
`;
