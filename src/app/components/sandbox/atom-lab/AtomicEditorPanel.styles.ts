// AtomicEditorPanel's styles — moved out of AtomicEditorPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../../../theme";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

export const labScrollbar = css`
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(${PINK_RGB}, 0.3);
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(${PINK_RGB}, 0.5);
  }
`;

// ── Atomic Editor panel ─────────────────────────────────────────────────

export const Editor = styled.aside`
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-left: 1px solid rgba(${PINK_RGB}, 0.16);
  background: rgba(${PINK_RGB}, 0.025);

  [data-theme="light"] & {
    background: rgba(${PINK_RGB}, 0.04);
  }
`;

export const EditorHead = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(${PINK_RGB}, 0.14);
`;

export const EditorTitle = styled.span`
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.75);
`;

export const EditorAtom = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: ${PINK};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const SaveChip = styled.span<{ $state: "idle" | "saving" | "saved" | "error" }>`
  margin-left: auto;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${(p) =>
    p.$state === "error" ? "#ff6b6b" : p.$state === "saved" ? "#4ade80" : `rgba(${PINK_RGB}, 0.55)`};
  opacity: ${(p) => (p.$state === "idle" ? 0 : 1)};
  transition: opacity 0.35s ease;
  white-space: nowrap;
`;

export const HistoryBtn = styled.button`
  flex: none;
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  line-height: 1;
  border-radius: 6px;
  background: rgba(${PINK_RGB}, 0.08);
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  color: ${PINK};
  cursor: pointer;
  &:hover:not(:disabled) {
    background: rgba(${PINK_RGB}, 0.18);
  }
  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
`;

export const ResetAtomBtn = styled.button`
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(${PINK_RGB}, 0.08);
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  color: ${PINK};
  cursor: pointer;
  white-space: nowrap;
  &:hover {
    background: rgba(${PINK_RGB}, 0.16);
  }
`;

export const EditorScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px 24px;
  ${labScrollbar}
`;

export const Section = styled.div`
  & + & {
    margin-top: 6px;
  }
`;

export const SectionHead = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 6px;
  background: transparent;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  &:hover {
    background: rgba(${PINK_RGB}, 0.06);
  }
`;

export const SectionTitle = styled.span`
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.7);
  flex: 1;
  text-align: left;
`;

export const SectionBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 4px 6px 10px;
`;

/* Sub-group label inside a section (Fill / Stroke / Transform / Icon effects). */
export const SubHead = styled.div`
  margin-top: 6px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(${PINK_RGB}, 0.45);
  border-top: 1px solid rgba(${PINK_RGB}, 0.12);
  padding-top: 7px;
`;

export const IconHint = styled.div`
  font-size: 10px;
  line-height: 1.4;
  color: rgba(${PINK_RGB}, 0.45);
  padding: 0 2px;
`;

/* State pills — which state the levers edit, and the canvas previews. */
export const StateRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding-bottom: 2px;
`;

export const StatePill = styled.button<{ $on: boolean; $set: boolean }>`
  padding: 3px 9px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-radius: 999px;
  cursor: pointer;
  border: 1px solid rgba(${PINK_RGB}, ${(p) => (p.$on ? 0.85 : p.$set ? 0.5 : 0.2)});
  background: rgba(${PINK_RGB}, ${(p) => (p.$on ? 0.16 : p.$set ? 0.07 : 0.03)});
  color: rgba(${PINK_RGB}, ${(p) => (p.$on ? 1 : p.$set ? 0.8 : 0.55)});
  &:hover {
    border-color: rgba(${PINK_RGB}, 0.7);
  }
`;

export const ClearStateBtn = styled.button`
  align-self: flex-start;
  margin-top: 2px;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 700;
  border-radius: 6px;
  border: 1px solid rgba(${PINK_RGB}, 0.3);
  background: transparent;
  color: rgba(${PINK_RGB}, 0.7);
  cursor: pointer;
  white-space: nowrap;
  &:hover:not(:disabled) {
    background: rgba(${PINK_RGB}, 0.08);
  }
  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
`;

// ── Control rows ────────────────────────────────────────────────────────

export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 24px;
`;

export const RowLabel = styled.span`
  flex: 0 0 84px;
  font-size: 11px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.72);

  [data-theme="light"] & {
    color: rgba(0, 0, 0, 0.62);
  }
`;

export const RangeInput = styled.input`
  flex: 1;
  min-width: 0;
  accent-color: ${PINK};
  cursor: pointer;
`;

export const NumInput = styled.input`
  flex: 0 0 54px;
  width: 54px;
  padding: 3px 5px;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(${PINK_RGB}, 0.25);
  border-radius: 6px;
  outline: none;
  &:focus {
    border-color: rgba(${PINK_RGB}, 0.6);
  }

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.04);
  }
`;

export const TextInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 5px 8px;
  font-size: 12px;
  color: inherit;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(${PINK_RGB}, 0.25);
  border-radius: 6px;
  outline: none;
  &:focus {
    border-color: rgba(${PINK_RGB}, 0.6);
  }

  [data-theme="light"] & {
    background: rgba(0, 0, 0, 0.04);
  }
`;

export const ColorSwatch = styled.input`
  flex: 0 0 30px;
  width: 30px;
  height: 22px;
  padding: 0;
  border: 1px solid rgba(${PINK_RGB}, 0.35);
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  &::-webkit-color-swatch-wrapper {
    padding: 2px;
  }
  &::-webkit-color-swatch {
    border: none;
    border-radius: 4px;
  }
`;

export const HexCode = styled.span`
  flex: 1;
  font-size: 10.5px;
  font-weight: 600;
  font-family: ui-monospace, monospace;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.5);
  text-transform: lowercase;

  [data-theme="light"] & {
    color: rgba(0, 0, 0, 0.45);
  }
`;

/* ResetButton vocab: 20×20 cyan square with the ↺ glyph. */
export const ResetSq = styled.button`
  flex: none;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  line-height: 1;
  color: #22d3ee;
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.4);
  border-radius: 5px;
  cursor: pointer;
  &:hover {
    background: rgba(34, 211, 238, 0.18);
  }
`;

export const SwitchBtn = styled.button<{ $on: boolean }>`
  flex: none;
  width: 34px;
  height: 18px;
  border-radius: 999px;
  position: relative;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${PINK_RGB}, 0.35)` : "rgba(255,255,255,0.08)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${PINK_RGB}, 0.7)` : "rgba(255,255,255,0.2)")};
  transition: background 0.15s ease;
`;

export const SwitchThumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 2px;
  left: ${(p) => (p.$on ? "17px" : "2px")};
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? PINK : "rgba(255,255,255,0.5)")};
  box-shadow: ${(p) => (p.$on ? `0 0 6px rgba(${PINK_RGB}, 0.8)` : "none")};
  transition: left 0.15s ease, background 0.15s ease;
`;

export const SizeReadout = styled.div`
  font-size: 10.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: rgba(${PINK_RGB}, 0.55);
  padding: 0 6px;
`;

export const HeaderDdmWrap = styled.div`
  min-width: 170px;
  max-width: 240px;
  & button[aria-haspopup="menu"] {
    padding: 6px 12px;
    font-size: 12.5px;
  }
`;
