// GroupAdminModal's styles — moved out of GroupAdminModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";

export const Overlay = styled.div`
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(2px);
  z-index: 400;
  display: flex; align-items: center; justify-content: center;
`;

export const Modal = styled.div`
  width: min(520px, 94vw);
  max-height: 84vh;
  display: flex; flex-direction: column;
  background: var(--t-surface);
  border: 1px solid var(--t-borderStrong);
  border-radius: 14px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.55);
  overflow: hidden;

  @media (max-width: 768px) {
    width: 100vw;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }
`;

export const Header = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--t-border);
`;

export const Title = styled.h3`
  margin: 0; font-size: 0.8125rem; color: var(--t-text);
`;

export const CloseBtn = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 6px;
  background: transparent; border: none;
  color: var(--t-textMuted); cursor: pointer;
  &:hover { background: rgba(255,255,255,0.06); color: var(--t-text); }
`;

export const Body = styled.div`
  padding: 0.85rem 1rem;
  overflow-y: auto;
  display: flex; flex-direction: column; gap: 0.9rem;
`;

export const Section = styled.div`
  display: flex; flex-direction: column; gap: 0.4rem;
`;

export const Label = styled.label`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export const Input = styled.input`
  width: 100%;
  padding: 0.5rem 0.65rem;
  font-size: 0.8125rem;
  border-radius: 8px;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  color: var(--t-text);
  outline: none;
  &:focus { border-color: rgba(${rgb.green}, 0.55); }
`;

export const InlineRow = styled.div`
  display: flex; gap: 0.4rem; align-items: center;
`;

export const GhostBtn = styled.button`
  padding: 0.4rem 0.7rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-text);
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.04); }
  &:disabled { opacity: 0.4; cursor: default; }
`;

export const PrimaryBtn = styled.button`
  padding: 0.4rem 0.75rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: rgba(${rgb.green}, 0.16);
  border: 1px solid rgba(${rgb.green}, 0.5);
  color: ${colors.green};
  cursor: pointer;
  &:hover { box-shadow: 0 0 8px rgba(${rgb.green}, 0.35); }
  &:disabled { opacity: 0.4; cursor: default; box-shadow: none; }
`;

export const DangerBtn = styled.button`
  padding: 0.4rem 0.75rem;
  font-size: 0.6875rem;
  border-radius: 8px;
  background: rgba(${rgb.red}, 0.12);
  border: 1px solid rgba(${rgb.red}, 0.45);
  color: ${colors.red};
  cursor: pointer;
  &:hover { box-shadow: 0 0 8px rgba(${rgb.red}, 0.35); }
  &:disabled { opacity: 0.4; cursor: default; box-shadow: none; }
`;

export const VisRow = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.4rem;
`;

export const VisCard = styled.button<{ $active: boolean }>`
  display: flex; flex-direction: column; gap: 2px;
  padding: 0.5rem 0.6rem;
  border-radius: 8px;
  background: ${(p) => p.$active ? `rgba(${rgb.green}, 0.12)` : "var(--t-inputBg)"};
  border: 1px solid ${(p) => p.$active ? colors.green : "var(--t-border)"};
  color: var(--t-text);
  cursor: pointer;
  text-align: left;
`;

export const VisName = styled.span`
  font-size: 0.75rem; font-weight: 600;
`;

export const VisNote = styled.span`
  font-size: 0.6875rem; color: var(--t-textMuted);
`;

export const MemberList = styled.div`
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid var(--t-border);
  border-radius: 8px;
  padding: 0.3rem;
  display: flex; flex-direction: column; gap: 2px;
`;

export const MemberRow = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.3rem 0.45rem;
  border-radius: 6px;
  color: var(--t-text);
  &:hover { background: rgba(255,255,255,0.04); }
`;

export const RowName = styled.span`
  font-size: 0.75rem;
`;

export const RowBadge = styled.span<{ $kind: "admin" | "creator" }>`
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border-radius: 999px;
  background: ${(p) => p.$kind === "creator" ? `rgba(${rgb.green}, 0.14)` : "rgba(255,255,255,0.06)"};
  color: ${(p) => p.$kind === "creator" ? colors.green : "var(--t-textMuted)"};
`;

export const RowSpacer = styled.div`
  flex: 1;
`;

export const AddRow = styled.div`
  display: flex; gap: 0.3rem; align-items: center;
  margin-top: 0.35rem;
`;

export const Select = styled.select`
  flex: 1;
  padding: 0.35rem 0.5rem;
  font-size: 0.75rem;
  border-radius: 6px;
  background: var(--t-inputBg);
  border: 1px solid var(--t-border);
  color: var(--t-text);
`;

export const Footer = styled.div`
  display: flex; justify-content: space-between; gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--t-border);
`;

export const ErrorMsg = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
`;

export const Hint = styled.div`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
`;

// ── ADDM (Accordion Dropdown) ──────────────────────────────────────────────
export const AddmHeader = styled.button<{ $open: boolean }>`
  display: flex; align-items: center; gap: 0.5rem;
  width: 100%;
  padding: 0.5rem 0.625rem;
  background: ${p => p.$open ? `rgba(${rgb.green}, 0.05)` : "transparent"};
  border: 1px solid ${p => p.$open ? `rgba(${rgb.green}, 0.22)` : "var(--t-border)"};
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  color: ${p => p.$open ? colors.green : "var(--t-textFaint)"};
  font-size: 0.5625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
  &:hover {
    background: rgba(${rgb.green}, 0.08);
    border-color: rgba(${rgb.green}, 0.35);
    color: ${colors.green};
  }
`;

export const AddmLabel = styled.span` flex: 1; `;
export const AddmCount = styled.span`
  font-size: 0.5625rem;
  color: rgba(${rgb.green}, 0.55);
  font-weight: 600;
`;
export const AddmBody = styled.div<{ $open: boolean }>`
  display: ${p => p.$open ? "block" : "none"};
  padding: 0.75rem 0.25rem 0.25rem;
`;

export const BannedList = styled.div`
  display: flex; flex-direction: column; gap: 2px;
  max-height: 180px;
  overflow-y: auto;
  padding: 0.3rem;
  border: 1px solid var(--t-border);
  border-radius: 8px;
`;

export const BannedRow = styled.div`
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.3rem 0.45rem;
  border-radius: 6px;
  font-size: 0.75rem;
  color: var(--t-text);
  &:hover { background: rgba(255,255,255,0.04); }
`;
