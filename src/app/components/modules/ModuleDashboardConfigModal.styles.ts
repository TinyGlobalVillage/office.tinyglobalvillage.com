// ModuleDashboardConfigModal's styles — moved out of ModuleDashboardConfigModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { rgb, colors } from "../../theme";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
`;

export const Panel = styled.div`
  width: 26rem;
  max-width: 94vw;
  background: var(--t-bg);
  border: 1px solid rgba(${rgb.violet}, 0.4);
  border-radius: 0.75rem;
  padding: 1.25rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
`;

export const Title = styled.div`
  font-weight: 700;
  color: ${colors.violet};
  letter-spacing: 0.03em;
  margin-bottom: 1rem;
`;

export const Field = styled.div`
  margin-bottom: 0.75rem;
`;

export const Label = styled.div`
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--t-textFaint);
  margin-bottom: 0.3rem;
`;

export const Input = styled.input`
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(${rgb.violet}, 0.3);
  border-radius: 0.4rem;
  padding: 0.45rem 0.6rem;
  color: var(--t-text);
  font-size: 0.85rem;
  &:focus {
    outline: none;
    border-color: rgba(${rgb.violet}, 0.7);
  }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1rem;
`;

export const Saved = styled.span`
  margin-right: auto;
  font-size: 0.75rem;
  color: ${colors.violet};
`;

export const Err = styled.span`
  margin-right: auto;
  font-size: 0.75rem;
  color: #ff7b7b;
`;

export const Hint = styled.div`
  margin-top: 0.35rem;
  font-size: 0.7rem;
  line-height: 1.4;
  color: var(--t-textFaint);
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
