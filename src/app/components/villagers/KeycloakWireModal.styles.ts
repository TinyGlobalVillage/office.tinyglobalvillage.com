// KeycloakWireModal's styles — moved out of KeycloakWireModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Stack = styled.div`
  display: flex; flex-direction: column; gap: 0.75rem;
`;

export const Row = styled.div`
  display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
`;

export const CandidateRow = styled.div`
  display: flex; flex-direction: column; gap: 0.45rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: rgba(0,0,0,0.18);
`;

export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.78rem;
  color: var(--t-text);
`;

export const Pill = styled.span<{ $tone: "ok" | "warn" | "muted" }>`
  display: inline-flex; align-items: center;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid ${p =>
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.5)` :
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.5)` :
    "var(--t-border)"};
  color: ${p =>
    p.$tone === "ok" ? colors.cyan :
    p.$tone === "warn" ? colors.pink :
    "var(--t-textFaint)"};
  background: ${p =>
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.08)` :
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.08)` :
    "transparent"};
`;

export const WireBtn = styled.button`
  padding: 0.3rem 0.6rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: rgba(${rgb.gold}, 0.12);
  color: ${colors.gold};
  border: 1px solid rgba(${rgb.gold}, 0.5);
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.22); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const ToggleBtn = styled.button<{ $on: boolean }>`
  padding: 0.25rem 0.55rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 999px;
  background: ${p => (p.$on ? `rgba(${rgb.cyan}, 0.12)` : "transparent")};
  color: ${p => (p.$on ? colors.cyan : "var(--t-textFaint)")};
  border: 1px solid ${p => (p.$on ? `rgba(${rgb.cyan}, 0.5)` : "var(--t-border)")};
`;

export const Note = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  line-height: 1.55;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;

export const ResultBox = styled.div`
  padding: 0.5rem 0.6rem;
  border: 1px solid rgba(${rgb.cyan}, 0.35);
  border-radius: 0.4rem;
  background: rgba(${rgb.cyan}, 0.05);
  font-size: 0.6875rem;
  line-height: 1.6;
  color: var(--t-text);
  font-family: var(--font-geist-mono), monospace;
  white-space: pre-wrap;
`;
