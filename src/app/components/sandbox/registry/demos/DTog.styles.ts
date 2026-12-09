"use client";

import styled from "styled-components";

// ── DTog (Drag Toggle) + Scrollbar demos ────────────────────────────────

export const DTogRow = styled.div`
  display: flex;
  width: 320px;
  height: 140px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, #ff4ecb 25%, transparent);
  background: linear-gradient(160deg, color-mix(in srgb, #ff4ecb 6%, #0a0a12), #05050a);
`;

export const DTogPanel = styled.div<{ $left?: boolean }>`
  flex: 1;
  padding: 0.55rem 0.75rem;
  font-size: 0.625rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const DTogDivider = styled.div`
  width: 8px;
  flex-shrink: 0;
  position: relative;
  cursor: col-resize;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;

  > svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: rgba(255, 78, 203, 0.75);
    opacity: 0.8;
    transition: opacity 0.15s, filter 0.15s, color 0.15s;
    pointer-events: none;
  }

  &:hover {
    background: rgba(255, 78, 203, 0.1);
    border-color: rgba(255, 78, 203, 0.45);
    box-shadow:
      0 0 10px rgba(255, 78, 203, 0.35),
      inset 0 0 6px rgba(255, 78, 203, 0.18);
    > svg {
      opacity: 1;
      color: #ff4ecb;
      filter: drop-shadow(0 0 3px rgba(255, 78, 203, 0.6));
    }
  }
`;

export const DTogTabRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.5rem;
`;

export const DTogTab = styled.div`
  width: 22px;
  height: 48px;
  border-radius: 0 6px 6px 0;
  background: rgba(255, 78, 203, 0.1);
  border: 1px solid rgba(255, 78, 203, 0.3);
  border-left: none;
  color: #ff4ecb;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 0 3px rgba(255, 78, 203, 0.4));
`;

export const DTogTabRight = styled(DTogTab)`
  border-radius: 6px 0 0 6px;
  border: 1px solid rgba(255, 78, 203, 0.3);
  border-right: none;
`;

export const DTogTabLabel = styled.span`
  font-size: 0.625rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 78, 203, 0.75);
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

// ── RSD (Row Section Divider) demo ──────────────────────────────────────

export const RsdRow = styled.div`
  display: flex;
  align-items: center;
  width: 320px;
  height: 56px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, #ff4ecb 22%, transparent);
  background: linear-gradient(160deg, color-mix(in srgb, #ff4ecb 6%, #0a0a12), #05050a);
`;

export const RsdCol = styled.div`
  flex: 1;
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.9rem;
  font-size: 0.625rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 78, 203, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const RsdLine = styled.div`
  flex: 0 0 1px;
  align-self: stretch;
  background: rgba(255, 78, 203, 0.35);
`;

// Sandbox-mirror layout: the pattern here matches `SandboxModal.tsx` — a
// Header row (HeaderLeft + RSD + HeaderRight) stacked above a Body row
// (FileSidebar + DTog + CenterPane). The RSD and DTog share the same
// x-position and the same accent color: the DTog's OUTSIDE (right) hairline
// inherits the RSD's pink at rest so the neon line reads as one continuous
// stroke from the top of the header down through the full body split.
// All four DTog edges light up on hover/drag.

const SANDBOX_LEFT_W = 128;

 // width of the left column in the demo

export const RsdStackFrame = styled.div`
  display: flex;
  flex-direction: column;
  width: 340px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, #ff4ecb 22%, transparent);
  background: linear-gradient(160deg, color-mix(in srgb, #ff4ecb 6%, #0a0a12), #05050a);
`;

export const RsdHeaderRow = styled.div`
  display: flex;
  align-items: stretch;
  height: 38px;
  border-bottom: 1px solid rgba(255, 78, 203, 0.18);
`;

export const RsdHeaderLeft = styled.div`
  flex-shrink: 0;
  width: ${SANDBOX_LEFT_W}px;
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
  font-size: 0.625rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 78, 203, 0.75);
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

export const RsdHeaderRight = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 0.75rem 0 0.6rem;
  font-size: 0.6rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.5);
`;

// The RSD — 1px rail; margin-left: 7px so it lands on the DTog's outside edge
// (DTog width 8 − 1px right hairline = 7px offset from the left column).
export const RsdHeaderRsd = styled.div`
  flex: 0 0 1px;
  align-self: stretch;
  margin-left: 7px;
  background: rgba(255, 78, 203, 0.35);

  [data-theme="light"] & {
    background: rgba(255, 78, 203, 0.22);
  }
`;

export const RsdBodyRow = styled.div`
  display: flex;
  align-items: stretch;
  min-height: 80px;
`;

export const RsdFilePanel = styled.div`
  flex-shrink: 0;
  width: ${SANDBOX_LEFT_W}px;
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
  font-size: 0.6rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.5);
`;

export const RsdCenterPane = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
  font-size: 0.6rem;
  font-family: var(--font-geist-mono, monospace);
  color: rgba(255, 255, 255, 0.5);
`;

// DTog — closed rectangle with the OUTSIDE (right) hairline tinted to match
// the RSD's accent at rest. The other three hairlines stay neutral until the
// whole rectangle lights up on hover.
export const RsdHoverDTog = styled.div`
  width: 8px;
  flex-shrink: 0;
  position: relative;
  cursor: col-resize;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-right-color: rgba(255, 78, 203, 0.35);
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;

  [data-theme="light"] & {
    border-right-color: rgba(255, 78, 203, 0.22);
  }

  > svg {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: rgba(255, 78, 203, 0.75);
    opacity: 0.8;
    transition: opacity 0.15s, filter 0.15s, color 0.15s;
    pointer-events: none;
  }

  &:hover {
    background: rgba(255, 78, 203, 0.1);
    border-color: rgba(255, 78, 203, 0.4);
    box-shadow:
      0 0 10px rgba(255, 78, 203, 0.35),
      inset 0 0 6px rgba(255, 78, 203, 0.18);
    > svg {
      opacity: 1;
      color: #ff4ecb;
      filter: drop-shadow(0 0 3px rgba(255, 78, 203, 0.55));
    }
  }
`;
