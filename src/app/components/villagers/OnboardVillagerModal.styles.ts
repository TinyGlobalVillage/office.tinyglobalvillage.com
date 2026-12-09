// OnboardVillagerModal's styles — moved out of OnboardVillagerModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles (Villagers modal idiom — see ManagedOnboardingModal) ─────────── */
export const Sub = styled.div`font-size: 0.75rem; color: var(--t-textFaint); letter-spacing: 0.04em; margin-top: 0.125rem;`;
export const Stack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
export const MailboxPane = styled.div`display: flex; flex-direction: column; min-height: 24rem; margin: -0.5rem;`;
export const Label = styled.div`font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: ${colors.cyan}; margin-bottom: 0.35rem;`;
export const Dim = styled.span`color: var(--t-textFaint); font-size: 0.72rem; white-space: nowrap;`;
export const Note = styled.div`font-size: 0.72rem; line-height: 1.45; color: var(--t-textFaint);`;
export const FieldRow = styled.div`display: flex; gap: 0.5rem; flex-wrap: wrap;`;
export const Field = styled.div<{ $narrow?: boolean }>`display: flex; flex-direction: column; gap: 0.2rem; flex: ${(p) => (p.$narrow ? "0 0 11rem" : "1 1 12rem")};`;
export const FLabel = styled.div`font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--t-textFaint);`;
export const TextInput = styled.input`width: 100%; padding: 0.4rem 0.55rem; background: rgba(0,0,0,0.3); border: 1px solid var(--t-border); border-radius: 0.375rem; color: var(--t-text); font-size: 0.8rem; &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }`;
export const SubRow = styled.div`display: flex; align-items: center; gap: 0.4rem;`;
export const AddonItem = styled.span`display: inline-flex; align-items: center; gap: 0.35rem;`;
export const QmbmBubble = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  width: 1.125rem; height: 1.125rem; border-radius: 50%;
  border: 1px solid rgba(${rgb.cyan}, 0.4); background: transparent;
  color: ${colors.cyan}; font-size: 0.625rem; font-weight: 700; cursor: pointer;
  &:hover { background: rgba(${rgb.cyan}, 0.1); }
`;
export const QmbmCard = styled.div`
  margin-top: 0.5rem; padding: 0.625rem 0.75rem;
  border: 1px solid rgba(${rgb.cyan}, 0.25); border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.3); font-size: 0.75rem; line-height: 1.5;
  color: var(--t-text); white-space: pre-wrap;
`;
export const MigrateBox = styled.div`display: flex; flex-direction: column; gap: 0.45rem; margin-top: 0.6rem; padding: 0.7rem 0.85rem; border: 1px dashed rgba(${rgb.cyan}, 0.3); border-radius: 0.55rem;`;
export const ExistingNote = styled.div`font-size: 0.72rem; line-height: 1.45; color: #4ade80;`;
export const ReserveGateNote = styled.div`font-size: 0.72rem; line-height: 1.45; color: #f59e0b; padding: 0.5rem 0; `;
export const ReserveTile = styled.div`
  display: flex; flex-direction: column; gap: 0.5rem;
  margin-top: 0.6rem; padding: 0.75rem 0.85rem;
  border: 1px solid rgba(${rgb.cyan}, 0.22); border-radius: 0.625rem;
  background: rgba(${rgb.cyan}, 0.03);
`;
export const ReserveTileHead = styled.div`display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;`;
export const ReserveTileTitle = styled.div`font-size: 0.72rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: ${colors.cyan};`;
export const RemoveBtn = styled.button`
  padding: 0.2rem 0.6rem; font-size: 0.68rem; border-radius: 999px; cursor: pointer;
  background: transparent; border: 1px solid rgba(255,110,110,0.4); color: ${colors.pink};
  &:hover { background: rgba(255,110,110,0.1); }
`;
export const AddSiteBtn = styled.button`
  margin-top: 0.6rem; padding: 0.5rem 1rem; font-size: 0.78rem; font-weight: 600;
  border-radius: 0.5rem; cursor: pointer; width: 100%;
  background: rgba(${rgb.cyan}, 0.08); border: 1px dashed rgba(${rgb.cyan}, 0.5); color: ${colors.cyan};
  &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.16); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;
export const IntervalPromoRow = styled.div`display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-bottom: 0.5rem;`;
export const PromoField = styled.div`display: flex; flex-direction: column; gap: 0.2rem; flex: 0 0 12rem;`;
export const TemplateGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0.6rem;
`;
export const TemplateCard = styled.button<{ $selected?: boolean }>`
  width: 100%; display: flex; flex-direction: column; gap: 0.3rem; padding: 0.35rem;
  background: ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.12)` : "rgba(0,0,0,0.25)")};
  border: 1px solid ${(p) => (p.$selected ? `rgba(${rgb.cyan}, 0.65)` : "var(--t-border)")};
  border-radius: 0.5rem; cursor: pointer; text-align: left;
  &:hover { border-color: rgba(${rgb.cyan}, 0.45); }
`;
export const Thumb = styled.img`width: 100%; aspect-ratio: 3 / 2; object-fit: cover; object-position: top; border-radius: 0.3rem; display: block;`;
export const NoThumb = styled.div`width: 100%; aspect-ratio: 3 / 2; border-radius: 0.3rem; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.04); color: var(--t-textFaint); font-size: 0.7rem; text-align: center; padding: 0.4rem;`;
export const TplLabel = styled.div`font-size: 0.7rem; font-weight: 600; color: var(--t-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`;
export const Pills = styled.div`display: flex; gap: 0.4rem; flex-wrap: wrap; margin-bottom: 0.5rem;`;
export const Pill = styled.button<{ $on?: boolean }>`
  padding: 0.28rem 0.7rem; font-size: 0.72rem; font-weight: 600; border-radius: 999px; cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.6)` : "var(--t-border)")};
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-text)")};
  &:hover { border-color: rgba(${rgb.cyan}, 0.45); }
`;
export const CheckRow = styled.div`
  display: flex; gap: 1.25rem; flex-wrap: wrap;
  label { display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; color: var(--t-text); cursor: pointer; }
  input { accent-color: ${colors.cyan}; }
`;
export const Actions = styled.div`display: flex; gap: 0.5rem; flex-wrap: wrap;`;
export const PrimaryBtn = styled.button`padding: 0.45rem 1rem; font-size: 0.8rem; border-radius: 0.4rem; cursor: pointer; background: rgba(${rgb.cyan}, 0.14); border: 1px solid rgba(${rgb.cyan}, 0.55); color: ${colors.cyan}; &:hover:not(:disabled) { background: rgba(${rgb.cyan}, 0.24); } &:disabled { opacity: 0.5; cursor: not-allowed; }`;
export const SecondaryBtn = styled.button`padding: 0.4rem 0.85rem; font-size: 0.78rem; border-radius: 0.4rem; cursor: pointer; background: transparent; border: 1px solid var(--t-border); color: var(--t-text); &:hover:not(:disabled) { border-color: rgba(${rgb.cyan}, 0.5); }`;
export const ErrText = styled.div`font-size: 0.75rem; color: ${colors.pink};`;
/* Folded business-spec section (retired new-client wizard, Gio 2026-08-31) */
export const SpecToggle = styled.button`
  margin-top: 0.55rem; padding: 0.4rem 0.6rem; width: 100%; text-align: left;
  font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em; cursor: pointer;
  background: transparent; border: 1px dashed var(--t-border); border-radius: 0.5rem;
  color: var(--t-textFaint);
  &:hover { border-color: rgba(${rgb.cyan}, 0.45); color: ${colors.cyan}; }
`;
export const SpecBox = styled.div`
  display: flex; flex-direction: column; gap: 0.45rem;
  margin-top: 0.55rem; padding: 0.7rem 0.85rem;
  border: 1px solid rgba(${rgb.cyan}, 0.18); border-radius: 0.55rem;
  background: rgba(0,0,0,0.15);
  ${SpecToggle} { margin-top: 0; border: none; padding: 0 0 0.2rem; }
`;
export const SpecModuleList = styled.div`display: flex; flex-direction: column; gap: 0.25rem;`;
export const SpecModuleRow = styled.label<{ $checked: boolean }>`
  display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 0.5rem;
  padding: 0.35rem 0.55rem; font-size: 0.75rem; cursor: pointer; color: var(--t-text);
  background: ${(p) => (p.$checked ? `rgba(${rgb.cyan}, 0.08)` : "rgba(0,0,0,0.2)")};
  border: 1px solid ${(p) => (p.$checked ? `rgba(${rgb.cyan}, 0.5)` : "var(--t-border)")};
  border-radius: 0.4rem;
  input { accent-color: ${colors.cyan}; }
`;
export const GoldPill = styled.span`
  display: inline-block; margin-left: 0.4rem; padding: 0 0.35rem; font-size: 0.62rem;
  background: rgba(${rgb.gold}, 0.18); border: 1px solid ${colors.gold}; border-radius: 0.25rem;
`;
export const ModPrice = styled.span`color: ${colors.cyan}; font-weight: 700; font-size: 0.72rem;`;
export const SpecWarn = styled.div`
  padding: 0.4rem 0.6rem; font-size: 0.72rem;
  background: rgba(255,110,110,0.12); border: 1px solid rgba(255,110,110,0.45); border-radius: 0.4rem;
`;
export const RangeInput = styled.input`width: 100%; accent-color: ${colors.cyan};`;
export const SpecTextarea = styled.textarea`
  width: 100%; padding: 0.4rem 0.55rem; background: rgba(0,0,0,0.3);
  border: 1px solid var(--t-border); border-radius: 0.375rem; color: var(--t-text);
  font: inherit; font-size: 0.78rem; resize: vertical;
  &:focus { outline: none; border-color: rgba(${rgb.cyan}, 0.6); }
`;
export const SpecErr = styled.span`color: ${colors.pink}; font-size: 0.68rem;`;
export const OkCard = styled.div`display: flex; flex-direction: column; gap: 0.55rem; padding: 0.85rem 1rem; border: 1px solid rgba(74,222,128,0.4); border-radius: 0.625rem; background: rgba(74,222,128,0.06);`;
export const OkTitle = styled.div`font-size: 0.9rem; font-weight: 700; color: #4ade80;`;
export const A = styled.a`color: ${colors.cyan}; text-decoration: none; &:hover { text-decoration: underline; }`;
