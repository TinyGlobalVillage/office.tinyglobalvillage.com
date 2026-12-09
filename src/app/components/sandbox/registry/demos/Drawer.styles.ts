"use client";

import styled from "styled-components";

export const DrawerShell = styled.div<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-bg-top: color-mix(in srgb, var(--acc) 10%, #0a0a12);
  --acc-bg-bot: color-mix(in srgb, var(--acc) 4%, #05050a);
  --acc-border: color-mix(in srgb, var(--acc) 35%, transparent);
  --acc-glow: color-mix(in srgb, var(--acc) 25%, transparent);
  position: relative;
  width: 220px;
  height: 140px;
  border-radius: 10px;
  background: linear-gradient(160deg, var(--acc-bg-top), var(--acc-bg-bot));
  border: 1px solid var(--acc-border);
  box-shadow: 0 0 22px var(--acc-glow), inset 0 0 12px color-mix(in srgb, var(--acc) 6%, transparent);
  display: flex;
  flex-direction: column;
  padding: 0.55rem 0.6rem;
  gap: 0.35rem;
`;

export const DrawerTabPill = styled.div<{ $accent: string; $side?: "left" | "right" }>`
  --acc: ${(p) => p.$accent};
  --acc-bg: color-mix(in srgb, var(--acc) 14%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 45%, transparent);
  --acc-text: color-mix(in srgb, var(--acc) 75%, white 25%);
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${(p) => (p.$side === "right" ? "right: -16px;" : "left: -16px;")}
  width: 20px;
  height: 52px;
  border-radius: ${(p) => (p.$side === "right" ? "6px 0 0 6px" : "0 6px 6px 0")};
  background: var(--acc-bg);
  border: 1px solid var(--acc-border);
  color: var(--acc-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const DrawerBodyHint = styled.div`
  font-size: 0.625rem;
  color: rgba(255, 255, 255, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

export const MenuBtnRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: center;
`;

export const MenuBtn = styled.button<{ $accent: string }>`
  --acc: ${(p) => p.$accent};
  --acc-bg: color-mix(in srgb, var(--acc) 14%, transparent);
  --acc-bg-hover: color-mix(in srgb, var(--acc) 28%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 45%, transparent);
  --acc-text: color-mix(in srgb, var(--acc) 75%, white 25%);
  --acc-glow: color-mix(in srgb, var(--acc) 50%, transparent);
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  background: var(--acc-bg);
  border: 1px solid var(--acc-border);
  color: var(--acc-text);
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-shadow: 0 0 6px var(--acc-glow);
  transition: background 0.15s, box-shadow 0.15s;
  &:hover {
    background: var(--acc-bg-hover);
    box-shadow: 0 0 10px var(--acc-glow);
  }
`;

export const MenuSep = styled.div<{ $accent: string }>`
  width: 1px;
  height: 1.25rem;
  background: color-mix(in srgb, ${(p) => p.$accent} 30%, transparent);
  margin: 0 0.2rem;
`;

export const NeonPill = styled.button<{ $accent: string; $compact?: boolean }>`
  --acc: ${(p) => p.$accent};
  --acc-bg: color-mix(in srgb, var(--acc) 12%, transparent);
  --acc-bg-hover: color-mix(in srgb, var(--acc) 22%, transparent);
  --acc-border: color-mix(in srgb, var(--acc) 45%, transparent);
  --acc-text: color-mix(in srgb, var(--acc) 75%, white 25%);
  --acc-glow: color-mix(in srgb, var(--acc) 50%, transparent);
  padding: ${(p) => (p.$compact ? "0.3rem 0.75rem" : "0.5rem 1rem")};
  border-radius: 999px;
  font-size: ${(p) => (p.$compact ? "0.625rem" : "0.75rem")};
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  background: var(--acc-bg);
  border: 1px solid var(--acc-border);
  color: var(--acc-text);
  text-shadow: 0 0 6px var(--acc-glow);
  transition: background 0.15s, box-shadow 0.15s;
  &:hover {
    background: var(--acc-bg-hover);
    box-shadow: 0 0 10px var(--acc-glow);
  }
`;
