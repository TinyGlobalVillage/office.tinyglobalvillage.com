// RcsDiaryModal's styles — moved out of RcsDiaryModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";
import type { EntryType } from "./RcsDiaryModal";

export const TYPE_RGB: Record<EntryType, string> = {
  log: "var(--t-textFaint)",
  decision: `rgb(${rgb.gold})`,
  observation: `rgb(${rgb.cyan})`,
  learning: `rgb(${rgb.violet})`,
  incident: `rgb(${rgb.red})`,
};

/* ── Inline QMBM (lavender popover; reads template live) ───────────── */

export const QmbmTrigger = styled.button`
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  border: 1px solid rgba(167, 139, 250, 0.5);
  background: rgba(167, 139, 250, 0.1);
  color: rgb(167, 139, 250);
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:hover {
    background: rgba(167, 139, 250, 0.22);
  }
`;

export const QmbmPopover = styled.div`
  position: absolute;
  top: 2.6rem;
  left: 1.5rem;
  z-index: 110;
  width: min(480px, 70vw);
  max-height: 50vh;
  overflow-y: auto;
  border: 1px solid rgba(167, 139, 250, 0.4);
  background: var(--t-cardGrad);
  border-radius: 8px;
  padding: 1rem 1.2rem;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5), 0 0 24px rgba(167, 139, 250, 0.15);
  font-size: 0.78rem;
  color: var(--t-text);
  line-height: 1.55;
  pre {
    background: var(--t-inputBg);
    padding: 0.6rem 0.75rem;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 0.72rem;
  }
  h1, h2, h3 { color: rgb(167, 139, 250); margin: 0.6rem 0 0.3rem; }
`;

/* ── Styled (cyan-themed to match Utils sections) ─────────────────── */

export const MenuBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--t-border);
  align-items: center;
  background: rgba(${rgb.cyan}, 0.04);
`;

export const Pill = styled.button<{ $active?: boolean }>`
  padding: 0.4rem 0.85rem;
  font-size: 0.78rem;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.6)` : "var(--t-border)")};
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.16)` : "transparent")};
  color: ${(p) => (p.$active ? `rgb(${rgb.cyan})` : "var(--t-text)")};
  cursor: pointer;
  &:hover { background: rgba(${rgb.cyan}, 0.1); }
`;

export const Search = styled.input`
  flex: 1;
  min-width: 12rem;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font-size: 0.85rem;
`;

export const NewBtn = styled.button`
  padding: 0.4rem 0.9rem;
  font-size: 0.85rem;
  border-radius: 6px;
  border: 1px solid rgba(${rgb.cyan}, 0.5);
  background: rgba(${rgb.cyan}, 0.12);
  color: rgb(${rgb.cyan});
  cursor: pointer;
  &:hover { background: rgba(${rgb.cyan}, 0.22); }
`;

export const DayList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const AddmOuter = styled.div`
  width: 100%;
  box-sizing: border-box;
`;

export const AddmOuterHeader = styled.button<{ $open: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  border-radius: 8px;
  border: 1px solid ${(p) => (p.$open ? `rgba(${rgb.cyan}, 0.22)` : `rgba(${rgb.cyan}, 0.08)`)};
  background: ${(p) => (p.$open ? `rgba(${rgb.cyan}, 0.06)` : "transparent")};
  color: ${(p) => (p.$open ? `rgb(${rgb.cyan})` : `rgba(${rgb.cyan}, 0.65)`)};
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  text-align: left;
  min-height: 2.4rem;
  &:hover {
    background: rgba(${rgb.cyan}, 0.1);
    border-color: rgba(${rgb.cyan}, 0.35);
    color: rgb(${rgb.cyan});
  }
`;

export const Caret = styled.span<{ $open: boolean }>`
  display: inline-block;
  transition: transform 120ms ease;
  transform: rotate(${(p) => (p.$open ? "90deg" : "0deg")});
  font-size: 0.7rem;
  width: 0.7rem;
`;

export const DayLabel = styled.span`
  flex: 1;
`;

export const CountChip = styled.span`
  font-size: 0.65rem;
  font-weight: 500;
  color: rgba(${rgb.cyan}, 0.6);
`;

export const AddmOuterBody = styled.div`
  padding: 0.5rem 0.5rem 0.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

/** A featured card's accent: frontmatter `glow:` when it names a theme colour, else gold. */
export const glowOf = (g?: string): string => (g && g in rgb ? rgb[g as keyof typeof rgb] : rgb.gold);

export const AddmInner = styled.div<{ $type: EntryType; $featured?: boolean; $glow?: string }>`
  border-left: 4px solid ${(p) => (p.$featured ? `rgb(${glowOf(p.$glow)})` : TYPE_RGB[p.$type])};
  padding-left: 0;
  ${(p) =>
    p.$featured &&
    `
    border: 1px solid rgba(${glowOf(p.$glow)}, 0.55);
    border-left: 4px solid rgb(${glowOf(p.$glow)});
    border-radius: 8px;
    background: rgba(${glowOf(p.$glow)}, 0.07);
    box-shadow: 0 0 22px rgba(${glowOf(p.$glow)}, 0.2), inset 0 0 30px rgba(${glowOf(p.$glow)}, 0.04);
  `}
`;

export const Star = styled.span<{ $glow?: string }>`
  color: rgb(${(p) => glowOf(p.$glow)});
  filter: drop-shadow(0 0 6px rgba(${(p) => glowOf(p.$glow)}, 0.75));
  flex-shrink: 0;
  font-size: 0.85rem;
`;

export const FeaturedBadge = styled.span<{ $glow?: string }>`
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 0.14rem 0.55rem;
  border-radius: 999px;
  color: rgb(${(p) => glowOf(p.$glow)});
  border: 1px solid rgba(${(p) => glowOf(p.$glow)}, 0.6);
  background: rgba(${(p) => glowOf(p.$glow)}, 0.12);
  box-shadow: 0 0 10px rgba(${(p) => glowOf(p.$glow)}, 0.3);
  flex-shrink: 0;
  white-space: nowrap;
`;

export const AddmInnerHeader = styled.button<{ $open: boolean; $type: EntryType }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.8rem;
  border-radius: 0 6px 6px 0;
  border: 1px solid ${(p) => (p.$open ? "var(--t-border)" : "transparent")};
  background: ${(p) => (p.$open ? "rgba(255,255,255,0.03)" : "transparent")};
  color: var(--t-text);
  cursor: pointer;
  text-align: left;
  font-size: 0.85rem;
  &:hover { background: rgba(255,255,255,0.05); }
`;

export const TimeSpan = styled.span`
  font-size: 0.72rem;
  color: var(--t-textFaint);
  font-variant-numeric: tabular-nums;
`;

export const TypeChip = styled.span<{ $type: EntryType }>`
  font-size: 0.65rem;
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  border: 1px solid ${(p) => TYPE_RGB[p.$type]};
  color: ${(p) => TYPE_RGB[p.$type]};
  text-transform: lowercase;
  letter-spacing: 0.04em;
  flex-shrink: 0;
`;

export const SummaryText = styled.span`
  flex: 1;
  font-size: 0.78rem;
  color: var(--t-textFaint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const EntryBody = styled.div`
  padding: 0.85rem 1.1rem 1.2rem 1.1rem;
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--t-text);
  scroll-behavior: smooth;
  h1 { font-size: 1.15rem; margin: 0.8rem 0 0.5rem; letter-spacing: -0.01em; }
  h2 {
    font-size: 1rem;
    margin: 1.6rem 0 0.6rem;
    padding-bottom: 0.3rem;
    color: rgb(${rgb.cyan});
    border-bottom: 1px solid rgba(${rgb.cyan}, 0.18);
  }
  h3 { font-size: 0.9rem; margin: 1.1rem 0 0.35rem; color: var(--t-text); }
  h1, h2, h3 { scroll-margin-top: 1.25rem; }
  p { margin: 0.6rem 0; }
  a {
    color: rgb(${rgb.cyan});
    text-decoration: none;
    border-bottom: 1px dotted rgba(${rgb.cyan}, 0.5);
  }
  a:hover { border-bottom-style: solid; }
  blockquote {
    border-left: 3px solid rgba(${rgb.cyan}, 0.5);
    padding-left: 0.75rem;
    color: var(--t-textFaint);
    font-style: italic;
    margin: 0.6rem 0;
  }
  /* Clickable outline / table of contents */
  ul { padding-left: 1.5rem; margin: 0.5rem 0; }
  li { margin: 0.32rem 0; }
  .task { margin: 0.2rem 0; }
  .task.done { color: var(--t-textFaint); text-decoration: line-through; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; padding: 0 0.2rem; background: var(--t-inputBg); border-radius: 3px; }
  /* Per-finding solution — green callout, set apart from the problem above it */
  .fix {
    border-left: 3px solid rgba(${rgb.green}, 0.85);
    background: rgba(${rgb.green}, 0.07);
    padding: 0.55rem 0.8rem;
    margin: 0.45rem 0 1.15rem;
    border-radius: 0 6px 6px 0;
    color: rgb(${rgb.green});
    line-height: 1.55;
  }
  .fix .fix-label {
    display: block;
    font-weight: 700;
    font-size: 0.68rem;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    margin-bottom: 0.3rem;
    opacity: 0.95;
  }
  .fix code { color: inherit; background: rgba(${rgb.green}, 0.14); }
  .fix strong { color: inherit; }
`;

export const MenuBox = styled.div`
  position: fixed;
  z-index: 1000;
  min-width: 12rem;
  max-width: 20rem;
  padding: 0.3rem;
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.violet}, 0.4);
  border-radius: 0.5rem;
  box-shadow: 0 10px 28px rgba(${rgb.violet}, 0.18);
`;
export const MenuLabel = styled.div`
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--t-textFaint);
  padding: 0.3rem 0.45rem 0.15rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
export const MenuItem = styled.button`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  text-align: left;
  padding: 0.4rem 0.45rem;
  border: none;
  border-radius: 0.35rem;
  cursor: pointer;
  background: transparent;
  font-size: 0.78rem;
  color: var(--t-text);
  &:hover:not(:disabled) { background: rgba(${rgb.violet}, 0.14); }
  &:disabled { opacity: 0.45; cursor: not-allowed; }
`;
export const MenuItemLink = styled(MenuItem).attrs({ as: "a" })`
  text-decoration: none;
`;
export const MenuSep = styled.div`
  height: 1px;
  margin: 0.2rem 0.1rem;
  background: var(--t-border);
`;
export const DialogScrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--t-overlay);
`;
export const Dialog = styled.div`
  width: min(32rem, calc(100vw - 2rem));
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem 1.1rem;
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  border-radius: 0.75rem;
  box-shadow: 0 0 28px rgba(${rgb.cyan}, 0.18);
`;
export const DialogTitle = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: ${colors.cyan};
`;
export const LinkRow = styled.div`
  display: flex;
  align-items: stretch;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
`;
export const LinkPrefix = styled.span`
  display: flex;
  align-items: center;
  padding: 0 0.5rem;
  font-size: 0.75rem;
  font-family: ui-monospace, monospace;
  color: var(--t-textFaint);
  background: var(--t-inputBg, transparent);
  border-right: 1px solid var(--t-border);
  white-space: nowrap;
`;
export const LinkInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0.45rem 0.5rem;
  border: none;
  outline: none;
  font-size: 0.8rem;
  font-family: ui-monospace, monospace;
  background: transparent;
  color: var(--t-text);
`;
export const Hint = styled.div`
  font-size: 0.7rem;
  color: var(--t-textFaint);
`;
export const ErrLine = styled.div`
  font-size: 0.75rem;
  color: ${colors.red};
`;
export const DialogRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;
export const Toast = styled.div`
  position: fixed;
  left: 50%;
  bottom: 2rem;
  transform: translateX(-50%);
  z-index: 1002;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  font-size: 0.75rem;
  color: ${colors.cyan};
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.cyan}, 0.5);
  box-shadow: 0 0 16px rgba(${rgb.cyan}, 0.25);
`;

export const Empty = styled.div`
  text-align: center;
  padding: 2rem 1rem;
  color: var(--t-textFaint);
  font-size: 0.85rem;
`;

/* ── New entry inline form ───────────────────────────────────────── */

export const FormCard = styled.div`
  border: 1px solid rgba(${rgb.cyan}, 0.3);
  border-radius: 8px;
  background: rgba(${rgb.cyan}, 0.04);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: 7rem 1fr;
  gap: 0.5rem;
  align-items: start;
`;

export const FormLabel = styled.label`
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--t-textFaint);
  padding-top: 0.45rem;
`;

export const FormInput = styled.input`
  padding: 0.45rem 0.65rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font-size: 0.85rem;
`;

export const FormSelect = styled.select`
  padding: 0.45rem 0.65rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font-size: 0.85rem;
`;

export const FormTextarea = styled.textarea`
  padding: 0.55rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font-size: 0.85rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  min-height: 14rem;
  line-height: 1.45;
  resize: vertical;
`;

export const FormActions = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
`;

export const SaveBtn = styled.button<{ $disabled?: boolean }>`
  padding: 0.45rem 1rem;
  font-size: 0.85rem;
  border-radius: 6px;
  border: 1px solid rgba(${rgb.cyan}, 0.6);
  background: ${(p) => (p.$disabled ? "rgba(0,0,0,0.2)" : `rgba(${rgb.cyan}, 0.18)`)};
  color: rgb(${rgb.cyan});
  cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
  opacity: ${(p) => (p.$disabled ? 0.5 : 1)};
`;

export const CancelBtn = styled.button`
  padding: 0.45rem 1rem;
  font-size: 0.85rem;
  border-radius: 6px;
  border: 1px solid var(--t-border);
  background: transparent;
  color: var(--t-text);
  cursor: pointer;
`;
