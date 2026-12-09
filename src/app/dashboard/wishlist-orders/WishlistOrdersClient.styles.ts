// WishlistOrdersClient's styles — moved out of WishlistOrdersClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors } from "../../theme";

export const Wrap = styled.div`
  max-width: 62rem;
  margin: 0 auto;
  padding: 1.25rem 1rem 3rem;
`;
export const Title = styled.h1`
  margin: 0 0 0.25rem;
  font-size: 1.25rem;
  color: ${colors.gold};
`;
export const Link = styled.a`
  color: ${colors.cyan};
  text-decoration: none;
  &:hover { text-decoration: underline; }
`;
export const Fields = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: 0.5rem;
`;
export const Input = styled.input`
  font: inherit;
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
`;
export const Save = styled.button`
  font: inherit;
  font-weight: 700;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 1px solid ${colors.cyan};
  background: transparent;
  color: ${colors.cyan};
  cursor: pointer;
  justify-self: start;
  &:disabled { opacity: 0.5; cursor: default; }
`;
