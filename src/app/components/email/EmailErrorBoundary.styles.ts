// EmailErrorBoundary's styles — moved out of EmailErrorBoundary.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ------------------------------------------------------------------ */
/*  Styled                                                            */
/* ------------------------------------------------------------------ */

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 1rem;
  padding: 0 1.5rem;
`;

export const Icon = styled.div`
  font-size: 1.5rem;
`;

export const TextBlock = styled.div`
  text-align: center;
`;

export const ErrorTitle = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: rgba(${rgb.pink}, 0.8);
`;

export const ErrorMessage = styled.div`
  font-size: 0.625rem;
  margin-bottom: 0.75rem;
  color: var(--t-textFaint);
`;

export const RetryBtn = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: all 0.15s ease;
  background: rgba(${rgb.pink}, 0.12);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};
  cursor: pointer;

  &:hover {
    background: rgba(${rgb.pink}, 0.22);
  }
`;
