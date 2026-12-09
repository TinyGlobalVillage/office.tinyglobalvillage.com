// LDM's styles — moved out of LDM.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors } from "@/app/theme";

export const Wrap = styled.div`
  position: relative;
`;

export const ToggleBtn = styled.button<{ $size: number; $isDark: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => p.$size}px;
  height: ${(p) => p.$size}px;
  border-radius: ${(p) => p.$size * 0.3}px;
  border: 1px solid ${(p) => (p.$isDark ? "var(--t-borderStrong)" : "rgba(0,0,0,0.12)")};
  background: ${(p) => (p.$isDark ? "var(--t-inputBg)" : "rgba(0,0,0,0.06)")};
  cursor: pointer;
  transition: all 0.15s;
`;

export const Popup = styled.div<{ $accent: string }>`
  position: absolute;
  right: 0;
  top: 100%;
  margin-top: 0.5rem;
  z-index: 200;
  width: 240px;
  border-radius: 0.75rem;
  overflow: hidden;
  background: var(--t-surface);
  border: 1px solid ${(p) => p.$accent}44;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.7), 0 0 20px ${(p) => p.$accent}22;
  backdrop-filter: blur(8px);

  [data-theme="light"] & {
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12), 0 0 20px ${(p) => p.$accent}08;
  }
`;

export const PopupInner = styled.div`
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const PopupHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const PopupTitle = styled.span<{ $accent: string }>`
  font-size: 0.6875rem;
  font-weight: 700;
  color: ${(p) => p.$accent};
`;

export const PopupText = styled.p`
  font-size: 0.6875rem;
  color: var(--t-textMuted);
  line-height: 1.625;
  margin: 0;
`;

export const BtnRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export const StayBtn = styled.button<{ $accent: string }>`
  flex: 1;
  padding: 0.375rem;
  border-radius: 0.5rem;
  font-size: 0.625rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  color: #fff;
  background: linear-gradient(135deg, ${(p) => p.$accent}, #a855f7);
`;

export const SwitchBtn = styled.button`
  flex: 1;
  padding: 0.375rem;
  border-radius: 0.5rem;
  font-size: 0.625rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  color: var(--t-textMuted);
`;

export const CheckLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  margin-top: 0.125rem;
`;

export const Checkbox = styled.input`
  width: 0.875rem;
  height: 0.875rem;
  border-radius: 0.25rem;
  accent-color: ${colors.pink};
`;

export const CheckText = styled.span`
  font-size: 0.625rem;
  color: var(--t-textFaint);
`;
