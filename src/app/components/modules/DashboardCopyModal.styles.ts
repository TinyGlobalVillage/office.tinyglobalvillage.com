// DashboardCopyModal's styles — moved out of DashboardCopyModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb, colors } from "../../theme";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1001;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
`;

export const Panel = styled.div`
  width: 44rem;
  max-width: 96vw;
  max-height: 88vh;
  overflow: auto;
  background: var(--t-bg);
  border: 1px solid rgba(${rgb.violet}, 0.4);
  border-radius: 0.75rem;
  padding: 1.25rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  --ddm-accent: ${colors.violet};
  --ddm-accent-rgb: ${rgb.violet};
`;

export const Title = styled.div`
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.03em;
`;

export const Lead = styled.p`
  margin: 0.35rem 0 0.9rem;
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--t-textFaint);
`;

export const Pickers = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
`;

export const Fields = styled.div`
  display: grid;
  gap: 0.85rem;
`;

export const Field = styled.div``;

export const LabelRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.3rem;
`;

export const Label = styled.div`
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--t-textFaint);
`;

export const Badge = styled.span`
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.08rem 0.35rem;
  border-radius: 0.35rem;
  border: 1px solid rgba(255, 200, 80, 0.45);
  color: #ffcf72;
`;

export const BadgeHuman = styled(Badge)`
  border-color: rgba(${rgb.violet}, 0.5);
  color: ${colors.violet};
`;

export const inputCss = `
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 0.4rem;
  padding: 0.45rem 0.6rem;
  color: var(--t-text);
  font-size: 0.85rem;
  font-family: inherit;
  &::placeholder { color: var(--t-textFaint); opacity: 0.65; }
  &:focus { outline: none; }
`;

export const Input = styled.input`
  ${inputCss}
  border: 1px solid rgba(${rgb.violet}, 0.3);
  &:focus { border-color: rgba(${rgb.violet}, 0.7); }
`;

export const Area = styled.textarea`
  ${inputCss}
  border: 1px solid rgba(${rgb.violet}, 0.3);
  resize: vertical;
  line-height: 1.45;
  &:focus { border-color: rgba(${rgb.violet}, 0.7); }
`;

export const Hint = styled.div`
  margin-top: 0.3rem;
  font-size: 0.68rem;
  line-height: 1.4;
  color: var(--t-textFaint);
`;

export const Revert = styled.button`
  margin-top: 0.3rem;
  background: none;
  border: none;
  padding: 0;
  font-size: 0.68rem;
  color: var(--t-textFaint);
  text-decoration: underline;
  cursor: pointer;
  &:hover { color: ${colors.violet}; }
`;

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.1rem;
`;

export const Info = styled.div`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  margin-bottom: 0.6rem;
`;

export const Err = styled.div`
  font-size: 0.75rem;
  color: #ff7b7b;
  margin-bottom: 0.6rem;
`;

export const Ok = styled.div`
  font-size: 0.75rem;
  color: ${colors.violet};
  margin-bottom: 0.6rem;
`;

export const Btn = styled.button`
  background: rgba(${rgb.violet}, 0.12);
  border: 1px solid rgba(${rgb.violet}, 0.5);
  color: ${colors.violet};
  border-radius: 0.45rem;
  padding: 0.45rem 0.8rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.8rem;
  &:disabled { opacity: 0.45; cursor: default; }
`;

export const BtnGhost = styled.button`
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--t-text);
  border-radius: 0.45rem;
  padding: 0.45rem 0.8rem;
  cursor: pointer;
  font-size: 0.8rem;
`;
