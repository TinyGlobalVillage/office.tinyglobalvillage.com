// MemberWalletModal's styles — moved out of MemberWalletModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
export const Label = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.gold};
  margin-bottom: 0.35rem;
`;
export const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.65rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  color: var(--t-text);
  font-size: 0.85rem;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;
export const Results = styled.div`
  margin-top: 0.4rem;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
  max-height: 14rem;
  overflow-y: auto;
`;
export const ResultRow = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  text-align: left;
  padding: 0.5rem 0.65rem;
  background: transparent;
  border: 0;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.08);
  cursor: pointer;
  color: var(--t-text);
  font-size: 0.8rem;
  &:hover { background: rgba(${rgb.cyan}, 0.08); }
  &:last-child { border-bottom: 0; }
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;
export const MemberHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.85rem;
`;
export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${colors.cyan};
  font-size: 0.72rem;
`;
export const LaneTabs = styled.div`
  display: flex;
  gap: 0.3rem;
`;
export const LaneTab = styled.button<{ $active: boolean }>`
  padding: 0.2rem 0.7rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-radius: 999px;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.15)` : "transparent")};
  color: ${(p) => (p.$active ? colors.cyan : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.55)` : "var(--t-border)")};
`;
export const BucketsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
`;
export const Bucket = styled.div<{ $accent?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.55rem 0.65rem;
  border-radius: 0.45rem;
  border: 1px solid ${(p) => (p.$accent ? "rgba(245, 158, 11, 0.5)" : "var(--t-border)")};
  background: ${(p) => (p.$accent ? "rgba(245, 158, 11, 0.08)" : "rgba(0,0,0,0.2)")};
`;
export const BLabel = styled.div`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const BVal = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;
export const MoveRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
`;
export const Arrow = styled.span`
  color: var(--t-textFaint);
`;
export const NumInput = styled.input`
  flex: 0 0 8rem;
  width: 8rem;
  text-align: right;
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.8rem;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
  &:disabled { opacity: 0.5; }
`;
export const Select = styled.select`
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.8rem;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;
export const MoveBtn = styled.button`
  padding: 0.45rem 1rem;
  font-size: 0.8rem;
  border-radius: 0.4rem;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  color: ${colors.cyan};
  &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.24); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
export const OkText = styled.div`
  font-size: 0.75rem;
  color: #4ade80;
`;
