// SuggestionBoxModal's styles — moved out of SuggestionBoxModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, glowRgba } from "../../theme";
import { ModalContainer, GlassCard, AccentLabel } from "../../styled";

export const FsContainer = styled(ModalContainer)<{ $fs: boolean }>`
  ${(p) => p.$fs && `
    max-width: 100vw;
    max-height: 100vh;
    width: 100vw;
    height: 100vh;
    border-radius: 0;
  `}
`;

export const CtrlBtn = styled.button<{ $active?: boolean }>`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  background: ${(p) => (p.$active ? glowRgba("pink", 0.28) : glowRgba("pink", 0.14))};
  border: 1px solid ${(p) => glowRgba("pink", p.$active ? 0.6 : 0.45)};
  color: ${colors.pink};
  text-shadow: 0 0 6px rgba(${rgb.pink}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover { background: ${glowRgba("pink", 0.28)}; box-shadow: 0 0 10px ${glowRgba("pink", 0.5)}; }
  &:active { transform: translateY(1px); }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }

  @media (max-width: 768px) {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1.1875rem;
    border-radius: 0.625rem;
  }
`;

export const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
`;

export const FeatureBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  align-self: flex-start;
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${colors.pink};
  background: ${glowRgba("pink", 0.08)};
  border: 1px solid ${glowRgba("pink", 0.2)};
`;

export const ResponseCard = styled(GlassCard).attrs({ $accent: "cyan" as const })`
  white-space: pre-wrap;
`;

export const ResponseHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`;

export const ResponseBody = styled.div`
  font-size: 0.875rem;
  color: var(--t-textMuted);
  line-height: 1.6;
`;

export const PageNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;

export const PageCircle = styled.button`
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  background: var(--t-inputBg);
  border: 1px solid var(--t-borderStrong);
  color: var(--t-textMuted);
  cursor: pointer;
  transition: all 0.15s;

  &:disabled { opacity: 0.3; cursor: default; }
`;

export const ChatRow = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: flex-end;
`;

export const SendBtn = styled.button`
  padding: 0.75rem;
  border-radius: 0.75rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: ${colors.pink};
  background: ${glowRgba("pink", 0.15)};
  border: 1px solid ${glowRgba("pink", 0.3)};
  cursor: pointer;
  transition: opacity 0.15s;

  &:disabled { opacity: 0.3; }
`;

export const UserBubble = styled.div`
  border-radius: 0.5rem;
  padding: 0.75rem;
  background: ${glowRgba("pink", 0.04)};
  border-left: 2px solid ${glowRgba("pink", 0.3)};

  [data-theme="light"] & {
    background: ${glowRgba("pink", 0.03)};
  }
`;

export const ErrorBox = styled.div`
  margin-top: 0.75rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  color: ${colors.red};
  background: rgba(${rgb.red}, 0.1);
  border: 1px solid rgba(${rgb.red}, 0.2);
`;

export const SentWrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 0;
`;

export const FormStack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
export const ChatStack = styled.div`display: flex; flex-direction: column; gap: 1rem;`;
export const FormLabel = styled(AccentLabel).attrs({ $accent: "pink" as const })`
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.6875rem;
`;
