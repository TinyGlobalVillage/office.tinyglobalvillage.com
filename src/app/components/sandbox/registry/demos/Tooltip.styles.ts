"use client";

import styled from "styled-components";

// ── Tooltip demo ────────────────────────────────────────────────────────
// Single-accent canonical. Every color below is derived from one `$accent`
// hex via `color-mix`, so changing the accent cascades to button bg/border/
// text and tooltip bg/border/arrow/glow in lockstep.
export const TtWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 0.75rem;
`;

export const TtRow = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
`;

export const TtTriggerBtn = styled.button<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-text: color-mix(in srgb, var(--acc) 55%, white 45%);
  --acc-bg: color-mix(in srgb, var(--acc) 12%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 45%, transparent);
  position: relative;
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;
  border: 1px solid var(--acc-border);
  background: var(--acc-bg);
  color: var(--acc-text);
`;

export const TtBubble = styled.div<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-text: color-mix(in srgb, var(--acc) 55%, white 45%);
  --acc-border: color-mix(in srgb, var(--acc) 55%, transparent);
  --acc-glow: color-mix(in srgb, var(--acc) 30%, transparent);
  --bg-top: color-mix(in srgb, var(--acc) 18%, #0a0a12);
  --bg-bottom: color-mix(in srgb, var(--acc) 6%, #05050a);
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.6px;
  line-height: 1.3;
  text-transform: uppercase;
  white-space: nowrap;
  pointer-events: none;
  z-index: 50;
  animation: ttInSb 0.14s ease-out;
  background: linear-gradient(160deg, var(--bg-top), var(--bg-bottom));
  border: 1px solid var(--acc-border);
  color: var(--acc-text);
  box-shadow:
    0 6px 20px rgba(0, 0, 0, 0.5),
    0 0 18px var(--acc-glow);

  &::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%) translateY(-5px) rotate(45deg);
    width: 10px;
    height: 10px;
    background: var(--bg-bottom);
    border-right: 1px solid var(--acc-border);
    border-bottom: 1px solid var(--acc-border);
  }

  @keyframes ttInSb {
    from { opacity: 0; transform: translate(-50%, 3px); }
    to   { opacity: 1; transform: translate(-50%, 0); }
  }
`;

export const TtCaption = styled.p`
  margin: 0;
  font-size: 0.6875rem;
  color: rgba(255, 255, 255, 0.45);
  text-align: center;
  max-width: 28ch;
  line-height: 1.4;
`;
