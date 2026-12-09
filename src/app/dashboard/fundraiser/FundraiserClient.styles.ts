// FundraiserClient's styles — moved out of FundraiserClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Wrap = styled.div`
  max-width: 62rem;
  margin: 0 auto;
  padding: 1.25rem 1rem 3rem;
`;
export const Title = styled.h1`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
  color: ${colors.gold};
`;
export const BetaTag = styled.span`
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  border: 1px solid rgba(${rgb.gold}, 0.6);
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;
export const Track = styled.div`
  height: 0.45rem;
  border-radius: 999px;
  background: rgba(${rgb.cyan}, 0.12);
  overflow: hidden;
`;
export const Fill = styled.div<{ $pct: number }>`
  width: ${(p) => p.$pct}%;
  height: 100%;
  background: ${colors.green};
`;
export const Link = styled.a`
  color: ${colors.cyan};
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;
