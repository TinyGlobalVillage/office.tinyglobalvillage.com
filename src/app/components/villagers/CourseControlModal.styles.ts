// CourseControlModal's styles — moved out of CourseControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

/* ── Course-specific styled (the shared ones come from SuiteControlKit) ───────── */

export const StatusTag = styled.span<{ $s: string }>`
  font-size: 0.6rem;
  font-weight: 700;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  color: ${(p) => (p.$s === "published" ? colors.green : p.$s === "draft" ? colors.gold : "var(--t-textFaint)")};
  background: ${(p) =>
    p.$s === "published" ? `rgba(${rgb.green}, 0.1)` : p.$s === "draft" ? `rgba(${rgb.gold}, 0.1)` : "transparent"};
`;
export const CapRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;
export const NumInput = styled.input`
  width: 5rem;
  padding: 0.25rem 0.4rem;
  font-size: 0.8rem;
  border-radius: 0.35rem;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  background: rgba(0, 0, 0, 0.15);
  color: var(--t-text);
`;
export const SaveBtn = styled.button`
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.6rem;
  border-radius: 0.35rem;
  border: 1px solid rgba(${rgb.gold}, 0.45);
  background: rgba(${rgb.gold}, 0.12);
  color: ${colors.gold};
  cursor: pointer;
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;
