// MediaConverterModal's styles — moved out of MediaConverterModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../theme";

// ── Animations ────────────────────────────────────────────────────────────────

export const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.97); }
  to   { opacity: 1; transform: scale(1); }
`;

// ── Overlay + Modal ───────────────────────────────────────────────────────────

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
  border: 1px solid rgba(${rgb.green}, 0.22);
  border-radius: 1rem;
  box-shadow: 0 0 40px rgba(${rgb.green}, 0.12), 0 20px 60px rgba(0,0,0,0.7);
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  animation: ${fadeIn} 0.18s ease;
  overflow: hidden;

  [data-theme="light"] & {
    background: #f4f4f8;
    border-color: rgba(${rgb.green}, 0.18);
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
  border-bottom: 1px solid rgba(${rgb.green}, 0.12);
  gap: 0.75rem;
  flex-shrink: 0;
`;

export const ModalTitle = styled.h2`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${colors.green};
  text-shadow: 0 0 8px rgba(${rgb.green}, 0.8), 0 0 20px rgba(${rgb.green}, 0.4);
  margin: 0;
  flex: 1;
`;

export const CloseBtn = styled.button`
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.green}, 0.08);
  border: 1px solid rgba(${rgb.green}, 0.2);
  color: ${colors.green};
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.15);
    box-shadow: 0 0 14px rgba(${rgb.green}, 0.6);
  }
`;

// ── Tabs ──────────────────────────────────────────────────────────────────────

export const TabBar = styled.div`
  display: flex;
  padding: 0.5rem 1rem 0;
  gap: 0.25rem;
  flex-shrink: 0;
`;

export const Tab = styled.button<{ $active?: boolean }>`
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.375rem 0.875rem;
  border-radius: 0.5rem 0.5rem 0 0;
  cursor: pointer;
  transition: all 0.15s;
  border: 1px solid transparent;
  border-bottom: none;
  background: ${(p) => p.$active ? `rgba(${rgb.green}, 0.12)` : "transparent"};
  color: ${(p) => p.$active ? colors.green : "var(--t-textGhost)"};
  border-color: ${(p) => p.$active ? `rgba(${rgb.green}, 0.25)` : "transparent"};

  &:hover {
    color: ${(p) => p.$active ? colors.green : "var(--t-textMuted)"};
    background: rgba(${rgb.green}, 0.07);
  }
`;

// ── Body ──────────────────────────────────────────────────────────────────────

export const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
  scrollbar-width: thin;
`;

// ── Drop zone ─────────────────────────────────────────────────────────────────

export const DropZone = styled.label<{ $hasFile?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: 0.75rem;
  border: 1.5px dashed ${(p) => p.$hasFile ? `rgba(${rgb.green}, 0.5)` : `rgba(${rgb.green}, 0.25)`};
  background: ${(p) => p.$hasFile ? `rgba(${rgb.green}, 0.06)` : "rgba(255,255,255,0.02)"};
  padding: 1.5rem 1rem;
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;

  &:hover {
    border-color: rgba(${rgb.green}, 0.5);
    background: rgba(${rgb.green}, 0.06);
  }
`;

export const DropIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  line-height: 1;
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

export const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

export const Label = styled.label`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  white-space: nowrap;
`;

export const Select = styled.select`
  flex: 1;
  min-width: 100px;
  background: var(--t-inputBg, rgba(255,255,255,0.05));
  border: 1px solid rgba(${rgb.green}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;
  cursor: pointer;

  &:focus { outline: none; border-color: rgba(${rgb.green}, 0.5); }
`;

export const NumberInput = styled.input`
  width: 80px;
  background: var(--t-inputBg, rgba(255,255,255,0.05));
  border: 1px solid rgba(${rgb.green}, 0.25);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: var(--t-text);
  font-size: 0.75rem;

  &:focus { outline: none; border-color: rgba(${rgb.green}, 0.5); }
`;

export const SliderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const Slider = styled.input`
  flex: 1;
  accent-color: ${colors.green};
`;

export const SliderVal = styled.span`
  font-size: 0.6875rem;
  color: ${colors.green};
  width: 2rem;
  text-align: right;
`;

export const RangeBtn = styled.button`
  flex: 1;
  min-width: 100px;
  background: rgba(${rgb.green}, 0.12);
  border: 1px solid rgba(${rgb.green}, 0.35);
  border-radius: 0.5rem;
  padding: 0.375rem 0.625rem;
  color: ${colors.green};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.green}, 0.22);
    border-color: rgba(${rgb.green}, 0.55);
    box-shadow: 0 0 10px rgba(${rgb.green}, 0.35);
  }

  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const RangeClearBtn = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.375rem;
  background: rgba(${rgb.red}, 0.12);
  border: 1px solid rgba(${rgb.red}, 0.4);
  color: ${colors.red};
  font-size: 0.875rem;
  line-height: 1;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: rgba(${rgb.red}, 0.22);
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

// ── GIF range modal ───────────────────────────────────────────────────────────

export const RangeOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

export const RangeModal = styled.div`
  background: #0d0f1a;
  border: 1px solid rgba(${rgb.green}, 0.35);
  border-radius: 1rem;
  box-shadow: 0 0 40px rgba(${rgb.green}, 0.2), 0 20px 60px rgba(0,0,0,0.7);
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ${fadeIn} 0.18s ease;

  [data-theme="light"] & { background: #f4f4f8; }
`;

export const RangeHeader = styled.div`
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid rgba(${rgb.green}, 0.18);
  gap: 0.75rem;
`;

export const RangeTitle = styled.h2`
  flex: 1;
  font-size: 0.875rem;
  font-weight: 700;
  color: ${colors.green};
  margin: 0;
  text-shadow: 0 0 8px rgba(${rgb.green}, 0.6);
`;

export const RangeBody = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
`;

export const RangeVideo = styled.video`
  width: 100%;
  border-radius: 0.5rem;
  background: #000;
  aspect-ratio: 16/9;
  object-fit: contain;
`;

export const RangeScrubRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const RangeScrubLabel = styled.span`
  flex: 1;
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  b { color: ${colors.green}; }
`;

export const RangeToggle = styled.button`
  padding: 0.25rem 0.625rem;
  background: rgba(${rgb.green}, 0.14);
  border: 1px solid rgba(${rgb.green}, 0.4);
  color: ${colors.green};
  border-radius: 0.5rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: pointer;

  &:hover { background: rgba(${rgb.green}, 0.24); }
`;

export const RangeSliderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.625rem;
`;

export const RangeSliderLabel = styled.span`
  width: 6rem;
  font-size: 0.6875rem;
  color: ${colors.green};
  font-weight: 600;
`;

export const RangeWarn = styled.p`
  margin: 0;
  font-size: 0.625rem;
  color: ${colors.red};
`;

export const RangeApplyBtn = styled.button<{ $disabled?: boolean }>`
  padding: 0.625rem;
  background: ${(p) => (p.$disabled ? "rgba(255,255,255,0.05)" : `rgba(${rgb.green}, 0.2)`)};
  border: 1px solid ${(p) => (p.$disabled ? "rgba(255,255,255,0.1)" : `rgba(${rgb.green}, 0.5)`)};
  color: ${(p) => (p.$disabled ? "var(--t-textGhost)" : colors.green)};
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};

  &:hover:not(:disabled) {
    background: rgba(${rgb.green}, 0.32);
    box-shadow: 0 0 12px rgba(${rgb.green}, 0.4);
  }
`;

// ── Preview area ──────────────────────────────────────────────────────────────

export const PreviewRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
`;

export const PreviewBox = styled.div`
  border-radius: 0.75rem;
  border: 1px solid rgba(${rgb.green}, 0.15);
  background: rgba(0,0,0,0.3);
  overflow: hidden;
  aspect-ratio: 16/9;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

export const PreviewLabel = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
  position: absolute;
  top: 0.375rem;
  left: 0.5rem;
  z-index: 1;
  background: rgba(0,0,0,0.5);
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
`;

export const PreviewImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

export const PreviewPlaceholder = styled.span`
  font-size: 0.625rem;
  color: var(--t-textGhost);
`;

// ── Progress + errors ─────────────────────────────────────────────────────────

export const ProgressRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const ProgressBar = styled.div<{ $pct: number }>`
  flex: 1;
  height: 10px;
  border-radius: 5px;
  background: rgba(${rgb.green}, 0.15);
  overflow: hidden;
  position: relative;

  &::after {
    content: "";
    display: block;
    height: 100%;
    width: ${(p) => p.$pct}%;
    background: ${colors.green};
    box-shadow: 0 0 8px rgba(${rgb.green}, 0.6);
    transition: width 0.3s ease;
    border-radius: 5px;
  }
`;

export const ProgressPct = styled.span`
  font-size: 0.6875rem;
  font-weight: 700;
  color: ${colors.green};
  font-variant-numeric: tabular-nums;
  min-width: 2.25rem;
  text-align: right;
`;

export const PreviewClear = styled.span`
  position: absolute;
  top: 0.375rem;
  right: 0.375rem;
  z-index: 2;
`;

export const ErrorBox = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
  background: rgba(${rgb.red}, 0.08);
  border: 1px solid rgba(${rgb.red}, 0.2);
  border-radius: 0.5rem;
  padding: 0.5rem 0.75rem;
`;

// ── Action buttons ────────────────────────────────────────────────────────────

export const ActionBtn = styled.button<{ $disabled?: boolean }>`
  width: 100%;
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: ${(p) => p.$disabled ? "not-allowed" : "pointer"};
  opacity: ${(p) => p.$disabled ? 0.4 : 1};
  background: rgba(${rgb.green}, 0.12);
  border: 1px solid rgba(${rgb.green}, 0.35);
  color: ${colors.green};
  transition: all 0.15s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.green}, 0.2);
    box-shadow: 0 0 14px rgba(${rgb.green}, 0.35);
  }
`;

export const AttachBtn = styled.button`
  width: 100%;
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  background: rgba(${rgb.green}, 0.2);
  border: 1px solid rgba(${rgb.green}, 0.5);
  color: ${colors.green};
  text-shadow: 0 0 8px rgba(${rgb.green}, 0.6);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.28);
    box-shadow: 0 0 18px rgba(${rgb.green}, 0.45);
  }
`;

// ── QMBM (Question-Mark-Bubble Modal) ─────────────────────────────────────────

export const QmbmBtn = styled.button`
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  border: 1px solid rgba(${rgb.green}, 0.55);
  background: rgba(${rgb.green}, 0.12);
  color: ${colors.green};
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  &:hover { background: rgba(${rgb.green}, 0.22); box-shadow: 0 0 10px rgba(${rgb.green}, 0.5); }
`;

export const QmbmPanel = styled.div`
  position: absolute;
  inset: 0;
  background: #0d0f1a;
  z-index: 2;
  padding: 0.875rem 1rem 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  animation: ${fadeIn} 0.15s ease;
  [data-theme="light"] & { background: #f4f4f8; }
`;

export const QmbmHead = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(${rgb.green}, 0.15);
`;

export const QmbmTitle = styled.h3`
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${colors.green};
  text-shadow: 0 0 6px rgba(${rgb.green}, 0.6);
  margin: 0;
  flex: 1;
`;

export const QmbmFeatureCard = styled.div`
  border: 1px solid rgba(${rgb.green}, 0.15);
  border-radius: 0.625rem;
  padding: 0.625rem 0.75rem;
  background: rgba(${rgb.green}, 0.03);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const QmbmFeatureTitle = styled.h4`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${colors.green};
  margin: 0;
`;

export const QmbmFeatureDesc = styled.p`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  margin: 0;
  line-height: 1.45;
`;

export const QmbmGifRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
`;

export const QmbmGifBox = styled.div`
  aspect-ratio: 16/9;
  border: 1px solid rgba(${rgb.green}, 0.15);
  border-radius: 0.5rem;
  overflow: hidden;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

export const QmbmGifLabel = styled.span`
  position: absolute;
  top: 0.25rem;
  left: 0.375rem;
  z-index: 1;
  font-size: 0.5rem;
  color: var(--t-textGhost);
  background: rgba(0,0,0,0.55);
  padding: 0.125rem 0.3125rem;
  border-radius: 0.25rem;
`;

export const QmbmGifImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const QmbmGifMissing = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textGhost);
`;

// ── Minimized float ───────────────────────────────────────────────────────────

export const MinimizedFloat = styled.button`
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 10500;
  background: rgba(${rgb.green}, 0.15);
  border: 1px solid rgba(${rgb.green}, 0.4);
  border-radius: 2rem;
  padding: 0.5rem 1rem;
  color: ${colors.green};
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(${rgb.green}, 0.3);
  transition: all 0.15s;

  &:hover {
    background: rgba(${rgb.green}, 0.25);
    box-shadow: 0 0 28px rgba(${rgb.green}, 0.5);
  }
`;
