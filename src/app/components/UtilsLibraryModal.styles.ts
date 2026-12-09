// UtilsLibraryModal's styles — moved out of UtilsLibraryModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, glowRgba } from "../theme";
import { ModalContainer } from "../styled";
import type { UtilStatus } from "./UtilsLibraryModal";

/* ── Styled ───────────────────────────────────────────────────── */

export const FsContainer = styled(ModalContainer)<{ $fs: boolean }>`
  ${(p) =>
    p.$fs &&
    `
    max-width: 100vw;
    max-height: 100vh;
    width: 100vw;
    height: 100vh;
    border-radius: 0;
  `}
`;

export const CtrlBtn = styled.button<{ $active?: boolean }>`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  background: ${(p) => (p.$active ? glowRgba("violet", 0.28) : glowRgba("violet", 0.14))};
  border: 1px solid ${(p) => glowRgba("violet", p.$active ? 0.6 : 0.45)};
  color: ${colors.violet};
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover {
    background: ${glowRgba("violet", 0.28)};
    box-shadow: 0 0 10px ${glowRgba("violet", 0.5)};
  }
  &:active {
    transform: translateY(1px);
  }
`;

export const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
`;

export const SectionWrap = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  & + & {
    margin-top: 1.25rem;
  }
`;

export const SectionLabel = styled.h3`
  margin: 0;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${colors.violet};
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
`;

export const Card = styled.button<{ $clickable: boolean }>`
  text-align: left;
  border-radius: 0.75rem;
  padding: 1rem;
  background: ${glowRgba("violet", 0.04)};
  border: 1px solid ${glowRgba("violet", 0.18)};
  cursor: ${(p) => (p.$clickable ? "pointer" : "default")};
  transition: background 0.15s, border-color 0.15s, transform 0.1s;
  color: inherit;

  &:hover {
    background: ${(p) => (p.$clickable ? glowRgba("violet", 0.1) : glowRgba("violet", 0.04))};
    border-color: ${(p) => (p.$clickable ? glowRgba("violet", 0.4) : glowRgba("violet", 0.18))};
  }
  &:active {
    transform: ${(p) => (p.$clickable ? "translateY(1px)" : "none")};
  }
`;

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.4rem;
  gap: 0.5rem;
`;

export const CardTitle = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: ${colors.violet};
`;

export const Emoji = styled.span`
  font-size: 1rem;
`;

export const StatusBadge = styled.span<{ $status: UtilStatus }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  color: ${(p) =>
    p.$status === "live"
      ? colors.green
      : p.$status === "in progress"
        ? colors.gold
        : "var(--t-textFaint)"};
  background: ${(p) =>
    p.$status === "live"
      ? glowRgba("green", 0.1)
      : p.$status === "in progress"
        ? glowRgba("gold", 0.1)
        : "var(--t-inputBg)"};
`;

export const CardBody = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  line-height: 1.5;
  margin: 0;
`;
