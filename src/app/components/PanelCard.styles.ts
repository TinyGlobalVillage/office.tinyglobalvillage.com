// PanelCard — the card a PanelPage list is made of (an entry of the Code Map, a line of the governance Log).
import styled from "styled-components";
import { colors, rgb, t, type GlowColor } from "@/app/theme";

export const Item = styled.article`
  display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; padding: 10px 12px; align-items: start;
  border: 1px solid ${t("border")}; border-radius: 10px; background: ${t("inputBg")};
  &:hover { border-color: rgba(${rgb.cyan}, 0.35); }
`;
export const Top = styled.div`display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px;`;
export const Name = styled.h3`margin: 0; font-weight: 700; font-size: 14px; overflow-wrap: anywhere;`;
export const Chip = styled.span<{ $c: GlowColor }>`
  padding: 1px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
  color: ${(p) => colors[p.$c]}; background: rgba(${(p) => rgb[p.$c]}, 0.12); border: 1px solid rgba(${(p) => rgb[p.$c]}, 0.3);
`;
export const Desc = styled.p`
  margin: 3px 0 0; font-size: 13px; opacity: 0.72; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
`;
export const Drift = styled(Desc)`color: ${colors.red}; opacity: 0.85;`;
export const Human = styled.p`margin: 4px 0 0; font-size: 13px; padding-left: 8px; border-left: 2px solid ${colors.gold}; white-space: pre-wrap; overflow-wrap: anywhere;`;
export const By = styled.span`font-size: 11px; opacity: 0.55; margin-left: 6px;`;
export const Where = styled.code`display: block; margin-top: 4px; font-size: 11.5px; opacity: 0.55; overflow-wrap: anywhere;`;
export const Tools = styled.div`display: flex; gap: 2px;`;
export const Row = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;
