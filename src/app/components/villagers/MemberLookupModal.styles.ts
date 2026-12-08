// MemberLookupModal's styles — moved out of MemberLookupModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles ─────────────────────────────────────────────────────────────── */
export const Sub = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  letter-spacing: 0.04em;
  margin-top: 0.125rem;
`;
export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
export const Label = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.gold};
  margin-bottom: 0.35rem;
`;
export const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 0.65rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  color: var(--t-text);
  font-size: 0.85rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
`;
export const Results = styled.div`
  margin-top: 0.4rem;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  overflow: hidden;
  max-height: 14rem;
  overflow-y: auto;
`;
export const ResultRow = styled.button`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  text-align: left;
  padding: 0.5rem 0.65rem;
  background: transparent;
  border: 0;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.08);
  cursor: pointer;
  color: var(--t-text);
  font-size: 0.8rem;
  &:hover {
    background: rgba(${rgb.cyan}, 0.08);
  }
  &:last-child {
    border-bottom: 0;
  }
`;
export const Dim = styled.span`
  color: var(--t-textFaint);
  font-size: 0.72rem;
`;
export const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(${rgb.gold}, 0.18);
  border-radius: 0.625rem;
  background: rgba(${rgb.gold}, 0.04);
`;
export const CardRowEl = styled.div<{ $isDefault: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid ${(p) => (p.$isDefault ? "rgba(52,211,153,0.35)" : "var(--t-border)")};
  border-radius: 0.45rem;
  background: ${(p) => (p.$isDefault ? "rgba(16,185,129,0.08)" : "rgba(0,0,0,0.2)")};
`;
export const CardFace = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--t-text);
`;
export const CardExp = styled.span`
  font-size: 0.68rem;
  font-weight: 400;
  color: var(--t-textFaint);
`;
export const CardDefault = styled.span`
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
`;
export const CardRowActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;
export const AuthChip = styled.span<{ $on: boolean }>`
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  background: ${(p) => (p.$on ? "rgba(16,185,129,0.18)" : `rgba(${rgb.gold}, 0.16)`)};
  color: ${(p) => (p.$on ? "#34d399" : colors.gold)};
`;
export const ChargeRowBtn = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  padding: 0.25rem 0.6rem;
  border-radius: 0.4rem;
  border: 1px solid rgba(${rgb.gold}, 0.45);
  background: rgba(${rgb.gold}, 0.12);
  color: ${colors.gold};
  transition: background 0.15s ease;
  &:hover:not(:disabled) {
    background: rgba(${rgb.gold}, 0.22);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;
// ── Support Tickets archive ──────────────────────────────────────────────────
export const TicketRow = styled.button`
  appearance: none;
  cursor: pointer;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.55rem 0.7rem;
  border-radius: 0.45rem;
  background: rgba(${rgb.cyan}, 0.04);
  border: 1px solid rgba(${rgb.cyan}, 0.18);
  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.1);
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;
export const TicketTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
`;
export const TicketSubj = styled.span`
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--t-text);
`;
export const TStatus = styled.span<{ $complete: boolean }>`
  font-size: 0.6rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  color: ${(p) => (p.$complete ? "var(--t-textGhost)" : "#34d399")};
  background: ${(p) => (p.$complete ? "rgba(255,255,255,0.06)" : "rgba(16,185,129,0.14)")};
  border: 1px solid ${(p) => (p.$complete ? "var(--t-border)" : "rgba(16,185,129,0.4)")};
`;
export const TicketMeta = styled.span`
  font-size: 0.7rem;
  color: var(--t-textGhost);
`;
export const ArchBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;
export const ArchBack = styled.button`
  appearance: none;
  cursor: pointer;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${colors.cyan};
  background: transparent;
  border: none;
`;
export const ArchBarSub = styled.span`
  font-size: 0.7rem;
  color: var(--t-textGhost);
`;
export const ArchScroll = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-height: 40vh;
  overflow-y: auto;
  padding: 0.4rem 0.1rem;
`;
export const ArchMsg = styled.div<{ $staff: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: ${(p) => (p.$staff ? "flex-end" : "flex-start")};
  gap: 0.12rem;
`;
export const ArchWho = styled.span`
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--t-textGhost);
`;
export const ArchBubble = styled.div<{ $staff: boolean }>`
  max-width: 85%;
  padding: 0.4rem 0.6rem;
  border-radius: 0.65rem;
  font-size: 0.8rem;
  line-height: 1.4;
  white-space: pre-wrap;
  word-break: break-word;
  color: ${(p) => (p.$staff ? "#04161a" : "var(--t-text)")};
  background: ${(p) => (p.$staff ? `rgba(${rgb.cyan}, 0.9)` : "var(--t-inputBg)")};
  border: 1px solid ${(p) => (p.$staff ? "transparent" : "var(--t-border)")};
`;

export const MemberHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.85rem;
`;
export const Mono = styled.span`
  font-family: var(--font-geist-mono), monospace;
  color: ${colors.cyan};
  font-size: 0.72rem;
`;
export const MetaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
  gap: 0.5rem;
`;
export const Meta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;
export const MLabel = styled.div`
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const MVal = styled.div`
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--t-text);
`;
export const InvoicesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
`;
export const InvoicesBtn = styled.button`
  font-size: 12px;
  font-weight: 700;
  padding: 7px 12px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  color: #ffd79a;
  border: 1px solid rgba(255, 196, 90, 0.5);
  background: rgba(255, 196, 90, 0.15);
`;

export const SectionTitle = styled.div`
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: ${colors.gold};
`;
export const SiteList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
export const SiteRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--t-border);
  border-radius: 0.45rem;
  background: rgba(0, 0, 0, 0.2);
`;
export const SiteLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
`;
export const SiteName = styled.div`
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--t-text);
`;
export const SiteMeta = styled.div`
  font-size: 0.68rem;
  color: var(--t-textFaint);
`;
export const FoundingBtn = styled.button<{ $on: boolean }>`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 999px;
  cursor: pointer;
  background: ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.16)` : "transparent")};
  color: ${(p) => (p.$on ? colors.gold : "var(--t-textFaint)")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.gold}, 0.55)` : "var(--t-border)")};
  &:hover:not(:disabled) {
    border-color: rgba(${rgb.gold}, 0.55);
    color: ${colors.gold};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const FeaturesBtn = styled.button`
  flex: 0 0 auto;
  padding: 0.3rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 999px;
  cursor: pointer;
  background: transparent;
  color: var(--t-textFaint);
  border: 1px solid var(--t-border);
  &:hover {
    border-color: rgba(${rgb.gold}, 0.55);
    color: ${colors.gold};
  }
`;
export const SiteBtns = styled.div`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
`;
export const RevokeBtn = styled.button`
  flex: 0 0 auto;
  padding: 0.3rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 999px;
  cursor: pointer;
  background: transparent;
  color: rgba(${rgb.red}, 0.85);
  border: 1px solid rgba(${rgb.red}, 0.45);
  &:hover:not(:disabled) {
    background: rgba(${rgb.red}, 0.12);
    border-color: rgba(${rgb.red}, 0.7);
    color: ${colors.red};
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;
export const HelpNote = styled.div`
  font-size: 0.7rem;
  line-height: 1.4;
  color: var(--t-textFaint);
`;
export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 0.6rem;
`;
export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;
export const FLabel = styled.label`
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--t-textFaint);
`;
export const TextInput = styled.input`
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.8rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
`;
export const Select = styled.select`
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.8rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
`;
export const CheckRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
  color: var(--t-text);
`;
export const SaveRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;
export const SaveBtn = styled.button`
  padding: 0.45rem 1rem;
  font-size: 0.8rem;
  border-radius: 0.4rem;
  cursor: pointer;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  color: ${colors.cyan};
  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.24);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const Note = styled.div`
  font-size: 0.72rem;
  line-height: 1.45;
  color: var(--t-textFaint);
`;
export const ErrText = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;
export const OkText = styled.div`
  font-size: 0.75rem;
  color: #4ade80;
`;
