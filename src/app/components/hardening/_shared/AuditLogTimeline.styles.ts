// AuditLogTimeline's styles — moved out of AuditLogTimeline.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.div`
  display: flex; flex-direction: column; gap: 0.4rem;
  max-height: 14rem; overflow-y: auto;
  padding-right: 0.25rem;
`;

export const Row = styled.div<{ $tone: "ok" | "warn" | "neutral" }>`
  display: grid;
  grid-template-columns: 7rem 1fr;
  gap: 0.625rem;
  align-items: start;
  padding: 0.4rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  background: ${p =>
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.05)` :
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.04)` :
    "rgba(0,0,0,0.15)"};
  border: 1px solid ${p =>
    p.$tone === "warn" ? `rgba(${rgb.pink}, 0.25)` :
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.2)` :
    "var(--t-border)"};
`;

export const Ts = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;

export const Body = styled.div`
  display: flex; flex-direction: column; gap: 0.15rem;
  word-break: break-word;
`;

export const Label = styled.div<{ $tone: "ok" | "warn" | "neutral" }>`
  font-weight: 700;
  font-size: 0.75rem;
  text-transform: capitalize;
  color: ${p =>
    p.$tone === "warn" ? colors.pink :
    p.$tone === "ok" ? colors.cyan :
    "var(--t-text)"};
`;

export const Meta = styled.div`
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textFaint);
`;

export const Detail = styled.div`
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textFaint);
  opacity: 0.85;
`;

export const Filters = styled.div`
  display: flex; gap: 0.4rem; flex-wrap: wrap;
  margin-bottom: 0.25rem;
`;

export const FilterBtn = styled.button<{ $active: boolean }>`
  padding: 0.25rem 0.55rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
  border-radius: 999px;
  background: ${p => p.$active ? `rgba(${rgb.gold}, 0.15)` : "transparent"};
  color: ${p => p.$active ? colors.gold : "var(--t-textFaint)"};
  border: 1px solid ${p => p.$active ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)"};
  &:hover { color: ${colors.gold}; border-color: rgba(${rgb.gold}, 0.55); }
`;

export const Empty = styled.div`
  font-size: 0.75rem; color: var(--t-textFaint); font-style: italic;
  text-align: center; padding: 0.75rem;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;
