// RecordingsTab's styles — moved out of RecordingsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

export const Wrap = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
`;

export const SectionHead = styled.div`
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  color: ${colors.gold};
  text-shadow: 0 0 6px rgba(${rgb.gold}, 0.45);
  [data-theme="light"] & { text-shadow: none; }
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
  padding: 0.7rem 0.875rem;
  border: 1px solid rgba(${rgb.gold}, 0.22);
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.04);
`;

export const PeerLine = styled.div`
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.8125rem;
  font-weight: 600;
  color: ${colors.gold};
  text-shadow: 0 0 4px rgba(${rgb.gold}, 0.45);
  [data-theme="light"] & { text-shadow: none; }
`;

export const SubLine = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textFaint);
  font-family: var(--font-geist-mono), monospace;
  letter-spacing: 0.04em;
`;

export const Audio = styled.audio`
  width: 100%;
  height: 2rem;
  margin-top: 0.25rem;
`;

export const Notes = styled.textarea`
  width: 100%;
  min-height: 2.4rem;
  margin-top: 0.35rem;
  padding: 0.4rem 0.55rem;
  font-size: 0.75rem;
  font-family: inherit;
  background: rgba(0, 0, 0, 0.25);
  color: var(--t-text);
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.375rem;
  resize: vertical;
  &:focus { outline: none; border-color: rgba(${rgb.gold}, 0.55); }
`;

export const Btns = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  align-items: flex-end;
`;

export const IconBtn = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  background: transparent;
  border: 1px solid ${(p) => (p.$danger ? `rgba(${rgb.pink}, 0.45)` : `rgba(${rgb.gold}, 0.35)`)};
  color: ${(p) => (p.$danger ? colors.pink : colors.gold)};
  border-radius: 0.375rem;
  cursor: pointer;
  &:hover { background: ${(p) => (p.$danger ? `rgba(${rgb.pink}, 0.1)` : `rgba(${rgb.gold}, 0.1)`)}; }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const SmallBtn = styled.button`
  background: transparent;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  color: ${colors.gold};
  padding: 0.2rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.35rem;
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(${rgb.gold}, 0.12); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const Empty = styled.div`
  text-align: center;
  padding: 2rem 0;
  color: var(--t-textGhost);
  font-size: 0.8125rem;
`;
