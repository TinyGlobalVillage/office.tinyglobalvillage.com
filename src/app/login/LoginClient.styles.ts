// LoginClient's styles — moved out of LoginClient.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "../theme";

/* ── Styled ────────────────────────────────────────────────── */

export const Main = styled.main`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  background: var(--t-bg);
`;

export const TopGlow = styled.div`
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 600px;
  height: 300px;
  pointer-events: none;
  background: radial-gradient(
    ellipse at 50% 0%,
    rgba(${rgb.pink}, 0.12) 0%,
    transparent 70%
  );
`;

export const Inner = styled.div`
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 384px;
`;

export const BrandBlock = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

export const CompanyLabel = styled.p`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.4em;
  color: var(--t-textGhost);
  margin-bottom: 12px;
`;

export const BrandTitle = styled.h1`
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 4px;
  color: ${colors.pink};
  text-shadow: 0 0 12px #ff66cc, 0 0 30px ${colors.pink};
`;

export const SubLabel = styled.p`
  font-size: 14px;
  font-weight: 600;
  color: var(--t-textMuted);
  letter-spacing: 0.05em;
`;

export const FormCard = styled.div`
  border-radius: 12px;
  border: 1px solid rgba(${rgb.pink}, 0.2);
  padding: 32px;
  background: var(--t-surface);
  box-shadow: 0 0 30px rgba(${rgb.pink}, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.06);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${rgb.pink}, 0.25);
    box-shadow: 0 0 20px rgba(${rgb.pink}, 0.05);
  }
`;

export const InternalNote = styled.p`
  font-size: 12px;
  color: var(--t-textMuted);
  text-align: center;
  margin-bottom: 20px;
  letter-spacing: 0.03em;
`;

export const Footer = styled.p`
  text-align: center;
  font-size: 10px;
  color: var(--t-textGhost);
  margin-top: 24px;
  letter-spacing: 0.03em;
`;

export const TabBar = styled.div`
  display: flex;
  border-radius: 8px;
  overflow: hidden;
  background: var(--t-inputBg);
`;

export const Tab = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 6px 0;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.15s;
  border: none;
  border-bottom: 1px solid
    ${({ $active }) => ($active ? colors.pink : "transparent")};
  background: ${({ $active }) =>
    $active ? `rgba(${rgb.pink}, 0.15)` : "transparent"};
  color: ${({ $active }) =>
    $active ? colors.pink : "var(--t-textGhost)"};
`;

export const FormCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const FormInner = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const FieldWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const Label = styled.label`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--t-textMuted);
`;

export const Input = styled.input`
  width: 100%;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 14px;
  color: var(--t-text);
  outline: none;
  transition: all 0.15s;
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.pink}, 0.2);

  &:focus {
    border-color: rgba(${rgb.pink}, 0.6);
  }

  [data-theme="light"] & {
    background: var(--t-inputBg);
    border-color: rgba(${rgb.pink}, 0.25);

    &:focus {
      border-color: rgba(${rgb.pink}, 0.5);
    }
  }
`;

export const ErrText = styled.p`
  font-size: 12px;
  text-align: center;
  color: ${colors.red};
`;

export const InfoText = styled.p`
  font-size: 12px;
  text-align: center;
  color: ${colors.green};
`;

export const GlowPinkBtn = styled.button`
  margin-top: 4px;
  padding: 10px 0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.15s;
  background: rgba(${rgb.pink}, 0.15);
  border: 1px solid rgba(${rgb.pink}, 0.35);
  color: ${colors.pink};

  &:hover {
    box-shadow: 0 0 16px rgba(${rgb.pink}, 0.25);
    background: rgba(${rgb.pink}, 0.22);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  [data-theme="light"] & {
    background: rgba(${rgb.pink}, 0.1);
    border-color: rgba(${rgb.pink}, 0.3);
  }
`;

export const PasskeyBtn = styled.button`
  padding: 10px 0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.15s;
  background: linear-gradient(135deg, ${colors.cyan}, #0080ff);
  color: #fff;
  border: none;

  &:disabled {
    opacity: 0.5;
  }
`;

export const HintText = styled.p`
  font-size: 10px;
  color: var(--t-textMuted);
  text-align: center;
`;

export const RememberRow = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--t-textMuted);
  cursor: pointer;
  user-select: none;
`;

export const RememberCheck = styled.input`
  width: 14px;
  height: 14px;
  accent-color: ${colors.pink};
  cursor: pointer;
`;

export const LinkBtn = styled.button`
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
  color: ${colors.pink};
`;
