// glossaryEntries's styles — moved out of glossaryEntries.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../../theme";

export const PINK = colors.pink;
export const PINK_RGB = rgb.pink;

// ── Demo chrome ─────────────────────────────────────────────────────────

export const DemoWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
`;

export const HighlightWrap = styled.div`
  position: relative;
  display: inline-flex;
  padding: 8px;
  border-radius: 12px;
  border: 1px dashed rgba(${PINK_RGB}, 0.55);
  box-shadow: 0 0 22px rgba(${PINK_RGB}, 0.28), inset 0 0 12px rgba(${PINK_RGB}, 0.08);
  background: rgba(${PINK_RGB}, 0.04);
`;

export const HighlightLabel = styled.span`
  position: absolute;
  top: -9px;
  left: 10px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  padding: 1px 6px;
  background: rgba(6, 8, 12, 1);
  color: ${PINK};
  border: 1px solid rgba(${PINK_RGB}, 0.5);
  border-radius: 4px;

  [data-theme="light"] & {
    background: var(--t-surface);
  }
`;

export const Caption = styled.p`
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.6));
  max-width: 34rem;
  text-align: center;
  margin: 0;
`;

// ── Demo styles (lifted verbatim from the sandbox registry) ─────────────

export const GlcStage = styled.div`
  position: relative;
  /* Every child is absolutely positioned, so the stage has no intrinsic width —
     it relied on the sandbox cell to stretch it. Sized here: the group ends at
     162px and the 130px tree sits 10px off the right edge. */
  width: 330px;
  height: 150px;
  border: 1px solid rgba(0, 228, 253, 0.25);
  border-radius: 10px;
  overflow: hidden;
  background-image: radial-gradient(circle, rgba(0, 228, 253, 0.18) 1px, transparent 1.4px);
  background-size: 14px 14px;
`;

export const GlcGroup = styled.div`
  position: absolute;
  left: 12px;
  top: 12px;
  width: 150px;
  height: 118px;
  border: 1px solid rgba(0, 228, 253, 0.3);
  border-radius: 8px;
`;

export const GlcText = styled.div`
  position: absolute;
  left: 14px;
  font-size: 10px;
  color: rgba(234, 247, 250, 0.9);
`;

export const GlcSelected = styled.div`
  position: absolute;
  left: 14px;
  bottom: 12px;
  padding: 5px 14px;
  font-size: 10px;
  font-weight: 700;
  border-radius: 99px;
  color: #bff4ff;
  border: 1px dashed rgba(0, 228, 253, 0.9);
  background: rgba(0, 228, 253, 0.1);
`;

export const GlcTree = styled.div`
  position: absolute;
  right: 10px;
  top: 10px;
  width: 130px;
  display: grid;
  gap: 3px;
  font-size: 9px;
  color: rgba(0, 228, 253, 0.85);

  span {
    padding: 2px 6px;
    border-radius: 5px;
    border: 1px solid rgba(0, 228, 253, 0.2);
  }
  span.sel {
    background: rgba(0, 228, 253, 0.12);
    border-color: rgba(0, 228, 253, 0.5);
  }
`;

export const CsStage = styled.div`
  position: relative;
  width: 300px;
  height: 170px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px dashed rgba(255, 255, 255, 0.14);
  overflow: hidden;
`;

export const CsCanvasHint = styled.span`
  position: absolute;
  top: 8px;
  left: 10px;
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.25);
`;

export const CsSnapEdge = styled.div<{ $accent: string }>`
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: 6px;
  background: color-mix(in srgb, ${(p) => p.$accent} 55%, transparent);
  box-shadow: 0 0 12px color-mix(in srgb, ${(p) => p.$accent} 60%, transparent);
`;

export const CsPanel = styled.div<{ $accent: string }>`
  position: absolute;
  top: 12px;
  right: 14px;
  width: 158px;
  border-radius: 8px;
  background: color-mix(in srgb, ${(p) => p.$accent} 6%, #05060a 94%);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 40%, transparent);
  box-shadow: 0 0 16px color-mix(in srgb, ${(p) => p.$accent} 18%, transparent);
  overflow: hidden;
`;

export const CsPanelHeader = styled.div<{ $accent: string }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${(p) => p.$accent};
  border-bottom: 1px solid color-mix(in srgb, ${(p) => p.$accent} 25%, transparent);
  cursor: grab;
`;

export const CsFieldRow = styled.div<{ $accent: string }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 8px;
  font-size: 10px;
  color: color-mix(in srgb, ${(p) => p.$accent} 70%, #ffffff 30%);
`;

export const CsDdm = styled.span<{ $accent: string }>`
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 9px;
  background: color-mix(in srgb, ${(p) => p.$accent} 14%, transparent);
  border: 1px solid color-mix(in srgb, ${(p) => p.$accent} 45%, transparent);
  color: ${(p) => p.$accent};
`;
