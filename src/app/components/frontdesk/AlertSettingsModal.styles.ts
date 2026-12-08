// AlertSettingsModal's styles — moved out of AlertSettingsModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../../theme";
import { ModalBackdrop } from "../../styled";

export const Backdrop = styled(ModalBackdrop)`
  z-index: 12000;
  align-items: flex-start;
  padding-top: 6vh;
  padding-bottom: 6vh;
`;
export const Shell = styled.div`
  position: relative;
  width: 100%;
  max-width: 34rem;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  border-radius: 1rem;
  overflow: hidden;
  background: var(--t-cardGrad);
  border: 1px solid rgba(${rgb.gold}, 0.3);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.7), 0 0 40px rgba(${rgb.gold}, 0.14);
  @media (max-width: 768px) {
    max-width: 100vw; width: 100vw; height: 100vh; max-height: 100vh; border-radius: 0;
  }
`;
export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem 1.25rem;
  border-bottom: 1px solid rgba(${rgb.gold}, 0.18);
  flex-shrink: 0;
`;
export const Title = styled.h2`
  font-size: 1.15rem;
  font-weight: 700;
  margin: 0;
  flex: 1;
  color: ${colors.gold};
  text-shadow: 0 0 12px rgba(${rgb.gold}, 0.5);
  [data-theme="light"] & { text-shadow: none; }
`;
export const Body = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1.1rem 1.25rem 1.35rem;
`;
