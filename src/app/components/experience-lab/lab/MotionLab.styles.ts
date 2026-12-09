// MotionLab's styles — moved out of MotionLab.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, dark, rgb, t } from "@/app/theme";

export const Layout = styled.div`display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 16px; align-items: start; @media (max-width: 900px) { grid-template-columns: 1fr; }`;
export const List = styled.div`display: grid; gap: 6px;`;
export const Stage = styled.div<{ $scroll: boolean }>`
  position: relative; height: 320px; border-radius: 12px; border: 1px solid ${t("borderStrong")};
  background: radial-gradient(120% 90% at 50% 0%, rgba(${rgb.violet}, 0.14), transparent 70%), ${t("surfaceAlt")};
  overflow: ${(p) => (p.$scroll ? "auto" : "hidden")};
`;
export const Center = styled.div`min-height: 100%; display: grid; place-items: center; padding: 24px;`;
export const Tall = styled.div`height: 900px; position: relative;`;
export const Sticky = styled.div`position: sticky; top: 0; height: 318px; display: grid; place-items: center; overflow: hidden;`;
export const Block = styled.div`
  width: 220px; height: 130px; border-radius: 16px; display: grid; place-items: center; font-weight: 800; letter-spacing: 0.04em; color: ${dark.text};
  background: linear-gradient(135deg, ${colors.violet}, ${colors.pink}); box-shadow: 0 18px 50px rgba(${rgb.violet}, 0.35);
`;
export const Tiles = styled.div`display: grid; grid-template-columns: repeat(3, 84px); gap: 12px;`;
export const Tile = styled.div`height: 70px; border-radius: 12px; background: linear-gradient(135deg, ${colors.cyan}, ${colors.violet});`;
export const Headline = styled.div`font-size: 44px; font-weight: 800; letter-spacing: 0.02em; color: ${t("text")}; white-space: nowrap;`;
export const Letter = styled.span`display: inline-block; white-space: pre;`;
export const Layer = styled.div<{ $z: number }>`
  position: absolute; left: 50%; top: 50%; border-radius: 50%;
  width: ${(p) => 260 - p.$z * 70}px; height: ${(p) => 260 - p.$z * 70}px; margin: ${(p) => -(130 - p.$z * 35)}px 0 0 ${(p) => -(130 - p.$z * 35)}px;
  background: ${(p) => [`rgba(${rgb.violet}, 0.25)`, `rgba(${rgb.pink}, 0.4)`, `rgba(${rgb.cyan}, 0.75)`][p.$z]};
`;
export const Sliders = styled.div`display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));`;
export const Range = styled.input`width: 100%; accent-color: ${colors.violet};`;
