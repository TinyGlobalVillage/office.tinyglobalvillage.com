// CreateGroupModal's styles — moved out of CreateGroupModal.tsx verbatim, in their original order (t359, split-rules R3).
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
  width: min(480px, 94vw);
  max-height: 82vh;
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
  display: flex; flex-direction: column; gap: 0.75rem;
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

export const VisRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.4rem;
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
  transition: all 0.15s;
  &:hover { border-color: ${(p) => p.$active ? colors.green : "var(--t-borderStrong)"}; }
`;

export const VisName = styled.span`
  font-size: 0.75rem; font-weight: 600;
`;

export const VisNote = styled.span`
  font-size: 0.6875rem; color: var(--t-textMuted);
`;

export const SearchInput = styled(Input)`
  margin-bottom: 0.35rem;
`;

export const MemberList = styled.div`
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid var(--t-border);
  border-radius: 8px;
  padding: 0.3rem;
  display: flex; flex-direction: column; gap: 2px;
`;

export const MemberRow = styled.button<{ $selected: boolean }>`
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
  background: ${(p) => p.$selected ? `rgba(${rgb.green}, 0.15)` : "transparent"};
  border: 1px solid ${(p) => p.$selected ? `rgba(${rgb.green}, 0.45)` : "transparent"};
  color: var(--t-text);
  cursor: pointer;
  text-align: left;
  &:hover { background: rgba(255,255,255,0.04); }
`;

export const RowName = styled.span`
  font-size: 0.75rem;
`;

export const RowUsername = styled.span`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
`;

export const SelectedStrip = styled.div`
  display: flex; flex-wrap: wrap; gap: 4px;
`;

export const Chip = styled.span`
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 4px 2px 8px;
  font-size: 0.6875rem;
  border-radius: 999px;
  background: rgba(${rgb.green}, 0.14);
  border: 1px solid rgba(${rgb.green}, 0.45);
  color: ${colors.green};
`;

export const ChipClose = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; border-radius: 50%;
  background: transparent; border: none;
  color: inherit; cursor: pointer;
  &:hover { background: rgba(255,255,255,0.08); }
`;

export const Footer = styled.div`
  display: flex; justify-content: flex-end; gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--t-border);
`;

export const GhostBtn = styled.button`
  padding: 0.45rem 0.85rem;
  font-size: 0.75rem;
  border-radius: 8px;
  background: transparent;
  border: 1px solid var(--t-border);
  color: var(--t-text);
  cursor: pointer;
  &:hover { background: rgba(255,255,255,0.04); }
`;

export const PrimaryBtn = styled.button`
  padding: 0.45rem 0.95rem;
  font-size: 0.75rem;
  border-radius: 8px;
  background: rgba(${rgb.green}, 0.18);
  border: 1px solid rgba(${rgb.green}, 0.55);
  color: ${colors.green};
  cursor: pointer;
  &:hover { box-shadow: 0 0 10px rgba(${rgb.green}, 0.4); }
  &:disabled { opacity: 0.4; cursor: default; box-shadow: none; }
`;

export const Error = styled.div`
  font-size: 0.6875rem;
  color: ${colors.red};
`;
