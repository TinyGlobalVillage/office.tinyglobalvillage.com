// FeatureWorktreesControlModal's styles — moved out of FeatureWorktreesControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { LinuxUser } from "./FeatureWorktreesControlModal";

/* ── Styled ───────────────────────────────────────────────────── */

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  border: 1px solid rgba(${rgb.cyan}, 0.2);
  border-radius: 0.625rem;
  background: rgba(${rgb.cyan}, 0.04);
`;

export const SectionTitle = styled.h3`
  margin: 0 0 0.25rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.cyan};
`;

export const Qmbm = styled.div`
  font-size: 0.78rem;
  color: var(--t-textFaint);
  line-height: 1.55;
  white-space: pre-line;
`;

export const Table = styled.div`
  display: grid;
  grid-template-columns: auto 1fr 1fr 1fr auto auto auto;
  gap: 0.35rem 0.75rem;
  font-size: 0.78rem;
  align-items: center;
`;

export const TH = styled.div`
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
  padding-bottom: 0.25rem;
  border-bottom: 1px solid rgba(${rgb.cyan}, 0.15);
`;

export const Cell = styled.div<{ $dim?: boolean }>`
  color: ${(p) => (p.$dim ? "var(--t-textFaint)" : "var(--t-text)")};
  font-family: ui-monospace, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const UserChip = styled.span<{ $user: LinuxUser }>`
  display: inline-block;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: ${(p) =>
    p.$user === "admin"
      ? `rgba(${rgb.cyan}, 0.18)`
      : `rgba(${rgb.pink}, 0.18)`};
  color: ${(p) => (p.$user === "admin" ? colors.cyan : colors.pink)};
  border: 1px solid
    ${(p) =>
      p.$user === "admin"
        ? `rgba(${rgb.cyan}, 0.4)`
        : `rgba(${rgb.pink}, 0.4)`};
`;

export const Btn = styled.button<{ $tone?: "ok" | "warn" | "danger" }>`
  background: ${(p) =>
    p.$tone === "danger"
      ? `rgba(${rgb.red}, 0.12)`
      : p.$tone === "warn"
        ? `rgba(${rgb.gold}, 0.12)`
        : `rgba(${rgb.cyan}, 0.12)`};
  border: 1px solid
    ${(p) =>
      p.$tone === "danger"
        ? `rgba(${rgb.red}, 0.5)`
        : p.$tone === "warn"
          ? `rgba(${rgb.gold}, 0.5)`
          : `rgba(${rgb.cyan}, 0.5)`};
  color: ${(p) =>
    p.$tone === "danger"
      ? colors.red
      : p.$tone === "warn"
        ? colors.gold
        : colors.cyan};
  font-size: 0.7rem;
  padding: 0.25rem 0.55rem;
  border-radius: 0.3rem;
  cursor: pointer;
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const PruneRow = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
`;

export const LogPre = styled.pre`
  margin: 0;
  font-size: 0.7rem;
  line-height: 1.4;
  max-height: 14rem;
  overflow: auto;
  background: rgba(0, 0, 0, 0.25);
  padding: 0.6rem 0.75rem;
  border-radius: 0.4rem;
  border: 1px solid rgba(${rgb.cyan}, 0.15);
  white-space: pre;
  color: var(--t-text);
`;

export const Toast = styled.div<{ $tone: "ok" | "err" }>`
  font-size: 0.75rem;
  padding: 0.4rem 0.6rem;
  border-radius: 0.3rem;
  background: ${(p) =>
    p.$tone === "ok" ? `rgba(${rgb.cyan}, 0.1)` : `rgba(${rgb.red}, 0.12)`};
  color: ${(p) => (p.$tone === "ok" ? colors.cyan : colors.red)};
  white-space: pre-wrap;
  font-family: ui-monospace, monospace;
`;
