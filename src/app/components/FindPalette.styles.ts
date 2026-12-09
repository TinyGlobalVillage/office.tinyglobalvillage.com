// FindPalette's styles — moved out of FindPalette.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, type GlowColor } from "../theme";

/* ── styles — theme tokens only ─────────────────────────────────── */

export const Head = styled.div`
  position: relative;
  padding: 0.875rem 0.875rem 0.5rem;
  flex-shrink: 0;
  & > input { padding-right: 4.5rem; font-size: 1rem; }
`;

export const Kbd = styled.kbd`
  display: inline-block;
  padding: 0.1rem 0.4rem;
  border-radius: 0.3rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-textFaint);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.65rem;
  line-height: 1.2;
  ${Head} > & {
    position: absolute;
    right: 1.5rem;
    top: 50%;
    transform: translateY(-15%);
  }
`;

export const List = styled.div`
  overflow-y: auto;
  padding: 0.25rem 0.5rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 1px;
  scroll-padding: 0.5rem;
`;

export const Row = styled.div<{ $active: boolean; $glow: GlowColor }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb[p.$glow]}, 0.35)` : "transparent")};
  background: ${(p) => (p.$active ? `rgba(${rgb[p.$glow]}, 0.12)` : "transparent")};
  transition: background 0.1s, border-color 0.1s;
`;

export const Dot = styled.span<{ $glow: GlowColor }>`
  flex-shrink: 0;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: ${(p) => colors[p.$glow]};
  box-shadow: 0 0 8px rgba(${(p) => rgb[p.$glow]}, 0.6);
`;

export const Text = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
`;

export const Title = styled.div`
  font-size: 0.875rem;
  color: var(--t-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Crumb = styled.span`
  color: var(--t-textFaint);
  margin-right: 0.35rem;
`;

export const Sub = styled.div`
  font-size: 0.7rem;
  color: var(--t-textMuted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Group = styled.span`
  flex-shrink: 0;
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.6rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--t-textGhost);
`;

export const Empty = styled.div`
  padding: 1.25rem 0.75rem;
  font-size: 0.8rem;
  color: var(--t-textMuted);
`;

export const Foot = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.5rem 0.875rem;
  border-top: 1px solid var(--t-border);
  font-size: 0.65rem;
  color: var(--t-textFaint);
  & kbd { margin-right: 0.3rem; }
`;

export const Count = styled.span`
  margin-left: auto;
  font-family: var(--font-geist-mono), monospace;
`;
