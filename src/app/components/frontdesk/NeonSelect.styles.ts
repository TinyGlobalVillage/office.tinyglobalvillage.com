// NeonSelect's styles — moved out of NeonSelect.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css } from "styled-components";
import { colors, rgb } from "../../theme";

export const inkWhite = css`
  color: #ffffff;
  [data-theme="light"] & { color: #14161a; }
`;

export const NeonTrigger = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  width: 100%;
  max-width: 20rem;
  padding: 0.5rem 0.7rem;
  font-size: 0.875rem;
  ${inkWhite}
  background: var(--t-inputBg);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  border-radius: 0.5rem;
  cursor: pointer;
  text-align: left;
  &:hover:not(:disabled) { border-color: rgba(${rgb.gold}, 0.7); box-shadow: 0 0 10px rgba(${rgb.gold}, 0.18); }
  &:disabled { opacity: 0.5; cursor: default; }
  .arr { color: ${colors.gold}; font-size: 0.55rem; }
`;

export const PortalOverlay = styled.div`position: fixed; inset: 0; z-index: 12050;`;
export const PortalPanel = styled.div`
  position: fixed;
  z-index: 12051;
  max-width: 24rem;
  max-height: 15rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px;
  background: var(--t-surface);
  border: 1px solid rgba(${rgb.gold}, 0.4);
  border-radius: 0.6rem;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), 0 0 22px rgba(${rgb.gold}, 0.16);
`;
export const NeonItem = styled.button<{ $active: boolean }>`
  text-align: left;
  padding: 0.45rem 0.6rem;
  border: none;
  border-radius: 0.4rem;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: ${(p) => (p.$active ? 800 : 500)};
  color: ${(p) => (p.$active ? "#0b0b0b" : "#fff")};
  background: ${(p) => (p.$active ? colors.gold : "transparent")};
  [data-theme="light"] & { color: ${(p) => (p.$active ? "#0b0b0b" : "#14161a")}; }
  &:hover { background: ${(p) => (p.$active ? colors.gold : `rgba(${rgb.gold}, 0.16)`)}; }
`;
