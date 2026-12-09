// InteractionLab's styles — moved out of InteractionLab.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { keyframes } from "styled-components";
import { colors, rgb, t } from "@/app/theme";

export const Grid = styled.div`display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));`;
export const Stage = styled.div`
  position: relative; height: 190px; border-radius: 10px; border: 1px solid ${t("borderStrong")}; background: ${t("surfaceAlt")}; overflow: hidden;
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: 2px; }
`;
export const Dot = styled.div`width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(135deg, ${colors.violet}, ${colors.pink});`;
export const Fill = styled.div`position: absolute; inset: 0; display: grid; place-items: center;`;
export const Bar = styled.div`position: sticky; top: 0; height: 4px; background: ${colors.violet}; transform-origin: left; z-index: 1;`;
export const pulse = keyframes`from { transform: scale(1); opacity: 0.75; } to { transform: scale(1.18); opacity: 1; }`;
export const Breath = styled(Dot)<{ $on: boolean }>`
  border-radius: 50%; animation: ${pulse} 2.6s ease-in-out infinite alternate; animation-play-state: ${(p) => (p.$on ? "running" : "paused")};
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
export const Chip = styled.div<{ $show: boolean }>`
  height: 46px; border-radius: 10px; background: rgba(${rgb.cyan}, 0.25); display: grid; place-items: center; font-size: 12px; font-weight: 700;
  opacity: ${(p) => (p.$show ? 1 : 0.15)}; transform: scale(${(p) => (p.$show ? 1 : 0.9)}); transition: opacity 0.25s, transform 0.25s;
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
export const Step = styled.div<{ $on: boolean }>`
  flex: 1; height: 6px; border-radius: 3px; background: ${(p) => (p.$on ? colors.violet : t("borderStrong"))}; transition: background 0.3s;
`;
