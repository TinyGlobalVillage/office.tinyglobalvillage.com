// FrontDeskShiftBar's styles — moved out of FrontDeskShiftBar.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled (mirrors what was previously inline in PhoneTab) ──────

export const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.6rem;
  margin: 0 0.75rem 0.5rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.05);
  border: 1px solid rgba(${rgb.gold}, 0.2);
  font-size: 0.8125rem;
  flex-shrink: 0;
`;

export const Label = styled.span`
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.6875rem;
  font-weight: 700;
`;

export const Name = styled.span`
  color: ${colors.gold};
  font-weight: 600;
  margin-left: 0.35rem;
`;

export const AdminRow = styled.div`
  display: flex;
  gap: 0.35rem;
`;

export const AdminBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.3rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: transparent;
  border: 1px solid rgba(${rgb.gold}, 0.4);
  border-radius: 0.35rem;
  color: ${colors.gold};
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.14); }
  svg { width: 10px; height: 10px; }
`;
