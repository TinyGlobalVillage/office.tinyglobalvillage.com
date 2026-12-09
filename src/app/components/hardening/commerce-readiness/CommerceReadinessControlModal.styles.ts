// CommerceReadinessControlModal's styles — moved out of CommerceReadinessControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styled ── */

export const TopRow = styled.div`
  display: flex; align-items: center; gap: 0.6rem;
  margin-bottom: 0.6rem;
`;
export const RefreshBtn = styled.button`
  padding: 0.3rem 0.7rem;
  font-size: 0.72rem; font-weight: 700;
  border-radius: 999px;
  cursor: pointer;
  background: transparent;
  color: ${colors.cyan};
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.1); }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;
export const ErrText = styled.span`
  font-size: 0.72rem; color: ${colors.red};
`;
export const Dim = styled.div`
  font-size: 0.75rem; color: var(--t-textFaint);
`;
export const RowWrap = styled.div`
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  background: rgba(0, 0, 0, 0.2);
  margin-bottom: 0.4rem;
`;
export const RowHead = styled.button`
  display: flex; align-items: center; gap: 0.5rem;
  width: 100%;
  padding: 0.5rem 0.6rem;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--t-text);
`;
export const Caret = styled.span`
  flex: 0 0 auto;
  font-size: 0.7rem;
  color: var(--t-textFaint);
`;
export const RowName = styled.div`
  flex: 1 1 auto; min-width: 0;
  font-size: 0.82rem; font-weight: 600;
`;
export const RowMeta = styled.div`
  font-size: 0.68rem; font-weight: 400;
  color: var(--t-textFaint);
`;
export const StatusPill = styled.span<{ $c: string }>`
  flex: 0 0 auto;
  padding: 0.15rem 0.55rem;
  font-size: 0.68rem; font-weight: 700;
  border-radius: 999px;
  color: ${(p) => p.$c};
  border: 1px solid ${(p) => p.$c};
  background: transparent;
`;
export const TransactTag = styled.span`
  flex: 0 0 auto;
  font-size: 0.64rem; font-weight: 700;
  letter-spacing: 0.04em;
  color: ${colors.green};
`;
export const CheckList = styled.div`
  display: flex; flex-direction: column; gap: 0.45rem;
  padding: 0.2rem 0.6rem 0.6rem 1.6rem;
`;
export const CheckRow = styled.div`
  display: flex; align-items: flex-start; gap: 0.5rem;
`;
export const LeverRow = styled.div`
  display: flex; align-items: flex-start; gap: 0.5rem;
  padding: 0.45rem 0.2rem;
`;
export const Dot = styled.span<{ $c: string }>`
  flex: 0 0 auto;
  width: 0.55rem; height: 0.55rem;
  margin-top: 0.28rem;
  border-radius: 50%;
  background: ${(p) => p.$c};
  box-shadow: 0 0 6px ${(p) => p.$c};
`;
export const CheckBody = styled.div`
  flex: 1 1 auto; min-width: 0;
`;
export const CheckLabel = styled.div`
  font-size: 0.76rem; font-weight: 600; color: var(--t-text);
`;
export const StaffTag = styled.span`
  margin-left: 0.4rem;
  font-size: 0.6rem; font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${colors.gold};
`;
export const CheckDetail = styled.div`
  font-size: 0.7rem; line-height: 1.45; color: var(--t-textFaint);
`;
export const Recipe = styled.div`
  margin-top: 0.2rem;
  font-size: 0.66rem; line-height: 1.4;
  font-family: ui-monospace, monospace;
  color: var(--t-textFaint);
  opacity: 0.85;
`;
export const QuietRow = styled.div`
  display: flex; align-items: baseline; gap: 0.5rem;
  padding: 0.3rem 0.2rem;
  font-size: 0.78rem;
  color: var(--t-textFaint);
`;
