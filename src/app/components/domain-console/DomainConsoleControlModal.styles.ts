// DomainConsoleControlModal's styles — moved out of DomainConsoleControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "@/app/theme";

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;

export const ModeBadge = styled.div<{ $live: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  align-self: flex-start;
  padding: 0.375rem 0.875rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${(p) => (p.$live ? "#ff8585" : "#6ee7a8")};
  background: ${(p) => (p.$live ? "rgba(240,80,80,0.12)" : "rgba(110,231,168,0.12)")};
  border: 1px solid ${(p) => (p.$live ? "rgba(240,80,80,0.5)" : "rgba(110,231,168,0.45)")};
  &::before {
    content: "";
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: ${(p) => (p.$live ? "#ff8585" : "#6ee7a8")};
    box-shadow: 0 0 8px ${(p) => (p.$live ? "#ff8585" : "#6ee7a8")};
  }
`;

export const Btns = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.625rem;
`;

export const ModeBtn = styled.button<{ $active: boolean; $danger?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  align-items: flex-start;
  text-align: left;
  padding: 0.75rem 0.875rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.15s;
  color: var(--t-text);
  font-weight: 700;
  border: 1px solid
    ${(p) =>
      p.$active
        ? p.$danger
          ? "rgba(240,80,80,0.65)"
          : "rgba(110,231,168,0.6)"
        : `rgba(${rgb.gold}, 0.22)`};
  background: ${(p) =>
    p.$active
      ? p.$danger
        ? "rgba(240,80,80,0.14)"
        : "rgba(110,231,168,0.12)"
      : "rgba(0,0,0,0.2)"};
  &:hover:not(:disabled) {
    border-color: ${(p) => (p.$danger ? "rgba(240,80,80,0.7)" : `rgba(${rgb.gold}, 0.5)`)};
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  span {
    font-size: 0.7rem;
    font-weight: 500;
    color: var(--t-textFaint);
  }
`;

export const Note = styled.p`
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.55;
  color: var(--t-textFaint);
`;

export const ErrText = styled.div`
  font-size: 0.75rem;
  color: #ff8585;
`;

export const Meta = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;
