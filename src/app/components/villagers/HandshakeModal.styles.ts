// HandshakeModal's styles — moved out of HandshakeModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "@/app/theme";

/* ── chrome ────────────────────────────────────────────────────────────── */

export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const Notice = styled.div`
  border: 1px solid rgba(${rgb.gold}, 0.4);
  background: rgba(${rgb.gold}, 0.07);
  border-radius: 0.5rem;
  padding: 0.65rem 0.75rem;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--t-text);
`;

export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.18);
`;

export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.72rem;
  color: var(--t-text);
  word-break: break-all;
`;

export const Faint = styled.span`
  font-size: 0.7rem;
  color: var(--t-textFaint);
`;

export const Spacer = styled.span`
  margin-left: auto;
`;

export const Amount = styled.span`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.95rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--t-text);
`;

export const Pill = styled.span<{ $tone: "ok" | "warn" | "bad" | "muted" }>`
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  border: 1px solid
    ${(p) =>
      p.$tone === "ok"
        ? `rgba(${rgb.cyan}, 0.5)`
        : p.$tone === "warn"
          ? `rgba(${rgb.gold}, 0.55)`
          : p.$tone === "bad"
            ? `rgba(${rgb.pink}, 0.55)`
            : "var(--t-border)"};
  color: ${(p) =>
    p.$tone === "ok"
      ? `rgba(${rgb.cyan}, 0.95)`
      : p.$tone === "warn"
        ? `rgba(${rgb.gold}, 0.95)`
        : p.$tone === "bad"
          ? `rgba(${rgb.pink}, 0.95)`
          : "var(--t-textFaint)"};
`;

export const Qr = styled.img`
  width: 132px;
  height: 132px;
  border-radius: 0.5rem;
  background: #fff;
  padding: 6px;
`;

export const MiniBtn = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.3rem 0.6rem;
  border-radius: 0.4rem;
  border: 1px solid rgba(${rgb.cyan}, 0.4);
  background: rgba(${rgb.cyan}, 0.08);
  color: rgba(${rgb.cyan}, 0.95);
  &:hover {
    background: rgba(${rgb.cyan}, 0.16);
  }
  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

export const DangerBtn = styled(MiniBtn)`
  border-color: rgba(${rgb.pink}, 0.4);
  background: rgba(${rgb.pink}, 0.07);
  color: rgba(${rgb.pink}, 0.95);
  &:hover {
    background: rgba(${rgb.pink}, 0.15);
  }
`;

export const ErrorText = styled.div`
  font-size: 0.75rem;
  color: rgba(${rgb.pink}, 0.95);
`;
