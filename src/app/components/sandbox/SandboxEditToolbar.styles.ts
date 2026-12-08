// SandboxEditToolbar's styles — moved out of SandboxEditToolbar.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { PanelIconBtn, PanelActionBtn } from "../../styled";

// Inline-flex row so an SVG icon + its (collapsible) text label align inside a button.
export const IconRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  line-height: 0;
`;

// Toolbar button label — collapses to its leading icon when the center column is tight
// (the SVG icon stays; the styled Tooltip explains it on hover).
export const TLabel = styled.span`
  line-height: 1;
  @container sandboxcenter (max-width: 620px) {
    display: none;
  }
`;

export const GOLD = colors.gold;
export const GOLD_RGB = rgb.gold;
export const CYAN = colors.cyan;
export const CYAN_RGB = rgb.cyan;
export const PINK = colors.pink;

// ── Styled ───────────────────────────────────────────────────────

export const Bar = styled.div`
  /* On narrow, the edit toolbar sits at the top of the stacked column (above Summary). */
  @container sandboxbody (max-width: 1100px) {
    order: 1;
    width: 100%;
  }
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(${GOLD_RGB}, 0.22);
  background: rgba(${GOLD_RGB}, 0.04);

  [data-theme="light"] & {
    background: rgba(${GOLD_RGB}, 0.03);
    border-bottom-color: rgba(${GOLD_RGB}, 0.12);
  }
`;

export const ModeLabel = styled.span`
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: ${GOLD};
`;

export const InfoTag = styled.span`
  font-size: 0.625rem;
  font-family: var(--font-geist-mono), monospace;
  color: var(--t-textMuted);
`;

export const AutoSaveLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--t-textMuted);
  cursor: pointer;

  input {
    accent-color: ${PINK};
  }
`;

export const UndoBtn = styled(PanelIconBtn)`
  width: 1.75rem;
  height: 1.75rem;
  font-size: 0.875rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);

  &:disabled {
    opacity: 0.25;
    cursor: not-allowed;
  }
`;

export const DDMWrap = styled.div`
  position: relative;
`;

export const DDMMenu = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 80;
  min-width: 200px;
  background: rgba(8, 10, 16, 0.98);
  border: 1px solid rgba(${GOLD_RGB}, 0.35);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7),
    0 0 24px rgba(${GOLD_RGB}, 0.15);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
  }
`;

export const DDMItem = styled.button`
  width: 100%;
  text-align: left;
  padding: 0.625rem 1rem;
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: none;
  border: none;
  cursor: pointer;
  transition: background 0.15s;
  color: var(--t-text);

  &:hover {
    background: var(--t-inputBg);
  }
`;

export const DDMItemPrimary = styled(DDMItem)`
  color: ${GOLD};
  border-bottom: 1px solid var(--t-border);
`;

export const DDMItemSecondary = styled(DDMItem)`
  color: var(--t-textMuted);
`;

export const PickerPanel = styled.div`
  position: absolute;
  right: 1rem;
  top: 100%;
  margin-top: 0.5rem;
  border-radius: 0.75rem;
  overflow: hidden;
  z-index: 81;
  min-width: 280px;
  background: rgba(8, 10, 16, 0.98);
  border: 1px solid rgba(${GOLD_RGB}, 0.35);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7),
    0 0 24px rgba(${GOLD_RGB}, 0.15);

  [data-theme="light"] & {
    background: var(--t-surface);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
  }
`;

export const PickerSearchBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--t-border);
`;

export const PickerInput = styled.input`
  flex: 1;
  background: var(--t-inputBg);
  border-radius: 0.375rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.75rem;
  color: var(--t-text);
  outline: none;
  border: none;

  &::placeholder { color: var(--t-textGhost); }
`;

export const PickerSortBtn = styled.button`
  padding: 0.375rem 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  background: rgba(${CYAN_RGB}, 0.08);
  border: 1px solid rgba(${CYAN_RGB}, 0.3);
  color: ${CYAN};
  cursor: pointer;
`;

export const PickerList = styled.div`
  max-height: 256px;
  overflow-y: auto;
`;

export const PickerItem = styled.button`
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-textMuted);
  background: none;
  border: none;
  cursor: pointer;

  &:hover { background: var(--t-inputBg); }
`;

export const PickerEmpty = styled.div`
  padding: 1rem 0.75rem;
  font-size: 0.75rem;
  color: var(--t-textGhost);
  text-align: center;
`;

export const DeployBtn = styled(PanelActionBtn)`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

export const DropdownArrow = styled.span`
  font-size: 8px;
`;

export const StatusMsg = styled.span`
  font-size: 0.625rem;
  font-family: var(--font-geist-mono), monospace;
  margin-left: 0.5rem;
  color: var(--t-textMuted);
`;
