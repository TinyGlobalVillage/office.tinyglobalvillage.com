// UfwGlobalView's styles — moved out of UfwGlobalView.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem;
`;

export const Header = styled.div`
  display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textFaint);
`;

export const Pill = styled.span<{ $tone: "ok" | "warn" | "muted" }>`
  display: inline-flex; align-items: center;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  font-size: 0.625rem;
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

export const Table = styled.div`
  display: grid;
  grid-template-columns: 2.25rem 5rem 4rem 1fr 1.25fr 1.5rem;
  gap: 0;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  overflow: hidden;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;

  & > div {
    padding: 0.3rem 0.5rem;
    border-bottom: 1px solid var(--t-border);
  }
  & > div:nth-last-child(-n+6) { border-bottom: none; }
`;

export const Th = styled.div`
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${colors.gold};
  background: rgba(${rgb.gold}, 0.05);
  font-size: 0.625rem;
`;

export const Cell = styled.div<{ $highlight?: boolean; $tone?: "allow" | "deny" }>`
  background: ${p => p.$highlight ? `rgba(${rgb.gold}, 0.08)` : "transparent"};
  color: ${p =>
    p.$tone === "allow" ? colors.cyan :
    p.$tone === "deny" ? colors.pink :
    "var(--t-text)"};
  word-break: break-word;
`;

export const DelBtn = styled.button`
  cursor: pointer; border: 0; background: transparent;
  color: ${colors.pink}; font-size: 0.875rem;
  &:hover { opacity: 0.7; }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

export const Empty = styled.div`
  font-size: 0.6875rem; color: var(--t-textFaint); font-style: italic;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;
