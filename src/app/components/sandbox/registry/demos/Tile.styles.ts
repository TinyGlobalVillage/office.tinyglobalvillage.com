"use client";

import styled from "styled-components";

// ── Tile demo ───────────────────────────────────────────────────────────
// Two variants of the dashboard tile container pattern:
//   TileButton   — clickable launcher: icon + uppercase label + sub, hover
//                  bumps bg + adds outer glow.
//   SectionCard  — non-clickable content holder: always-on ambient glow,
//                  title + optional subtitle + children.
// Single-accent canonical via `color-mix` — one hex drives every derived
// tint/shade/border/glow across both variants.
export const TileDemoWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 0.75rem;
  width: 100%;
`;

export const TileDemoRow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
`;

export const TileButton = styled.button<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-text: color-mix(in srgb, var(--acc) 75%, white 25%);
  --acc-bg: color-mix(in srgb, var(--acc) 6%, transparent);
  --acc-bg-hover: color-mix(in srgb, var(--acc) 10%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 18%, transparent);
  --acc-glow: color-mix(in srgb, var(--acc) 18%, transparent);
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  padding: 0.5rem 0.9rem;
  cursor: pointer;
  transition: background 0.2s, box-shadow 0.2s;
  background: var(--acc-bg);
  border: 1px solid var(--acc-border);
  color: var(--acc-text);
  font-family: inherit;

  &:hover {
    background: var(--acc-bg-hover);
    box-shadow: 0 0 14px var(--acc-glow);
  }
`;

export const TileButtonIcon = styled.span`
  font-size: 1rem;
  line-height: 1;
`;

export const TileButtonLabel = styled.span`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--acc-text);
`;

export const TileButtonSub = styled.span`
  font-size: 0.5625rem;
  color: rgba(255, 255, 255, 0.45);
`;

export const SectionCard = styled.div<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-text: color-mix(in srgb, var(--acc) 75%, white 25%);
  --acc-bg: color-mix(in srgb, var(--acc) 4%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 15%, transparent);
  --acc-glow: color-mix(in srgb, var(--acc) 8%, transparent);
  border-radius: 1rem;
  padding: 1.5rem;
  background: var(--acc-bg);
  border: 1px solid var(--acc-border);
  box-shadow: 0 0 24px var(--acc-glow);
`;

export const SectionCardTitle = styled.h3`
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  margin: 0 0 0.25rem;
  color: var(--acc-text);
`;

export const SectionCardSub = styled.p`
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.55);
  margin: 0 0 1rem;
`;

export const SectionCardBody = styled.p`
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  line-height: 1.5;
`;

export const TileCaption = styled.p`
  margin: 0;
  font-size: 0.6875rem;
  color: rgba(255, 255, 255, 0.45);
  text-align: center;
  line-height: 1.4;
`;
