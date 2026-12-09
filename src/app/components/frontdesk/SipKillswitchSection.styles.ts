// SipKillswitchSection's styles — moved out of SipKillswitchSection.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

export const Wrap = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem;
`;

export const Row = styled.div`
  display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;
`;

export const Pill = styled.span<{ $tone: "danger" | "ok" | "muted" }>`
  display: inline-flex; align-items: center; gap: 0.4rem;
  padding: 0.25rem 0.6rem;
  font-size: 0.6875rem; font-weight: 700;
  letter-spacing: 0.1em; text-transform: uppercase;
  border-radius: 999px;
  border: 1px solid ${p =>
    p.$tone === "danger" ? `rgba(${rgb.pink}, 0.55)` :
    p.$tone === "ok"     ? `rgba(${rgb.cyan ?? rgb.gold}, 0.55)` :
                           "var(--t-border)"};
  color: ${p =>
    p.$tone === "danger" ? colors.pink :
    p.$tone === "ok"     ? (colors.cyan ?? colors.gold) :
                           "var(--t-textFaint)"};
  background: ${p =>
    p.$tone === "danger" ? `rgba(${rgb.pink}, 0.08)` :
    p.$tone === "ok"     ? `rgba(${rgb.cyan ?? rgb.gold}, 0.08)` :
                           "transparent"};
`;

export const Btn = styled.button<{ $variant: "danger" | "primary" }>`
  padding: 0.5rem 0.875rem;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.75rem; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase;
  cursor: pointer;
  border-radius: 0.5rem;
  transition: all 0.15s;
  background: ${p => p.$variant === "danger" ? `rgba(${rgb.pink}, 0.12)` : `rgba(${rgb.gold}, 0.12)`};
  color: ${p => p.$variant === "danger" ? colors.pink : colors.gold};
  border: 1px solid ${p => p.$variant === "danger" ? `rgba(${rgb.pink}, 0.5)` : `rgba(${rgb.gold}, 0.5)`};
  &:hover:not(:disabled) {
    background: ${p => p.$variant === "danger" ? `rgba(${rgb.pink}, 0.22)` : `rgba(${rgb.gold}, 0.22)`};
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const ErrorText = styled.div`
  font-size: 0.75rem; color: ${colors.pink};
  font-family: var(--font-geist-mono), monospace;
`;

export const HelpText = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  line-height: 1.5;
`;
