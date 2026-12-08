// HardeningControlModal's styles — moved out of HardeningControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
`;

export const SectionWrap = styled.section`
  display: flex; flex-direction: column; gap: 0.5rem;
  padding: 0.875rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;

export const SectionHeader = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
`;

export const SectionTitle = styled.h3`
  margin: 0;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.gold};
`;

export const QmbmBubble = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  width: 1.125rem; height: 1.125rem;
  border-radius: 50%;
  border: 1px solid rgba(${rgb.gold}, 0.4);
  background: transparent;
  color: ${colors.gold};
  font-size: 0.625rem; font-weight: 700;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.1); }
`;

export const QmbmCard = styled.div`
  margin-top: 0.5rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid rgba(${rgb.gold}, 0.25);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.3);
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--t-text);
  white-space: pre-wrap;
`;
