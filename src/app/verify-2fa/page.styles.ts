// page's styles — moved out of page.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "../theme";

/* ── Animations ────────────────────────────────────────────── */

export const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20%      { transform: translateX(-8px); }
  40%      { transform: translateX(8px); }
  60%      { transform: translateX(-6px); }
  80%      { transform: translateX(6px); }
`;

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
    rgba(${rgb.pink}, 0.1) 0%,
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
  margin-bottom: 32px;
`;

export const CompanyLabel = styled.p`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.4em;
  color: var(--t-textGhost);
  margin-bottom: 12px;
`;

export const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 4px;
  color: ${colors.pink};
  text-shadow: 0 0 12px #ff66cc;
`;

export const Subtitle = styled.p`
  font-size: 12px;
  color: var(--t-textMuted);
`;

export const Card = styled.div`
  border-radius: 12px;
  border: 1px solid rgba(${rgb.pink}, 0.2);
  padding: 32px;
  background: var(--t-surface);
  box-shadow: 0 0 30px rgba(${rgb.pink}, 0.08);

  [data-theme="light"] & {
    background: var(--t-surface);
    border-color: rgba(${rgb.pink}, 0.25);
    box-shadow: 0 0 20px rgba(${rgb.pink}, 0.05);
  }
`;

export const FormCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const HintText = styled.p`
  font-size: 12px;
  color: var(--t-textMuted);
  text-align: center;
`;

export const CodeInput = styled.input<{ $hasError: boolean; $shaking: boolean }>`
  width: 100%;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 24px;
  text-align: center;
  font-family: monospace;
  color: var(--t-text);
  letter-spacing: 0.5em;
  outline: none;
  transition: all 0.15s;
  background: var(--t-inputBg);
  border: 1px solid
    ${({ $hasError }) =>
      $hasError
        ? "rgba(255, 100, 100, 0.6)"
        : `rgba(${rgb.pink}, 0.3)`};
  animation: ${({ $shaking }) => ($shaking ? shake : "none")} 0.4s ease;

  [data-theme="light"] & {
    background: var(--t-inputBg);
    border-color: ${({ $hasError }) =>
      $hasError
        ? "rgba(255, 100, 100, 0.5)"
        : `rgba(${rgb.pink}, 0.25)`};
  }
`;

export const ErrorText = styled.p`
  font-size: 12px;
  color: ${colors.red};
  text-align: center;
`;

export const GlowPinkBtn = styled.button`
  padding: 10px 0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.15s;
  width: 100%;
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

export const SignOutLink = styled.button`
  font-size: 12px;
  color: var(--t-textGhost);
  text-align: center;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.15s;

  &:hover {
    color: var(--t-textMuted);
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
  width: 100%;
  background: linear-gradient(135deg, ${colors.cyan}, #0080ff);
  color: #fff;
  border: none;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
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

export const OrText = styled.p`
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--t-textGhost);
  text-align: center;
`;

export const SetupCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
`;

export const SetupText = styled.p`
  font-size: 14px;
  color: var(--t-textFaint);
`;

export const SetupHint = styled.p`
  font-size: 12px;
  color: var(--t-textMuted);
`;

export const LoadingText = styled.p`
  font-size: 12px;
  color: var(--t-textGhost);
  text-align: center;
`;
