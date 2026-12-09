// SiteVersionsModal's styles — moved out of SiteVersionsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styled ─────────────────────────────────────────────────────── */

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Split = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;

  @media (min-width: 52rem) {
    grid-template-columns: 15rem 1fr;
    align-items: start;
  }
`;

export const Pane = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
`;

export const SiteBtn = styled.button<{ $on: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  text-align: left;
  padding: 0.5rem 0.6rem;
  border-radius: 0.5rem;
  cursor: pointer;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.1)` : "rgba(0,0,0,0.18)")};
  color: ${(p) => (p.$on ? colors.gold : "var(--t-text)")};
  &:hover {
    background: rgba(${rgb.gold}, 0.08);
  }
`;

export const SiteName = styled.span`
  font-size: 0.8125rem;
  font-weight: 700;
`;

export const Faint = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
`;

export const Group = styled.div`
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.18);
  overflow: hidden;
`;

export const GroupHead = styled.button`
  width: 100%;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.5rem 0.65rem;
  cursor: pointer;
  background: transparent;
  border: 0;
  text-align: left;
  color: var(--t-text);
  &:hover {
    background: rgba(${rgb.gold}, 0.06);
  }
`;

export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
`;

export const Row = styled.div<{ $live: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  padding: 0.4rem 0.65rem;
  border-top: 1px solid var(--t-border);
  background: ${(p) => (p.$live ? `rgba(${rgb.cyan}, 0.07)` : "transparent")};
`;

export const Ver = styled.span<{ $live: boolean }>`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${(p) => (p.$live ? colors.cyan : "var(--t-text)")};
  min-width: 2.5rem;
`;

export const Pill = styled.span<{ $tone: "live" | "muted" }>`
  display: inline-flex;
  align-items: center;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid
    ${(p) => (p.$tone === "live" ? `rgba(${rgb.cyan}, 0.5)` : "var(--t-border)")};
  color: ${(p) => (p.$tone === "live" ? colors.cyan : "var(--t-textFaint)")};
`;

export const Spacer = styled.span`
  flex: 1;
`;

export const MiniBtn = styled.button<{ $tone?: "gold" | "plain" }>`
  padding: 0.25rem 0.55rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.375rem;
  background: ${(p) => (p.$tone === "gold" ? `rgba(${rgb.gold}, 0.12)` : "transparent")};
  color: ${(p) => (p.$tone === "gold" ? colors.gold : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$tone === "gold" ? `rgba(${rgb.gold}, 0.5)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.2);
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

export const Inspect = styled.pre`
  margin: 0;
  padding: 0.5rem 0.65rem;
  border-top: 1px solid var(--t-border);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
  line-height: 1.5;
  color: var(--t-textFaint);
  max-height: 16rem;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
`;

export const Note = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  line-height: 1.55;
`;

export const ErrorText = styled.div`
  font-size: 0.6875rem;
  color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;
