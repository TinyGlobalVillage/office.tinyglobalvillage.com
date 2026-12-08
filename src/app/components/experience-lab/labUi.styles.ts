// labUi's styles — moved out of labUi.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb, t, type GlowColor } from "@/app/theme";

export const ACCENT: GlowColor = "violet";

export const Split = styled.div`
  display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 18px; align-items: start;
  @media (max-width: 860px) { grid-template-columns: 1fr; }
`;
export const Stack = styled.div<{ $gap?: number }>`display: grid; gap: ${(p) => p.$gap ?? 14}px; min-width: 0;`;
export const Row = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;
export const Grow = styled.div`flex: 1; min-width: 0;`;
export const Card = styled.section`
  border: 1px solid ${t("borderStrong")}; border-radius: 12px; padding: 16px; background: ${t("inputBg")};
  display: grid; gap: 12px; min-width: 0;
`;
export const H2 = styled.h2`margin: 0; font-size: 15px; font-weight: 800; letter-spacing: 0.02em;`;
export const Hint = styled.p`margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t("textMuted")};`;
export const Field = styled.label`display: grid; gap: 5px; min-width: 0;`;
export const FieldHint = styled.span`font-size: 11.5px; color: ${t("textFaint")};`;
export const ErrorText = styled.p`margin: 0; font-size: 12.5px; color: ${colors.red};`;
export const Tag = styled.span<{ $c?: GlowColor }>`
  display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
  color: ${(p) => colors[p.$c ?? ACCENT]}; background: rgba(${(p) => rgb[p.$c ?? ACCENT]}, 0.12);
  border: 1px solid rgba(${(p) => rgb[p.$c ?? ACCENT]}, 0.3); white-space: nowrap;
`;
export const Select = styled.select`
  padding: 0.6rem 0.8rem; border-radius: 0.75rem; font-size: 0.8125rem; color: ${t("text")}; width: 100%;
  background: ${t("inputBg")}; border: 1px solid ${t("borderStrong")}; outline: none;
  &:focus { border-color: rgba(${rgb.violet}, 0.5); }
`;
export const Choice = styled.button<{ $on: boolean }>`
  text-align: left; padding: 10px 12px; border-radius: 10px; cursor: pointer; color: ${t("text")}; min-width: 0;
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.14)` : t("inputBg"))};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.55)` : t("borderStrong"))};
  display: grid; gap: 3px; transition: background 0.15s, border-color 0.15s;
  &:hover { border-color: rgba(${rgb.violet}, 0.4); }
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: 2px; }
`;
export const ChoiceGrid = styled.div<{ $min?: number }>`
  display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(${(p) => p.$min ?? 200}px, 1fr));
`;
export const ChoiceName = styled.span`font-size: 13px; font-weight: 700;`;
export const ChoiceSub = styled.span`font-size: 12px; color: ${t("textMuted")}; line-height: 1.4;`;
export const Pre = styled.pre`
  margin: 0; padding: 12px; border-radius: 10px; font-size: 12px; line-height: 1.55; white-space: pre-wrap; word-break: break-word;
  background: ${t("inputBg")}; border: 1px solid ${t("border")}; max-height: 420px; overflow: auto; color: ${t("text")};
`;

export const RailBox = styled.aside`display: grid; gap: 8px; align-content: start; min-width: 0;`;
export const RailItem = styled.div<{ $on: boolean }>`
  display: flex; align-items: center; gap: 4px; border-radius: 10px; padding-right: 4px;
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.5)` : t("border"))};
`;
export const RailOpen = styled.button`
  flex: 1; min-width: 0; text-align: left; background: none; border: none; cursor: pointer; padding: 9px 10px; color: ${t("text")};
  display: grid; gap: 2px;
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: -2px; border-radius: 10px; }
`;
export const RailTitle = styled.span`font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
export const RailMeta = styled.span`font-size: 11px; color: ${t("textFaint")};`;
