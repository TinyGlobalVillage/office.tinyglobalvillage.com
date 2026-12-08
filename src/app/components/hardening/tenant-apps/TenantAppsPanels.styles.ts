// TenantAppsPanels's styles — moved out of TenantAppsPanels.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "@/app/theme";

export const Table = styled.div`
  display: grid;
  grid-template-columns: 1fr 1.6fr 1.2fr 0.6fr 0.9fr 1.4fr;
  gap: 0.25rem 0.5rem;
  font-size: 0.75rem;
`;

export const HeaderCell = styled.div`
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  padding-bottom: 0.25rem;
  border-bottom: 1px solid var(--t-border);
`;

export const Cell = styled.div`
  padding: 0.35rem 0;
  border-bottom: 1px solid var(--t-borderFaint);
`;

export const StatusPill = styled.span<{ $tone: "active" | "stopped" | "errored" | "deprovisioning" }>`
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.625rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: ${(p) =>
    p.$tone === "active" ? `rgba(${rgb.cyan}, 0.12)` :
    p.$tone === "errored" ? `rgba(${rgb.pink}, 0.12)` :
    "rgba(0,0,0,0.2)"};
  color: ${(p) =>
    p.$tone === "active" ? `rgba(${rgb.cyan}, 1)` :
    p.$tone === "errored" ? `rgba(${rgb.pink}, 1)` :
    "var(--t-textFaint)"};
  border: 1px solid ${(p) =>
    p.$tone === "active" ? `rgba(${rgb.cyan}, 0.35)` :
    p.$tone === "errored" ? `rgba(${rgb.pink}, 0.35)` :
    "var(--t-border)"};
`;

export const Btn = styled.button<{ $tone?: "neutral" | "danger" }>`
  font-size: 0.6875rem;
  padding: 0.25rem 0.55rem;
  border-radius: 0.25rem;
  background: transparent;
  color: ${(p) => (p.$tone === "danger" ? `rgba(${rgb.pink}, 1)` : "var(--t-text)")};
  border: 1px solid ${(p) =>
    p.$tone === "danger" ? `rgba(${rgb.pink}, 0.35)` : "var(--t-border)"};
  cursor: pointer;
  margin-right: 0.25rem;
  &:disabled { opacity: 0.4; cursor: wait; }
`;

export const Note = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  margin-top: 0.4rem;
`;

export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6875rem;
`;
