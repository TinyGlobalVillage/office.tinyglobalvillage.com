// MediaReducerModal's styles — moved out of MediaReducerModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../../theme";
import type { ItemStatus } from "./MediaReducerModal";

export const ACCENT = colors.cyan;
export const ACCENT_RGB = rgb.cyan;

// ── Animations / chrome ───────────────────────────────────────────────────────

export const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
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
  box-shadow: 0 0 40px rgba(${ACCENT_RGB}, 0.12), 0 20px 60px rgba(0,0,0,0.7);
  width: 100%;
  max-width: 780px;
  max-height: 92vh;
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
  flex: 1;
`;

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  scrollbar-width: thin;
`;

export const PillBarRow = styled.div`
  display: flex;
  justify-content: center;
  padding: 0.625rem 1rem 0;
  flex-shrink: 0;
`;

// ── Drop zone ─────────────────────────────────────────────────────────────────

export const DropZone = styled.label<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  border: 1.5px dashed ${(p) => p.$active ? `rgba(${ACCENT_RGB}, 0.65)` : `rgba(${ACCENT_RGB}, 0.25)`};
  background: ${(p) => p.$active ? `rgba(${ACCENT_RGB}, 0.08)` : "rgba(255,255,255,0.02)"};
  padding: 1.375rem 1rem;
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;

  &:hover {
    border-color: rgba(${ACCENT_RGB}, 0.5);
    background: rgba(${ACCENT_RGB}, 0.06);
  }
`;

export const DropText = styled.p`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  margin: 0;
`;

export const DropSub = styled.p`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  margin: 0;
`;

// ── Controls ──────────────────────────────────────────────────────────────────

export const ControlsCard = styled.div`
  border: 1px solid rgba(${ACCENT_RGB}, 0.14);
  border-radius: 0.75rem;
  background: rgba(${ACCENT_RGB}, 0.03);
  padding: 0.75rem 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

export const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  flex-wrap: wrap;
`;

export const Label = styled.label`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  white-space: nowrap;
`;

export const DdmWrap = styled.div`
  flex: 1;
  min-width: 150px;
`;

export const Select = styled.select`
  background: var(--t-inputBg, rgba(255,255,255,0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;
  cursor: pointer;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const TextInput = styled.input`
  flex: 1;
  min-width: 140px;
  background: var(--t-inputBg, rgba(255,255,255,0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const NumberInput = styled.input`
  width: 76px;
  background: var(--t-inputBg, rgba(255,255,255,0.05));
  border: 1px solid rgba(${ACCENT_RGB}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;
  &:focus { outline: none; border-color: rgba(${ACCENT_RGB}, 0.5); }
`;

export const Slider = styled.input`
  flex: 1;
  min-width: 110px;
  accent-color: ${ACCENT};
`;

export const SliderVal = styled.span`
  font-size: 0.6875rem;
  color: ${ACCENT};
  width: 2rem;
  text-align: right;
`;

// ── QMBM ──────────────────────────────────────────────────────────────────────

export const QmbmBtn = styled.button`
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1px solid rgba(${ACCENT_RGB}, 0.55);
  background: rgba(${ACCENT_RGB}, 0.12);
  color: ${ACCENT};
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  &:hover { background: rgba(${ACCENT_RGB}, 0.22); box-shadow: 0 0 10px rgba(${ACCENT_RGB}, 0.5); }
`;

export const QmbmPanel = styled.div`
  position: absolute;
  inset: 0;
  background: #0d0f1a;
  z-index: 3;
  padding: 0.875rem 1rem 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  animation: ${fadeIn} 0.15s ease;
  [data-theme="light"] & { background: #f4f4f8; }
`;

export const QmbmHead = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(${ACCENT_RGB}, 0.15);
`;

export const QmbmTitle = styled.h3`
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${ACCENT};
  text-shadow: 0 0 6px rgba(${ACCENT_RGB}, 0.6);
  margin: 0;
  flex: 1;
`;

export const QmbmCard = styled.div`
  border: 1px solid rgba(${ACCENT_RGB}, 0.15);
  border-radius: 0.625rem;
  padding: 0.625rem 0.75rem;
  background: rgba(${ACCENT_RGB}, 0.03);
`;

export const QmbmCardTitle = styled.h4`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${ACCENT};
  margin: 0 0 0.25rem;
`;

export const QmbmCardDesc = styled.p`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  margin: 0;
  line-height: 1.45;
`;

export const QmbmCardUse = styled.p`
  font-size: 0.65rem;
  color: var(--t-textGhost);
  margin: 0.3rem 0 0;
  line-height: 1.4;
  b { color: rgba(${ACCENT_RGB}, 0.85); font-weight: 600; }
`;

// ── Batch list ────────────────────────────────────────────────────────────────

export const ListCard = styled.div`
  border: 1px solid rgba(${ACCENT_RGB}, 0.14);
  border-radius: 0.75rem;
  overflow-y: auto;
  /* ~6 rows, then the LIST scrolls — the controls + destination stay in view
     instead of a long batch pushing them off-screen. */
  max-height: 19rem;
  scrollbar-width: thin;
  flex-shrink: 0;
`;

export const Row = styled.div<{ $status: ItemStatus }>`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.625rem;
  border-bottom: 1px solid rgba(${ACCENT_RGB}, 0.08);
  background: ${(p) =>
    p.$status === "error" ? `rgba(${rgb.red}, 0.05)` :
    p.$status === "done" ? `rgba(${ACCENT_RGB}, 0.04)` : "transparent"};
  &:last-child { border-bottom: none; }
`;

export const Thumb = styled.div`
  width: 44px;
  height: 33px;
  border-radius: 0.375rem;
  background: rgba(0,0,0,0.4);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  img { width: 100%; height: 100%; object-fit: cover; }
`;

export const RowName = styled.span`
  flex: 1;
  min-width: 0;
  font-size: 0.6875rem;
  color: var(--t-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const RowSizes = styled.span`
  font-size: 0.625rem;
  color: var(--t-textMuted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  b { color: ${ACCENT}; font-weight: 700; }
  i { color: ${colors.green}; font-style: normal; font-weight: 600; }
`;

export const RowStatus = styled.span<{ $status: ItemStatus }>`
  font-size: 0.625rem;
  font-weight: 700;
  white-space: nowrap;
  color: ${(p) =>
    p.$status === "done" ? colors.green :
    p.$status === "error" ? colors.red :
    p.$status === "working" ? ACCENT : "var(--t-textGhost)"};
`;

export const RowErr = styled.span`
  font-size: 0.5625rem;
  color: ${colors.red};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 10rem;
`;

export const MiniBar = styled.div<{ $pct: number }>`
  width: 64px;
  height: 6px;
  border-radius: 3px;
  background: rgba(${ACCENT_RGB}, 0.15);
  overflow: hidden;
  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${(p) => p.$pct}%;
    background: ${ACCENT};
    transition: width 0.3s ease;
  }
`;

// ── Destination ───────────────────────────────────────────────────────────────

export const DestCard = styled(ControlsCard)``;

export const DestHint = styled.p`
  font-size: 0.625rem;
  color: var(--t-textGhost);
  margin: 0;
  line-height: 1.45;
`;

// ── Footer / actions ──────────────────────────────────────────────────────────

export const Footer = styled.div`
  border-top: 1px solid rgba(${ACCENT_RGB}, 0.12);
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
`;

export const Totals = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  text-align: center;
  b { color: ${ACCENT}; }
  i { color: ${colors.green}; font-style: normal; font-weight: 700; }
`;

export const BtnRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const ActionBtn = styled.button<{ $tone?: "accent" | "danger" | "ghost" }>`
  flex: 1;
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) =>
    p.$tone === "danger" ? `rgba(${rgb.red}, 0.1)` :
    p.$tone === "ghost" ? "rgba(255,255,255,0.04)" : `rgba(${ACCENT_RGB}, 0.14)`};
  border: 1px solid ${(p) =>
    p.$tone === "danger" ? `rgba(${rgb.red}, 0.35)` :
    p.$tone === "ghost" ? "rgba(255,255,255,0.12)" : `rgba(${ACCENT_RGB}, 0.4)`};
  color: ${(p) =>
    p.$tone === "danger" ? colors.red :
    p.$tone === "ghost" ? "var(--t-textMuted)" : ACCENT};

  &:hover:not(:disabled) {
    box-shadow: 0 0 14px ${(p) =>
    p.$tone === "danger" ? `rgba(${rgb.red}, 0.35)` : `rgba(${ACCENT_RGB}, 0.35)`};
  }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export const ErrorBox = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
  background: rgba(${rgb.red}, 0.08);
  border: 1px solid rgba(${rgb.red}, 0.2);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
`;

export const SavedBox = styled.div`
  font-size: 0.6875rem;
  color: ${colors.green};
  background: rgba(${rgb.green}, 0.07);
  border: 1px solid rgba(${rgb.green}, 0.25);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
  line-height: 1.5;
  word-break: break-all;
`;
