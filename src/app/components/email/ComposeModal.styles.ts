// ComposeModal's styles — moved out of ComposeModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { ModalBackdrop, CloseBtn } from "../../styled";

/* ------------------------------------------------------------------ */
/*  Styled                                                             */
/* ------------------------------------------------------------------ */

export const Backdrop = styled(ModalBackdrop)`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  @media (min-width: 640px) {
    align-items: center;
  }
`;

export const Container = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(10, 13, 18, 0.99);
  border: 1px solid rgba(${rgb.cyan}, 0.18);
  box-shadow: 0 20px 80px rgba(0, 0, 0, 0.8);
  max-width: min(100vw, 42rem);
  margin-left: auto;
  margin-right: auto;
  height: calc(100dvh - 50px);
  max-height: 80vh;
  border-radius: 1rem;
  margin-bottom: 0;

  [data-theme="light"] & {
    background: rgba(255, 255, 255, 0.99);
    border-color: var(--t-border);
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  }
`;

export const Chrome = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const ChromeTitle = styled.span`
  font-size: 12px;
  font-weight: 700;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.6));
`;

export const ChromeActions = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const GhostBtn = styled.button`
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.15s;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--t-textGhost, rgba(255, 255, 255, 0.45));
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: var(--t-border);
    color: var(--t-textMuted);
  }
`;

export const SaveDraftDesktop = styled(GhostBtn)`
  display: none;
  @media (min-width: 640px) {
    display: flex;
  }
`;

export const ScheduleBtn = styled(GhostBtn)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.15)` : "rgba(255, 255, 255, 0.06)")};
  border-color: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.4)` : "rgba(255, 255, 255, 0.12)")};
  color: ${(p) => (p.$active ? colors.gold : "rgba(255, 255, 255, 0.45)")};

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.12)` : "var(--t-surface)")};
    border-color: ${(p) => (p.$active ? `rgba(${rgb.gold}, 0.35)` : "var(--t-border)")};
    color: ${(p) => (p.$active ? colors.gold : "var(--t-textMuted)")};
  }
`;

export const ScheduleLabel = styled.span`
  display: none;
  @media (min-width: 640px) {
    display: inline;
  }
`;

export const SendBtn = styled.button`
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  transition: all 0.15s;
  background: rgba(${rgb.cyan}, 0.18);
  border: 1px solid rgba(${rgb.cyan}, 0.35);
  color: ${colors.cyan};
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  [data-theme="light"] & {
    background: rgba(${rgb.cyan}, 0.12);
    border-color: rgba(${rgb.cyan}, 0.3);
  }
`;

export const CloseButton = styled(CloseBtn)`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  [data-theme="light"] & {
    color: var(--t-textFaint);
    &:hover {
      background: rgba(0, 0, 0, 0.06);
    }
  }
`;

export const FieldsWrap = styled.div`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
`;

export const FieldRowWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  overflow: visible;

  [data-theme="light"] & {
    border-bottom-color: var(--t-border);
  }
`;

export const FieldLabel = styled.span`
  font-weight: 600;
  font-size: 11px;
  flex-shrink: 0;
  min-width: 40px;
  color: rgba(255, 255, 255, 0.25);

  [data-theme="light"] & {
    color: var(--t-textFaint);
  }
`;

export const FromRow = styled(FieldRowWrap)`
  font-size: 11px;
`;

export const FromSelect = styled.select`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 11px;
  cursor: pointer;
  color: var(--t-textMuted, rgba(255, 255, 255, 0.6));
  border: none;
`;

export const FromOption = styled.option`
  background: #0a0d12;
  color: rgba(255, 255, 255, 0.8);

  [data-theme="light"] & {
    background: #fff;
    color: var(--t-text);
  }
`;

export const FromStatic = styled.span`
  color: rgba(255, 255, 255, 0.5);

  [data-theme="light"] & {
    color: var(--t-textMuted);
  }
`;

export const CcToggle = styled.button`
  font-size: 9px;
  color: rgba(255, 255, 255, 0.2);
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    color: rgba(255, 255, 255, 0.6);
  }

  [data-theme="light"] & {
    color: var(--t-textGhost);
    &:hover {
      color: var(--t-textMuted);
    }
  }
`;

export const SubjectInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
  border: none;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const BodyArea = styled.textarea`
  flex: 1;
  padding: 12px 16px;
  background: transparent;
  outline: none;
  resize: none;
  font-size: 12px;
  line-height: 1.625;
  overflow-y: auto;
  color: rgba(255, 255, 255, 0.75);
  min-height: 120px;
  border: none;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const SchedulerBar = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-top: 1px solid rgba(${rgb.gold}, 0.15);
  background: rgba(${rgb.gold}, 0.04);

  [data-theme="light"] & {
    border-top-color: rgba(${rgb.gold}, 0.2);
    background: rgba(${rgb.gold}, 0.06);
  }
`;

export const SchedulerLabel = styled.span`
  font-size: 11px;
  flex-shrink: 0;
  color: rgba(${rgb.gold}, 0.7);
`;

export const SchedulerInput = styled.input`
  flex: 1;
  background: transparent;
  outline: none;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  border: none;
  color-scheme: dark;

  [data-theme="light"] & {
    color: var(--t-text);
    color-scheme: light;
  }
`;

export const SchedulerConfirm = styled.button`
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  transition: all 0.15s;
  flex-shrink: 0;
  background: rgba(${rgb.gold}, 0.18);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  color: ${colors.gold};
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const MobileDraftBar = styled.div`
  flex-shrink: 0;
  display: flex;
  padding: 8px 16px;
  gap: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.04);

  @media (min-width: 640px) {
    display: none;
  }

  [data-theme="light"] & {
    border-top-color: var(--t-border);
  }
`;

export const MobileDraftBtn = styled(GhostBtn)`
  flex: 1;
  padding: 8px;
`;

export const ErrorBar = styled.div`
  padding: 8px 16px;
  font-size: 11px;
  flex-shrink: 0;
  background: rgba(${rgb.red}, 0.08);
  color: rgba(255, 100, 100, 0.8);
  border-top: 1px solid rgba(${rgb.red}, 0.15);

  [data-theme="light"] & {
    background: rgba(${rgb.red}, 0.06);
    color: ${colors.red};
    border-top-color: rgba(${rgb.red}, 0.2);
  }
`;

/* --- AddressInput styled --- */

export const AddressWrap = styled.div`
  flex: 1;
  position: relative;
`;

export const AddressField = styled.input`
  width: 100%;
  background: transparent;
  outline: none;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  border: none;

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const SuggestionsDropdown = styled.div`
  position: absolute;
  left: 0;
  top: 100%;
  z-index: 50;
  border-radius: 12px;
  overflow: hidden;
  min-width: 260px;
  margin-top: 4px;
  background: rgba(10, 13, 20, 0.98);
  border: 1px solid rgba(${rgb.cyan}, 0.18);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7);

  [data-theme="light"] & {
    background: #fff;
    border-color: var(--t-border);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  }
`;

export const SuggestionItem = styled.button<{ $active: boolean; $last: boolean }>`
  width: 100%;
  text-align: left;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transition: background 0.1s;
  background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.10)` : "transparent")};
  border: none;
  border-bottom: ${(p) => (p.$last ? "none" : "1px solid rgba(255, 255, 255, 0.04)")};
  cursor: pointer;

  [data-theme="light"] & {
    background: ${(p) => (p.$active ? `rgba(${rgb.cyan}, 0.08)` : "transparent")};
    border-bottom-color: var(--t-border);
  }
`;

export const SuggestionName = styled.span`
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);

  [data-theme="light"] & {
    color: var(--t-text);
  }
`;

export const SuggestionEmail = styled.span`
  font-size: 10px;
  color: rgba(${rgb.cyan}, 0.7);
`;
