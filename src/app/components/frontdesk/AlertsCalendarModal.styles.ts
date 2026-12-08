// AlertsCalendarModal's styles — moved out of AlertsCalendarModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { WeekNumCell as WeekNumCellBase, WeekNumHead as WeekNumHeadBase, withWeekCol } from "@tgv/module-component-library/components/calendar/WeekNumber";
import { inkWhite } from "./NeonSelect";
import { colors, rgb } from "../../theme";
import { ModalBackdrop } from "../../styled";

// ── Styled ───────────────────────────────────────────────────────

// Top-align (not dead-center) so the modal sits in the upper viewport and
// leaves room below for portaled dropdowns to open without overflowing.
export const Backdrop = styled(ModalBackdrop)`
  z-index: 12000;
  align-items: flex-start;
  padding-top: 5vh;
  padding-bottom: 5vh;
`;

export const Shell = styled.div<{ $wide: string }>`
  position: relative;
  width: 100%;
  max-width: ${(p) => p.$wide};
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  border-radius: 1rem;
  overflow: hidden;
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.7), 0 0 40px rgba(${rgb.gold}, 0.14);

  @media (max-width: 768px) {
    max-width: 100vw;
    width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.85rem 1.25rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.18);
  flex-shrink: 0;
`;

export const Title = styled.h2`
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0;
  color: ${colors.gold};
  text-shadow: 0 0 12px rgba(${rgb.gold}, 0.5);
  [data-theme="light"] & { text-shadow: none; }
`;

export const Spacer = styled.div`flex: 1;`;

export const Segmented = styled.div`
  display: inline-flex;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  border-radius: 0.5rem;
  overflow: hidden;
`;

export const SegBtn = styled.button<{ $active: boolean }>`
  padding: 0.3rem 0.65rem;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  border: none;
  color: ${(p) => (p.$active ? "#0b0b0b" : colors.gold)};
  background: ${(p) => (p.$active ? colors.gold : "transparent")};
  & + & { border-left: 1px solid rgba(${rgb.gold}, 0.25); }
  &:hover:not(:disabled) { background: ${(p) => (p.$active ? colors.gold : `rgba(${rgb.gold}, 0.14)`)}; }
`;

export const HeaderBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.5);
  background: rgba(${rgb.gold}, 0.14);
  color: #f7b700;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.26); }
  svg { width: 12px; height: 12px; }
`;

export const BackBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.3rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: transparent;
  color: var(--t-textFaint);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  &:hover { color: var(--t-textBase); border-color: rgba(${rgb.gold}, 0.4); }
`;

export const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
  flex-wrap: wrap;
`;

export const NavBtn = styled.button`
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  background: rgba(${rgb.gold}, 0.1);
  color: ${colors.gold};
  font-size: 1rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.22); }
`;

export const DateBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.35rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  background: rgba(${rgb.gold}, 0.1);
  color: var(--t-textBase);
  font-family: var(--font-geist-mono), monospace;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  &:hover { background: rgba(${rgb.gold}, 0.2); }
  span { font-size: 0.5rem; color: ${colors.gold}; opacity: 0.8; }
`;

export const PickerWrap = styled.div`position: relative; display: inline-flex;`;
export const PickerOverlay = styled.div`position: fixed; inset: 0; z-index: 15;`;

export const MonthPanel = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3px;
  padding: 6px;
  width: 14rem;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  border-radius: 0.6rem;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
`;

export const YearPanel = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 14rem;
  overflow-y: auto;
  width: 7rem;
  padding: 4px;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  border-radius: 0.6rem;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
`;

export const PickItem = styled.button<{ $active: boolean }>`
  padding: 0.4rem 0.5rem;
  border: none;
  border-radius: 0.4rem;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  font-family: var(--font-geist-mono), monospace;
  background: ${(p) => (p.$active ? colors.gold : "transparent")};
  color: ${(p) => (p.$active ? "#0b0b0b" : "var(--t-textBase)")};
  &:hover { background: ${(p) => (p.$active ? colors.gold : `rgba(${rgb.gold}, 0.16)`)}; }
`;

export const AddBtn = styled(HeaderBtn)``;

export const Body = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1rem 1.25rem 1.25rem;
`;

export const MonthsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 1rem;
`;

export const MonthCard = styled.div`
  border: 1px solid var(--t-border);
  border-radius: 0.75rem;
  padding: 0.6rem;
  background: rgba(${rgb.gold}, 0.02);
`;

export const MonthLabel = styled.div`
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: ${colors.gold};
  text-align: center;
  margin-bottom: 0.45rem;
`;

export const WeekHead = styled.div<{ $wk: boolean }>`
  display: grid;
  grid-template-columns: ${(p) => withWeekCol(p.$wk)};
  gap: 2px;
  margin-bottom: 2px;
  span {
    text-align: center;
    font-size: 0.5625rem;
    font-weight: 700;
    color: var(--t-textFaint);
  }
`;

export const DayGrid = styled.div<{ $wk: boolean }>`
  display: grid;
  grid-template-columns: ${(p) => withWeekCol(p.$wk)};
  gap: 2px;
`;

export const DayCell = styled.button`
  position: relative;
  aspect-ratio: 1 / 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  &:hover > span { background: rgba(${rgb.gold}, 0.16); }
`;

export const DayNum = styled.span<{ $has: boolean; $today: boolean; $selected: boolean; $rcs: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  font-size: 0.6875rem;
  font-weight: ${(p) => (p.$has ? 800 : 500)};
  color: ${(p) => (p.$selected ? "#0b0b0b" : "var(--t-textBase)")};
  background: ${(p) =>
    p.$selected ? colors.gold : p.$has ? `rgba(${p.$rcs ? rgb.pink : rgb.gold}, 0.22)` : "transparent"};
  border: 1px solid ${(p) =>
    p.$selected ? colors.gold : p.$has ? `rgba(${p.$rcs ? rgb.pink : rgb.gold}, 0.75)` : p.$today ? `rgba(${rgb.gold}, 0.55)` : "transparent"};
  box-shadow: ${(p) => (p.$has && !p.$selected ? `0 0 8px rgba(${p.$rcs ? rgb.pink : rgb.gold}, 0.35)` : "none")};
  transition: background 0.12s;
`;

export const CountBadge = styled.span<{ $rcs: boolean }>`
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 0.85rem;
  height: 0.85rem;
  padding: 0 2px;
  border-radius: 0.5rem;
  font-size: 0.5rem;
  font-weight: 800;
  line-height: 0.85rem;
  text-align: center;
  color: #0b0b0b;
  background: ${(p) => (p.$rcs ? colors.pink : colors.gold)};
`;

export const ListPane = styled.div`
  margin-top: 1rem;
  border-top: 1px solid rgba(${rgb.gold}, 0.18);
  padding-top: 0.85rem;
`;

export const ListHead = styled.div`
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${colors.gold};
  margin-bottom: 0.5rem;
`;

export const ItemRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.15rem 0.6rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: rgba(255, 255, 255, 0.02);
  cursor: pointer;
  transition: border-color 0.12s, background 0.12s;
  & + & { margin-top: 0.4rem; }
  &:hover { border-color: rgba(${rgb.gold}, 0.5); background: rgba(${rgb.gold}, 0.06); }
`;

export const ItemTitle = styled.div`font-weight: 700; color: var(--t-textBase);`;
export const ItemMeta = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textGhost);
  font-family: var(--font-geist-mono), monospace;
  white-space: nowrap;
`;
export const SourcePill = styled.span<{ $src: string }>`
  display: inline-block;
  font-size: 0.5625rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 1px 5px;
  border-radius: 0.35rem;
  color: ${(p) => (p.$src === "manual" ? colors.gold : colors.pink)};
  border: 1px solid ${(p) => (p.$src === "manual" ? `rgba(${rgb.gold}, 0.4)` : `rgba(${rgb.pink}, 0.4)`)};
`;
export const StatusChip = styled.span<{ $rgbv: string; $c: string }>`
  display: inline-block;
  font-size: 0.5625rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 1px 6px;
  border-radius: 0.35rem;
  color: ${(p) => p.$c};
  background: rgba(${(p) => p.$rgbv}, 0.14);
  border: 1px solid rgba(${(p) => p.$rgbv}, 0.5);
`;
export const ItemDesc = styled.div`grid-column: 1 / -1; font-size: 0.75rem; color: var(--t-textGhost); white-space: pre-wrap;`;
export const Empty = styled.div`text-align: center; padding: 1rem 0; color: var(--t-textGhost); font-size: 0.8125rem;`;

// ── Detail view ──────────────────────────────────────────────────
export const DetailTitle = styled.h3`
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0 0 0.5rem;
  ${inkWhite}
  line-height: 1.2;
`;
export const DetailMetaRow = styled.div`display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.85rem;`;
export const WhenBig = styled.div`
  font-size: 0.95rem;
  font-weight: 700;
  color: ${colors.gold};
  font-family: var(--font-geist-mono), monospace;
`;
export const DetailDesc = styled.div`
  font-size: 0.9rem;
  line-height: 1.55;
  ${inkWhite}
  white-space: pre-wrap;
  padding: 0.8rem 0.9rem;
  border-radius: 0.6rem;
  border: 1px solid var(--t-border);
  background: rgba(255, 255, 255, 0.02);
  margin-bottom: 1.1rem;
  b, strong { font-weight: 800; }
  u { text-decoration: underline; }
`;
export const FieldBlock = styled.div`margin-bottom: 1.1rem;`;
export const FieldLabelSm = styled.div`
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${colors.gold};
  margin-bottom: 0.45rem;
`;
export const StatusPills = styled.div`display: flex; gap: 0.4rem; flex-wrap: wrap;`;
export const StatusPill = styled.button<{ $active: boolean; $rgbv: string; $c: string }>`
  padding: 0.35rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  color: ${(p) => (p.$active ? "#0b0b0b" : p.$c)};
  background: ${(p) => (p.$active ? p.$c : `rgba(${p.$rgbv}, 0.1)`)};
  border: 1px solid rgba(${(p) => p.$rgbv}, ${(p) => (p.$active ? 1 : 0.4)});
  &:hover:not(:disabled) { background: ${(p) => (p.$active ? p.$c : `rgba(${p.$rgbv}, 0.22)`)}; }
  &:disabled { opacity: 0.6; cursor: default; }
`;
export const DetailChannels = styled.div`font-size: 0.78rem; color: var(--t-textGhost);`;

// ── Create/edit form ─────────────────────────────────────────────
export const Form = styled.div`display: flex; flex-direction: column; gap: 0.75rem; max-width: 30rem; margin: 0 auto;`;
export const Field = styled.label`display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: ${colors.gold};`;
export const Input = styled.input`
  padding: 0.5rem 0.7rem; font-size: 0.875rem; ${inkWhite}
  background: var(--t-inputBg); border: 1px solid var(--t-border); border-radius: 0.5rem; outline: none;
  &:focus { border-color: rgba(${rgb.gold}, 0.55); }
`;
export const ChanRow = styled.div`display: flex; gap: 0.9rem; flex-wrap: wrap;`;
export const Chk = styled.label`display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; text-transform: none; letter-spacing: 0; font-weight: 400; ${inkWhite} cursor: pointer; input { accent-color: ${colors.gold}; }`;
export const TeamNote = styled.div`font-size: 0.7rem; color: var(--t-textGhost);`;
export const FormBtns = styled.div`display: flex; justify-content: flex-end; gap: 0.6rem; margin-top: 0.4rem;`;
export const Ghost = styled.button`padding: 0.5rem 0.9rem; border-radius: 0.5rem; border: 1px solid var(--t-border); background: transparent; color: var(--t-textFaint); font-size: 0.8125rem; font-weight: 600; cursor: pointer; &:hover { color: var(--t-textBase); }`;
export const Primary = styled.button`padding: 0.5rem 1rem; border-radius: 0.5rem; border: none; background: ${colors.gold}; color: #0b0b0b; font-size: 0.8125rem; font-weight: 800; cursor: pointer; &:disabled { opacity: 0.4; cursor: not-allowed; }`;
export const DangerBtn = styled.button`padding: 0.5rem 0.9rem; border-radius: 0.5rem; border: 1px solid rgba(${rgb.pink}, 0.5); background: rgba(${rgb.pink}, 0.12); color: ${colors.pink}; font-size: 0.8125rem; font-weight: 700; cursor: pointer; &:hover:not(:disabled) { background: rgba(${rgb.pink}, 0.22); } &:disabled { opacity: 0.4; cursor: not-allowed; }`;
export const FormHead = styled.div`font-size: 0.9rem; font-weight: 800; color: ${colors.gold}; margin-bottom: 0.2rem;`;
export const DelPrompt = styled.span`font-size: 0.72rem; color: ${colors.pink}; align-self: center; margin-right: auto;`;

// ── Mini date-picker (TGV-styled) ────────────────────────────────
export const PickTrigger = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.7rem;
  font-size: 0.875rem;
  ${inkWhite}
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  cursor: pointer;
  text-align: left;
  &:hover { border-color: rgba(${rgb.gold}, 0.55); }
  svg { width: 14px; height: 14px; color: ${colors.gold}; flex-shrink: 0; }
  span { flex: 1; }
`;
export const MiniPop = styled.div`
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 30;
  width: 17rem;
  padding: 0.7rem;
  border-radius: 0.8rem;
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65), 0 0 26px rgba(${rgb.gold}, 0.16);
`;
export const MiniHead = styled.div`display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;`;
export const MiniLabel = styled.div`font-size: 0.78rem; font-weight: 800; color: ${colors.gold}; font-family: var(--font-geist-mono), monospace;`;
export const MiniNav = styled.button`
  width: 1.6rem; height: 1.6rem; border-radius: 0.4rem;
  border: 1px solid rgba(${rgb.gold}, 0.35); background: rgba(${rgb.gold}, 0.1);
  color: ${colors.gold}; font-size: 0.85rem; font-weight: 800; cursor: pointer; line-height: 1;
  &:hover { background: rgba(${rgb.gold}, 0.22); }
`;
export const MiniDay = styled.button<{ $selected: boolean; $today: boolean }>`
  aspect-ratio: 1 / 1;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.72rem; font-weight: ${(p) => (p.$selected ? 800 : 500)};
  border-radius: 50%;
  cursor: pointer;
  color: ${(p) => (p.$selected ? "#0b0b0b" : "var(--t-textBase)")};
  background: ${(p) => (p.$selected ? colors.gold : "transparent")};
  border: 1px solid ${(p) => (p.$selected ? colors.gold : p.$today ? `rgba(${rgb.gold}, 0.55)` : "transparent")};
  &:hover { background: ${(p) => (p.$selected ? colors.gold : `rgba(${rgb.gold}, 0.18)`)}; }
`;
export const MiniTimeRow = styled.div`display: flex; align-items: center; gap: 0.5rem; margin-top: 0.6rem; padding-top: 0.6rem; border-top: 1px solid rgba(${rgb.gold}, 0.18);`;
export const MiniTimeLabel = styled.span`font-size: 0.62rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: var(--t-textFaint);`;
export const MiniTime = styled.input`
  flex: 1; padding: 0.4rem 0.5rem; font-size: 0.85rem; ${inkWhite}
  background: var(--t-inputBg); border: 1px solid var(--t-border); border-radius: 0.4rem; outline: none;
  &:focus { border-color: rgba(${rgb.gold}, 0.55); }
  &::-webkit-calendar-picker-indicator { filter: invert(0.8) sepia(1) saturate(5) hue-rotate(5deg); }
`;

/** Week-number column in Office's own faint ink (same as the weekday letters). */
export const WeekNumCell = styled(WeekNumCellBase)`color: var(--t-textFaint);`;
export const WeekNumHead = styled(WeekNumHeadBase)`color: var(--t-textFaint); font-size: 0.5625rem;`;

// ── Rich text (light tool set: bold / italic / underline / font size) ───────
export const RichToolbar = styled.div`display: flex; gap: 0.25rem; margin-bottom: 0.35rem;`;
export const RichBtn = styled.button`
  min-width: 1.9rem;
  height: 1.7rem;
  padding: 0 0.45rem;
  border-radius: 0.35rem;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  background: rgba(${rgb.gold}, 0.1);
  color: ${colors.gold};
  font-size: 0.8rem;
  cursor: pointer;
  line-height: 1;
  &:hover { background: rgba(${rgb.gold}, 0.22); }
`;
export const RichArea = styled.div`
  min-height: 4rem;
  max-height: 12rem;
  overflow-y: auto;
  padding: 0.5rem 0.7rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  ${inkWhite}
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  border-radius: 0.5rem;
  outline: none;
  text-transform: none;
  letter-spacing: 0;
  font-weight: 400;
  &:focus { border-color: rgba(${rgb.gold}, 0.55); }
  &:empty::before { content: attr(data-placeholder); color: var(--t-textGhost); }
`;
