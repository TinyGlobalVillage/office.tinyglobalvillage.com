// SkillLibraryModal's styles — moved out of SkillLibraryModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba } from "../theme";

/* ── ADDM primitives (matches ChatSettingsModal pattern) ────────── */

export const AddmWrap = styled.div`
  border: 1px solid var(--t-border);
  border-radius: 0.6rem;
  background: var(--t-inputBg);
  overflow: hidden;
  & + & { margin-top: 0.5rem; }
`;

export const AddmHeader = styled.button<{ $open: boolean }>`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 0.85rem;
  background: ${(p) => (p.$open ? glowRgba("violet", 0.08) : "transparent")};
  border: none;
  border-bottom: 1px solid ${(p) => (p.$open ? "var(--t-border)" : "transparent")};
  cursor: pointer;
  text-align: left;
  color: var(--t-text);
  font-size: 0.875rem;
  font-weight: 600;
  transition: background 0.15s;

  &:hover { background: ${glowRgba("violet", 0.06)}; }
`;

export const AddmLabel = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;

export const AddmBlurb = styled.span`
  font-size: 0.7rem;
  color: var(--t-textFaint);
  font-weight: 400;
  line-height: 1.4;
`;

export const StatusBadge = styled.span<{ $status: string }>`
  font-size: 0.55rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  padding: 0.15rem 0.4rem;
  border-radius: 0.3rem;
  color: ${(p) =>
    p.$status === "live" ? colors.green
    : p.$status === "in progress" ? colors.gold
    : "var(--t-textFaint)"};
  background: ${(p) =>
    p.$status === "live" ? glowRgba("green", 0.1)
    : p.$status === "in progress" ? glowRgba("gold", 0.1)
    : "var(--t-inputBg)"};
  border: 1px solid ${(p) =>
    p.$status === "live" ? glowRgba("green", 0.3)
    : p.$status === "in progress" ? glowRgba("gold", 0.3)
    : "var(--t-border)"};
`;

export const SkillSwitchTrack = styled.span<{ $on: boolean }>`
  position: relative;
  display: inline-block;
  width: 32px;
  height: 18px;
  border-radius: 9px;
  background: ${(p) =>
    p.$on
      ? `linear-gradient(90deg, rgba(${rgb.cyan}, 0.3), rgba(${rgb.cyan}, 0.15))`
      : "rgba(120,120,120,0.25)"};
  flex-shrink: 0;
  transition: background 0.2s;
`;

export const SkillSwitchThumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 2px;
  left: ${(p) => (p.$on ? "16px" : "2px")};
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.cyan : "#888")};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
  transition: left 0.2s;
`;

export const AddmBody = styled.div<{ $open: boolean }>`
  max-height: ${(p) => (p.$open ? "60vh" : "0")};
  overflow-y: auto;
  transition: max-height 0.25s ease;
  padding: ${(p) => (p.$open ? "0.85rem" : "0 0.85rem")};
`;

export const Article = styled.article`
  font-size: 0.8rem;
  line-height: 1.55;
  color: var(--t-text);
  h1 { font-size: 1.05rem; margin: 0 0 0.6rem; }
  h2 { font-size: 0.85rem; margin: 1rem 0 0.4rem; color: ${colors.violet}; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; }
  h3 { font-size: 0.78rem; margin: 0.75rem 0 0.3rem; }
  p { margin: 0 0 0.6rem; }
  ul, ol { margin: 0 0 0.6rem; padding-left: 1.15rem; }
  li { margin-bottom: 0.2rem; }
  code, .md-code { font-family: var(--font-geist-mono), monospace; font-size: 0.78em; background: rgba(${rgb.violet}, 0.08); border: 1px solid rgba(${rgb.violet}, 0.15); border-radius: 0.25rem; padding: 0.05em 0.3em; color: ${colors.violet}; }
  pre { background: rgba(0, 0, 0, 0.35); border: 1px solid var(--t-border); border-radius: 0.4rem; padding: 0.5rem 0.7rem; overflow-x: auto; font-family: var(--font-geist-mono), monospace; font-size: 0.75rem; margin: 0 0 0.6rem; }
  table { width: 100%; border-collapse: collapse; margin: 0.4rem 0 0.7rem; font-size: 0.75rem; }
  th, td { padding: 0.3rem 0.5rem; border: 1px solid var(--t-border); text-align: left; vertical-align: top; }
  th { background: rgba(${rgb.violet}, 0.08); font-weight: 700; font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.05em; }
  blockquote { border-left: 3px solid rgba(${rgb.violet}, 0.4); padding: 0.2rem 0.6rem; margin: 0.4rem 0; color: var(--t-textFaint); font-style: italic; }
  hr { border: 0; border-top: 1px solid var(--t-border); margin: 0.8rem 0; }
  strong { color: var(--t-text); }
`;

export const LoadingNote = styled.div`
  text-align: center;
  padding: 1rem;
  color: var(--t-textFaint);
  font-size: 0.8rem;
`;
