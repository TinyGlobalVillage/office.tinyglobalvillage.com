// AlertSettingsPanel's styles — moved out of AlertSettingsPanel.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { inkWhite } from "./NeonSelect";

export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
export const Label = styled.div`
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: ${colors.gold};
`;
export const Hint = styled.div`
  font-size: 0.7rem;
  color: var(--t-textGhost);
`;
export const ChanRow = styled.div`display: flex; gap: 1rem; flex-wrap: wrap;`;
export const Chk = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.82rem;
  ${inkWhite}
  cursor: pointer;
  input { accent-color: ${colors.gold}; width: 15px; height: 15px; }
`;
export const Master = styled(Chk)`font-weight: 700;`;
export const EmailBox = styled.div`
  padding: 0.85rem 0.9rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(${rgb.gold}, 0.3);
  background: rgba(${rgb.gold}, 0.05);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;
export const Foot = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.25rem;
`;
export const SaveBtn = styled.button`
  padding: 0.5rem 1.1rem;
  border-radius: 0.5rem;
  border: none;
  background: ${colors.gold};
  color: #0b0b0b;
  font-size: 0.8125rem;
  font-weight: 800;
  cursor: pointer;
  &:disabled { opacity: 0.45; cursor: not-allowed; }
`;
export const Saved = styled.span`font-size: 0.75rem; color: #00dc64; font-weight: 700;`;
export const TextInput = styled.input`
  padding: 0.5rem 0.7rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.gold}, 0.35);
  background: rgba(0, 0, 0, 0.25);
  ${inkWhite}
  font-size: 0.85rem;
  outline: none;
  &:focus { border-color: rgba(${rgb.gold}, 0.7); box-shadow: 0 0 0 2px rgba(${rgb.gold}, 0.15); }
  &::placeholder { color: var(--t-textGhost); }
  [data-theme="light"] & { background: rgba(0, 0, 0, 0.04); }
`;
export const ResetLink = styled.button`
  align-self: flex-start;
  background: none;
  border: none;
  padding: 0;
  color: ${colors.gold};
  font-size: 0.68rem;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
`;
