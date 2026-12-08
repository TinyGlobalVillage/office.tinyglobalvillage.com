// SmsTab's styles — moved out of SmsTab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";

// ── Styled ───────────────────────────────────────────────────────

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
`;

export const Empty = styled.div`
  text-align: center;
  padding: 2rem 0;
  color: var(--t-textGhost);
  font-size: 0.8125rem;
`;

export const ThreadList = styled.ul`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const ThreadRow = styled.li<{ $unread: boolean }>`
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.25rem 0.5rem;
  align-items: center;
  padding: 0.625rem 0.75rem;
  border-radius: 0.5rem;
  background: ${(p) => (p.$unread ? `rgba(${rgb.gold}, 0.08)` : "rgba(255,255,255,0.02)")};
  border: 1px solid ${(p) => (p.$unread ? `rgba(${rgb.gold}, 0.3)` : "transparent")};
  cursor: pointer;
  transition: background 0.12s;

  &:hover {
    background: rgba(${rgb.gold}, 0.12);
  }
  &:hover .row-trash { opacity: 1; }
`;

export const RowTrashBtn = styled.button`
  appearance: none;
  border: 1px solid rgba(${rgb.pink}, 0.4);
  background: rgba(${rgb.pink}, 0.08);
  color: ${colors.pink};
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 0.85rem;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease, background 0.15s ease;
  &:hover { background: rgba(${rgb.pink}, 0.18); opacity: 1 !important; }
  &:focus-visible { opacity: 1; outline: 2px solid rgba(${rgb.pink}, 0.5); }
`;

export const PeerName = styled.div`
  font-weight: 600;
  color: var(--t-textBase);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Preview = styled.div`
  grid-column: 1 / -1;
  font-size: 0.8125rem;
  color: var(--t-textGhost);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Time = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
`;

export const UnreadPill = styled.span`
  background: ${colors.gold};
  color: #0a0a0a;
  font-size: 0.625rem;
  font-weight: 800;
  border-radius: 999px;
  padding: 2px 7px;
  margin-left: 0.5rem;
`;

// Conversation pane
export const ConvWrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
`;

export const ConvHead = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.15);
  background: rgba(${rgb.gold}, 0.03);
`;

export const BackBtn = styled.button`
  padding: 0.35rem 0.6rem;
  background: transparent;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.375rem;
  color: ${colors.gold};
  font-size: 0.75rem;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.12); }
`;

export const ConvTitle = styled.div`
  flex: 1;
  font-weight: 600;
  color: var(--t-textBase);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CallLink = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.6rem;
  background: transparent;
  border: 1px solid rgba(${rgb.green}, 0.45);
  border-radius: 0.375rem;
  color: ${colors.green};
  font-size: 0.75rem;
  cursor: pointer;
  &:hover { background: rgba(${rgb.green}, 0.14); }
  svg { width: 12px; height: 12px; }
`;

export const Messages = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable both-edges;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const Bubble = styled.div<{ $dir: "inbound" | "outbound" }>`
  max-width: 80%;
  align-self: ${(p) => (p.$dir === "outbound" ? "flex-end" : "flex-start")};
  padding: 0.5rem 0.75rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.35;
  white-space: pre-wrap;
  word-break: break-word;
  background: ${(p) =>
    p.$dir === "outbound"
      ? `rgba(${rgb.gold}, 0.18)`
      : `rgba(255, 255, 255, 0.06)`};
  border: 1px solid ${(p) =>
    p.$dir === "outbound"
      ? `rgba(${rgb.gold}, 0.35)`
      : `rgba(255, 255, 255, 0.1)`};
  color: var(--t-textBase);
`;

export const BubbleMeta = styled.div<{ $dir: "inbound" | "outbound" }>`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  align-self: ${(p) => (p.$dir === "outbound" ? "flex-end" : "flex-start")};
  font-family: var(--font-geist-mono), monospace;
  margin: -0.125rem 0.25rem 0.25rem;
`;

export const BubbleRow = styled.div<{ $dir: "inbound" | "outbound" }>`
  position: relative;
  display: flex;
  flex-direction: ${(p) => (p.$dir === "outbound" ? "row-reverse" : "row")};
  align-items: center;
  gap: 0.4rem;
  &:hover button { opacity: 0.85; }
`;

export const DeleteMsgBtn = styled.button`
  appearance: none;
  border: 1px solid rgba(${rgb.pink}, 0.35);
  background: rgba(${rgb.pink}, 0.06);
  color: ${colors.pink};
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 0.75rem;
  line-height: 1;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease, background 0.15s ease;
  &:hover { background: rgba(${rgb.pink}, 0.18); opacity: 1 !important; }
  &:focus-visible { opacity: 1; outline: 2px solid rgba(${rgb.pink}, 0.5); }
`;

// Wrapper around ChatBar that pads + tints the bottom strip (gold accent).
export const ComposerWrap = styled.div`
  padding: 0.5rem 0.75rem;
  border-top: 1px solid rgba(${rgb.gold}, 0.15);
  background: rgba(${rgb.gold}, 0.04);
`;

// New-thread "To: <phone input>" header row.
export const ToRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.15);
  background: rgba(${rgb.gold}, 0.05);
`;

export const ToLabel = styled.span`
  color: ${colors.gold};
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
`;

export const ToInput = styled.input`
  flex: 1;
  padding: 0.45rem 0.65rem;
  font-size: 0.875rem;
  color: var(--t-textBase);
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.4rem;
  outline: none;
  font-family: var(--font-geist-mono), monospace;

  &:focus { border-color: rgba(${rgb.gold}, 0.65); box-shadow: 0 0 0 3px rgba(${rgb.gold}, 0.12); }
  &::placeholder { color: var(--t-textGhost); }

  [data-theme="light"] & { background: rgba(255, 255, 255, 0.7); }
`;

export const ToValidity = styled.span<{ $ok: boolean }>`
  font-size: 0.6875rem;
  font-family: var(--font-geist-mono), monospace;
  color: ${(p) => (p.$ok ? colors.green : "var(--t-textGhost)")};
  white-space: nowrap;
`;

export const NewBtn = styled.button`
  margin: 0.5rem 0.5rem 0;
  padding: 0.45rem 0.75rem;
  background: rgba(${rgb.gold}, 0.12);
  border: 1px dashed rgba(${rgb.gold}, 0.45);
  border-radius: 0.375rem;
  color: ${colors.gold};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;

  &:hover { background: rgba(${rgb.gold}, 0.22); }
`;

// DID toggle — sits above the thread list. Two buttons today; will become a
// dropdown when a third DID is added.
export const DidToggleRow = styled.div`
  display: flex;
  gap: 0.35rem;
  padding: 0.5rem 0.5rem 0;
`;

export const DidToggleBtn = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 0.4rem 0.6rem;
  border-radius: 0.4rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
  border: 1px solid
    ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.55)` : "rgba(255,255,255,0.1)")};
  background: ${(p) =>
    p.$active ? `rgba(${rgb.gold}, 0.18)` : "rgba(255,255,255,0.02)"};
  color: ${(p) => (p.$active ? colors.gold : "var(--t-textFaint)")};
  &:hover { background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.28)` : "rgba(${rgb.gold}, 0.08)")}; }
`;

export const DidPill = styled.span<{ $variant: "ours" | "ghost" }>`
  display: inline-block;
  padding: 0.1rem 0.4rem;
  margin-right: 0.3rem;
  border-radius: 0.3rem;
  font-size: 0.6rem;
  letter-spacing: 0.05em;
  font-family: var(--font-geist-mono), monospace;
  background: ${(p) => (p.$variant === "ours" ? `rgba(${rgb.gold}, 0.15)` : "rgba(255,255,255,0.05)")};
  color: ${(p) => (p.$variant === "ours" ? colors.gold : "var(--t-textGhost)")};
  border: 1px solid ${(p) => (p.$variant === "ours" ? `rgba(${rgb.gold}, 0.3)` : "transparent")};
`;
