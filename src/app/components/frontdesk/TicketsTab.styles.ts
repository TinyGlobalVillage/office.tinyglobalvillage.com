// TicketsTab's styles — moved out of TicketsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb } from "../../theme";

export const SelBtn = styled.button`
  background: transparent;
  border: 1px solid rgba(247, 183, 0, 0.35);
  color: #f7b700;
  padding: 0.2rem 0.55rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 0.35rem;
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(247, 183, 0, 0.12); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

// ── styles (gold, Front Desk) ───────────────────────────────────────────────
export const G = "#f7b700";
export const GateBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 1.25rem 0.75rem;
`;
export const PunchInBtn = styled.button`
  appearance: none;
  cursor: pointer;
  padding: 0.55rem 1.4rem;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  border-radius: 0.5rem;
  color: #1a1304;
  background: ${G};
  border: 1px solid transparent;
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
export const ClockBar = styled.div<{ $break?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.45rem 0.7rem;
  border-radius: 0.5rem;
  background: ${(p) => (p.$break ? "rgba(255,206,109,0.09)" : `rgba(${rgb.gold}, 0.05)`)};
  border: 1px solid rgba(${rgb.gold}, 0.22);
`;
export const ClockInfo = styled.span`
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--t-text);
`;
export const ClockBtns = styled.div`
  display: flex;
  gap: 0.4rem;
`;
export const Wrap = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem;
  overflow: hidden;
`;
export const Note = styled.div`
  padding: 1.5rem 0.75rem;
  text-align: center;
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--t-textGhost);
`;
export const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
`;
export const Item = styled.button`
  appearance: none;
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.6rem 0.7rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.gold}, 0.04);
  border: 1px solid rgba(${rgb.gold}, 0.18);
  &:hover {
    background: rgba(${rgb.gold}, 0.1);
  }
`;
export const ItemTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;
export const ItemWho = styled.span`
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--t-text);
`;
export const ItemSub = styled.span`
  font-size: 0.72rem;
  color: var(--t-textGhost);
`;
export const StatusTag = styled.span<{ $open: boolean }>`
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  color: ${(p) => (p.$open ? G : "#34d399")};
  background: ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.14)` : "rgba(16,185,129,0.14)")};
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.gold}, 0.4)` : "rgba(16,185,129,0.4)")};
`;
export const Bar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;
export const Back = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${G};
  background: transparent;
  border: none;
`;
export const BarWho = styled.div`
  font-size: 0.8rem;
  color: var(--t-text);
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;
export const Scroll = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  padding: 0.25rem;
`;
export const MsgRow = styled.div<{ $staff: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: ${(p) => (p.$staff ? "flex-end" : "flex-start")};
  gap: 0.15rem;
`;
export const MsgWho = styled.span`
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--t-textGhost);
`;
export const MsgBubble = styled.div<{ $staff: boolean }>`
  max-width: 84%;
  padding: 0.45rem 0.65rem;
  border-radius: 0.7rem;
  font-size: 0.82rem;
  line-height: 1.4;
  white-space: pre-wrap;
  word-break: break-word;
  color: ${(p) => (p.$staff ? "#1a1304" : "var(--t-text)")};
  background: ${(p) => (p.$staff ? `rgba(${rgb.gold}, 0.9)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$staff ? "transparent" : "var(--t-border)")};
`;
export const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
`;
export const ActBtn = styled.button<{ $danger?: boolean }>`
  appearance: none;
  cursor: pointer;
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 0.4rem;
  color: ${(p) => (p.$danger ? "#ff9a9a" : G)};
  background: ${(p) => (p.$danger ? "rgba(255,120,120,0.08)" : `rgba(${rgb.gold}, 0.12)`)};
  border: 1px solid ${(p) => (p.$danger ? "rgba(255,120,120,0.35)" : `rgba(${rgb.gold}, 0.4)`)};
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
export const Composer = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
`;
export const Field = styled.textarea`
  flex: 1;
  resize: none;
  appearance: none;
  padding: 0.5rem 0.6rem;
  font-size: 0.82rem;
  font-family: inherit;
  border-radius: 0.5rem;
  color: var(--t-text);
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  &:focus {
    outline: none;
    border-color: rgba(${rgb.gold}, 0.55);
  }
`;
export const SendBtn = styled.button`
  appearance: none;
  cursor: pointer;
  padding: 0.5rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 700;
  border-radius: 0.5rem;
  color: #1a1304;
  background: ${G};
  border: 1px solid transparent;
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
