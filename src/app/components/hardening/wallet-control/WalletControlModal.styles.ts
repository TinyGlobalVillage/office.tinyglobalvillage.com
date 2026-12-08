// WalletControlModal's styles — moved out of WalletControlModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── styles (mirror InvitationsControlModal) ──────────────────────────────── */

export const PanelBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  font-size: 0.8rem;
  color: var(--t-text);
`;

export const GateBanner = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid rgba(${rgb.gold}, 0.2);
  border-radius: 0.5rem;
  background: rgba(0, 0, 0, 0.25);
`;

export const LivePill = styled.span<{ $live: boolean }>`
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  color: ${(p) => (p.$live ? "#4ade80" : colors.pink)};
  border: 1px solid ${(p) => (p.$live ? "#4ade80" : colors.pink)};
  background: ${(p) => (p.$live ? "#4ade8019" : `rgba(${rgb.pink}, 0.1)`)};
`;

export const KeyChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

export const KeyChip = styled.span<{ $on: boolean }>`
  font-size: 0.68rem;
  padding: 0.2rem 0.5rem;
  border-radius: 0.375rem;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.5)` : "var(--t-border)")};
  color: ${(p) => (p.$on ? colors.cyan : "var(--t-textFaint)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.08)` : "transparent")};
`;

export const Lock = styled.span`
  color: var(--t-textFaint);
  font-size: 0.62rem;
`;

export const FieldRow = styled.div<{ $muted?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.08);
  opacity: ${(p) => (p.$muted ? 0.5 : 1)};
`;

export const FieldMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
`;

export const FieldLabel = styled.span`
  font-size: 0.78rem;
  color: var(--t-text);
  font-weight: 600;
`;

export const FieldHelp = styled.span`
  font-size: 0.68rem;
  color: var(--t-textFaint);
  line-height: 1.35;
`;

export const NumInput = styled.input`
  flex: 0 0 7rem;
  width: 7rem;
  text-align: right;
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.78rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
`;

export const Select = styled.select`
  flex: 0 0 14rem;
  padding: 0.4rem 0.55rem;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--t-border);
  border-radius: 0.375rem;
  color: var(--t-text);
  font-size: 0.78rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.cyan}, 0.6);
  }
`;

export const SaveRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  padding-top: 0.4rem;
`;

export const SaveBtn = styled.button`
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.55);
  color: ${colors.cyan};
  padding: 0.45rem 0.95rem;
  border-radius: 0.4rem;
  font-size: 0.8rem;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.24);
  }
  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const ResetBtn = styled.button`
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-textFaint);
  padding: 0.45rem 0.75rem;
  border-radius: 0.4rem;
  font-size: 0.78rem;
  cursor: pointer;
  &:hover:not(:disabled) {
    border-color: ${colors.pink};
    color: ${colors.pink};
  }
`;

export const ErrLine = styled.div`
  font-size: 0.75rem;
  color: ${colors.pink};
`;

export const Dim = styled.span`
  color: var(--t-textFaint);
`;

export const LSTrack = styled.button<{ $on: boolean }>`
  position: relative;
  flex: 0 0 auto;
  width: 38px;
  height: 20px;
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.7)` : "var(--t-border)")};
  background: ${(p) => (p.$on ? `rgba(${rgb.cyan}, 0.25)` : "rgba(0,0,0,0.4)")};
  cursor: pointer;
  padding: 0;
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const LSKnob = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 1px;
  left: ${(p) => (p.$on ? "19px" : "1px")};
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${(p) => (p.$on ? colors.cyan : "var(--t-textFaint)")};
  transition: left 0.15s;
`;
