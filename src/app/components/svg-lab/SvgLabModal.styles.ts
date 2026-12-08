// SvgLabModal's styles — moved out of SvgLabModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css, keyframes } from "styled-components";
import { colors, rgb } from "../../theme";

export const ACCENT = colors.pink;
export const ACCENT_RGB = rgb.pink;

// ── chrome ────────────────────────────────────────────────────────────────────

export const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

/* Lab-themed scrollbar (Scrollbar vocab): pink accent thumb on a transparent
   track, both WebKit and Firefox, light mode included. Every scrolling surface
   in the lab uses it so nothing falls back to the OS white bar. */
export const labScrollbar = css`
  scrollbar-width: thin;
  scrollbar-color: rgba(${ACCENT_RGB}, 0.45) transparent;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(${ACCENT_RGB}, 0.35);
    border-radius: 4px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: rgba(${ACCENT_RGB}, 0.6);
  }
  &::-webkit-scrollbar-corner {
    background: transparent;
  }

  [data-theme="light"] & {
    scrollbar-color: rgba(${ACCENT_RGB}, 0.55) transparent;
  }
`;

/* Embedded (inside the Sandbox modal): no fixed overlay, no card chrome —
   just fill the host's body row. The lab's own sections keep their styling. */
export const Passthrough = styled.div`
  display: contents;
`;

export const EmbeddedFrame = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  background: transparent;
`;

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  /* Above the SandboxModal overlay (9999) but below DDM menus (12000) and SBDM
     panels (2000000), so pickers opened inside the lab float over it. */
  z-index: 11000;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

export const Modal = styled.div`
  background: #0d0f1a;
  border: 1px solid rgba(${ACCENT_RGB}, 0.22);
  border-radius: 1rem;
  box-shadow: 0 0 40px rgba(${ACCENT_RGB}, 0.12), 0 20px 60px rgba(0, 0, 0, 0.7);
  width: 100%;
  max-width: 1060px;
  max-height: 94vh;
  display: flex;
  flex-direction: column;
  animation: ${fadeIn} 0.18s ease;
  overflow: hidden;
  position: relative;

  [data-theme="light"] & {
    background: #f4f4f8;
    border-color: rgba(${ACCENT_RGB}, 0.18);
  }

  @media (max-width: 768px) {
    width: 100vw;
    max-width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid rgba(${ACCENT_RGB}, 0.12);
  gap: 0.75rem;
  flex-shrink: 0;
`;

export const ModalTitle = styled.h2`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${ACCENT};
  text-shadow: 0 0 8px rgba(${ACCENT_RGB}, 0.8), 0 0 20px rgba(${ACCENT_RGB}, 0.4);
  margin: 0;
`;

export const HeaderSub = styled.span`
  flex: 1;
  font-size: 0.6875rem;
  color: rgba(${ACCENT_RGB}, 0.65);
`;

export const PickerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  flex-wrap: wrap;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(${ACCENT_RGB}, 0.08);
`;

export const GridToggle = styled.button<{ $on?: boolean }>`
  margin-left: auto;
  padding: 0.35rem 0.7rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${ACCENT_RGB}, 0.22)` : `rgba(${ACCENT_RGB}, 0.1)`)};
  border: 1px solid rgba(${ACCENT_RGB}, 0.4);
  color: ${ACCENT};
  &:hover { background: rgba(${ACCENT_RGB}, 0.22); }
`;

/* Icon browse grid — a drag-resizable drawer. The rail below it drags the
   height; drag past the minimum (or click the rail) and it collapses. */
export const GridStrip = styled.div<{ $h: number }>`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 0.5rem 1rem;
  height: ${(p) => p.$h}px;
  overflow-y: auto;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.015);
  ${labScrollbar}
`;

export const GridResizer = styled.div<{ $dragging: boolean }>`
  flex-shrink: 0;
  height: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ns-resize;
  touch-action: none;
  border-bottom: 1px solid rgba(${ACCENT_RGB}, 0.08);
  background: ${(p) => (p.$dragging ? `rgba(${ACCENT_RGB}, 0.14)` : "transparent")};
  &:hover {
    background: rgba(${ACCENT_RGB}, 0.1);
  }
`;

export const GridGrip = styled.span`
  width: 44px;
  height: 3px;
  border-radius: 2px;
  background: rgba(${ACCENT_RGB}, 0.5);
  box-shadow: 0 0 6px rgba(${ACCENT_RGB}, 0.4);
`;

export const GridCell = styled.button<{ $active?: boolean }>`
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  background: ${(p) => (p.$active ? `rgba(${ACCENT_RGB}, 0.25)` : "transparent")};
  border: 1px solid ${(p) => (p.$active ? `rgba(${ACCENT_RGB}, 0.7)` : "transparent")};
  color: ${(p) => (p.$active ? ACCENT : "var(--t-textMuted, rgba(255,255,255,0.7))")};
  &:hover { background: rgba(${ACCENT_RGB}, 0.14); color: ${ACCENT}; }
  svg { width: 17px; height: 17px; }
`;

export const Body = styled.div`
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 0.875rem;
  padding: 0.875rem 1rem;
  overflow: hidden;

  @media (max-width: 768px) {
    flex-direction: column;
    overflow-y: auto;
  }
`;

export const Stage = styled.div<{ $checker: boolean }>`
  flex: 1;
  min-width: 0;
  min-height: 260px;
  border: 1px solid rgba(${ACCENT_RGB}, 0.14);
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  ${labScrollbar}
  ${(p) =>
    p.$checker
      ? `background: repeating-conic-gradient(rgba(255,255,255,0.07) 0% 25%, rgba(0,0,0,0.12) 0% 50%) 0 0 / 18px 18px;`
      : ""}
`;

export const Artboard = styled.div<{ $frame: boolean }>`
  flex-shrink: 0;
  ${(p) => (p.$frame ? `box-shadow: 0 0 0 1px rgba(${ACCENT_RGB}, 0.55), 0 0 18px rgba(${ACCENT_RGB}, 0.18);` : "")}
  svg {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

export const StageEmpty = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.5));
  padding: 1rem;
  text-align: center;
`;

export const Controls = styled.div`
  width: 320px;
  flex-shrink: 0;
  overflow-y: auto;
  ${labScrollbar}
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding-right: 2px;

  @media (max-width: 768px) {
    width: 100%;
    overflow-y: visible;
  }
`;

export const Section = styled.div`
  border: 1px solid rgba(${ACCENT_RGB}, 0.14);
  border-radius: 0.75rem;
  background: rgba(${ACCENT_RGB}, 0.03);
  padding: 0.625rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const SectionTitle = styled.h3`
  margin: 0;
  font-size: 0.625rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(${ACCENT_RGB}, 0.75);
`;

export const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
`;

export const Label = styled.label`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  white-space: nowrap;
`;

export const ColorInput = styled.input`
  width: 30px;
  height: 26px;
  padding: 0;
  border: 1px solid rgba(${ACCENT_RGB}, 0.3);
  border-radius: 0.4rem;
  background: transparent;
  cursor: pointer;
  &::-webkit-color-swatch-wrapper { padding: 2px; }
  &::-webkit-color-swatch { border: none; border-radius: 0.25rem; }
`;

export const HexInput = styled.input`
  width: 84px;
  background: var(--t-inputBg, rgba(255, 255, 255, 0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.3rem 0.5rem;
  color: var(--t-text);
  font-size: 0.72rem;
  font-family: monospace;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const SwatchRow = styled.div`
  display: flex;
  gap: 0.35rem;
`;

export const Swatch = styled.button<{ $active?: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 6px;
  cursor: pointer;
  border: 2px solid ${(p) => (p.$active ? ACCENT : "rgba(255,255,255,0.15)")};
  &:hover { border-color: rgba(${ACCENT_RGB}, 0.7); }
`;

export const NumberInput = styled.input`
  width: 68px;
  background: var(--t-inputBg, rgba(255, 255, 255, 0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.3rem 0.5rem;
  color: var(--t-text);
  font-size: 0.72rem;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const TextInput = styled.input`
  flex: 1;
  min-width: 140px;
  background: var(--t-inputBg, rgba(255, 255, 255, 0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const Slider = styled.input`
  flex: 1;
  min-width: 90px;
  accent-color: ${ACCENT};
`;

export const SliderVal = styled.span`
  font-size: 0.6875rem;
  color: ${ACCENT};
  width: 2rem;
  text-align: right;
`;

export const MiniBtn = styled.button<{ $on?: boolean }>`
  min-width: 26px;
  height: 26px;
  padding: 0 0.35rem;
  border-radius: 0.4rem;
  font-size: 0.68rem;
  font-weight: 700;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${ACCENT_RGB}, 0.25)` : "rgba(255,255,255,0.04)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${ACCENT_RGB}, 0.6)` : "rgba(255,255,255,0.12)")};
  color: ${(p) => (p.$on ? ACCENT : "var(--t-textMuted)")};
  &:hover { border-color: rgba(${ACCENT_RGB}, 0.5); color: ${ACCENT}; }
`;

export const PresetBtn = styled.button<{ $on?: boolean }>`
  padding: 0.25rem 0.55rem;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 700;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${ACCENT_RGB}, 0.22)` : "rgba(255,255,255,0.04)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${ACCENT_RGB}, 0.55)` : "rgba(255,255,255,0.12)")};
  color: ${(p) => (p.$on ? ACCENT : "var(--t-textMuted)")};
  &:hover { border-color: rgba(${ACCENT_RGB}, 0.5); color: ${ACCENT}; }
`;

export const VbField = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

export const VbEcho = styled.code`
  font-size: 0.62rem;
  color: rgba(${ACCENT_RGB}, 0.65);
  margin-left: auto;
`;

export const LayerList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 10rem;
  overflow-y: auto;
  ${labScrollbar}
`;

export const LayerRow = styled.div<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.3rem;
  border-radius: 0.4rem;
  background: ${(p) => (p.$active ? `rgba(${ACCENT_RGB}, 0.12)` : "transparent")};
`;

export const EyeBtn = styled.button<{ $off?: boolean }>`
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  cursor: pointer;
  background: transparent;
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  color: ${(p) => (p.$off ? "rgba(255,255,255,0.3)" : ACCENT)};
  &:hover { border-color: rgba(${ACCENT_RGB}, 0.55); }
`;

export const LayerName = styled.button`
  flex: 1;
  text-align: left;
  background: none;
  border: none;
  padding: 0.15rem 0.25rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--t-text);
  cursor: pointer;
  &:hover { color: ${ACCENT}; }
`;

export const Chip = styled.span`
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
`;

export const LayerDetail = styled.div`
  border-top: 1px dashed rgba(${ACCENT_RGB}, 0.2);
  padding-top: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

export const DetailTitle = styled.div`
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${ACCENT};
`;

export const Footer = styled.div`
  border-top: 1px solid rgba(${ACCENT_RGB}, 0.12);
  padding: 0.625rem 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
`;

export const Note = styled.div`
  font-size: 0.6875rem;
  color: ${colors.green};
`;

export const BakeLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  white-space: nowrap;
  cursor: pointer;
  input { accent-color: ${ACCENT}; }
`;

export const BtnRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const ActionBtn = styled.button`
  flex: 1;
  padding: 0.55rem 0.875rem;
  border-radius: 0.75rem;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  background: rgba(${ACCENT_RGB}, 0.14);
  border: 1px solid rgba(${ACCENT_RGB}, 0.4);
  color: ${ACCENT};
  &:hover:not(:disabled) { box-shadow: 0 0 14px rgba(${ACCENT_RGB}, 0.35); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const ApplyWrap = styled.div`
  margin-left: auto;
  & button[aria-haspopup],
  & button[aria-expanded] {
    background: rgba(${ACCENT_RGB}, 0.18);
    border-color: rgba(${ACCENT_RGB}, 0.5);
    color: ${ACCENT};
  }
`;

export const HiddenCapture = styled.div`
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
`;
