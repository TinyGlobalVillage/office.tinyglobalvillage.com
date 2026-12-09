// VisualLanguageLab's styles — moved out of VisualLanguageLab.tsx verbatim, in their original order (t359, split-rules R3).
import styled, { css, keyframes } from "styled-components";
import { type VisualLanguage } from "@tgv/module-page-editor/editor/experience/index";
import { t } from "@/app/theme";
import type { Sample } from "./VisualLanguageLab";

export const PAD = { compact: 14, standard: 22, generous: 36, monumental: 54 } as const;
export const float = keyframes`from { transform: translateY(0); } to { transform: translateY(-8px); }`;
export const sway = keyframes`0% { transform: rotate(-2deg) scale(1); } 50% { transform: rotate(2deg) scale(1.04); } 100% { transform: rotate(-2deg) scale(1); }`;
export const breathe = keyframes`from { transform: scale(1); } to { transform: scale(1.03); }`;

export const radius = (v: VisualLanguage) => {
  const g = v.character.geometry[0];
  return g === "angular" ? "0" : g === "rounded" ? "16px" : g === "circular" ? "999px" : g === "irregular" ? "38% 62% 55% 45% / 48% 40% 60% 52%" : "60% 40% 52% 48% / 45% 55% 45% 55%";
};
export const cardRadius = (v: VisualLanguage) => (v.character.geometry.includes("angular") && v.character.geometry.length === 1 ? "0" : v.character.geometry[0] === "angular" ? "2px" : "18px");

export const lighting = (v: VisualLanguage, s: Sample) => {
  switch (v.character.lighting) {
    case "directional": return `linear-gradient(135deg, rgba(255,255,255,0.35), transparent 45%), ${s.bg}`; // colour-literal: light falling on the sample section
    case "diffused": return `radial-gradient(90% 80% at 50% 40%, rgba(255,255,255,0.7), transparent 75%), ${s.bg}`; // colour-literal: light falling on the sample section
    case "emissive": return `radial-gradient(60% 60% at 70% 35%, ${s.accent}40, transparent 70%), ${s.bg}`;
    default: return s.bg;
  }
};
export const material = (v: VisualLanguage, s: Sample) => {
  const m = v.character.material[0];
  if (m === "glass") return css`background: ${s.surface}; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.6);`; // colour-literal: glass edge on the sample panel
  if (m === "metal") return css`background: linear-gradient(120deg, ${s.surface}, ${s.accent}55 45%, ${s.surface} 70%);`;
  if (m === "paper") return css`background: ${s.surface}; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px);`; // colour-literal: paper grain on the sample panel
  if (m === "luminous") return css`background: ${s.surface}; border: 1px solid ${s.accent}88; box-shadow: 0 0 28px ${s.accent}55;`;
  if (m === "organic") return css`background: radial-gradient(120% 100% at 20% 10%, ${s.accent}30, transparent 60%), ${s.surface};`;
  return css`background: ${s.surface};`;
};
export const depth = (v: VisualLanguage) => {
  switch (v.character.depth) {
    case "layered": return css`box-shadow: 0 2px 0 rgba(0,0,0,0.06), 14px 18px 0 -4px rgba(0,0,0,0.08);`; // colour-literal: sample depth shadow
    case "atmospheric": return css`box-shadow: 0 30px 80px rgba(0,0,0,0.28);`; // colour-literal: sample depth shadow
    case "dimensional": return css`transform: perspective(700px) rotateY(-9deg) rotateX(3deg); box-shadow: 24px 30px 50px rgba(0,0,0,0.3);`; // colour-literal: sample depth shadow
    default: return css``;
  }
};
export const motion = (v: VisualLanguage) => {
  switch (v.character.motion) {
    case "fluid": return css`animation: ${float} 4.5s ease-in-out infinite alternate;`;
    case "expressive": return css`animation: ${sway} 2.4s ease-in-out infinite;`;
    case "cinematic": return css`animation: ${breathe} 7s ease-in-out infinite alternate;`;
    default: return css``;
  }
};

export const Section = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  border-radius: 12px; overflow: hidden; padding: ${(p) => PAD[p.$v.character.spacing]}px; min-height: 340px;
  background: ${(p) => lighting(p.$v, p.$s)}; color: ${(p) => p.$s.text}; font-family: ${(p) => p.$s.font};
  display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: ${(p) => PAD[p.$v.character.spacing]}px; align-items: center;
  @media (max-width: 720px) { grid-template-columns: 1fr; }
`;
export const Kicker = styled.div<{ $s: Sample }>`font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: ${(p) => p.$s.accent}; font-weight: 700;`;
export const Title = styled.div<{ $v: VisualLanguage }>`
  font-size: ${(p) => (p.$v.character.spacing === "monumental" ? 46 : p.$v.character.spacing === "compact" ? 26 : 34)}px; line-height: 1.05; font-weight: 700; margin: 10px 0;
`;
export const Body = styled.div<{ $s: Sample }>`font-size: 14px; line-height: 1.6; color: ${(p) => p.$s.muted}; max-width: 34ch;`;
export const Cta = styled.span<{ $v: VisualLanguage; $s: Sample }>`
  display: inline-block; margin-top: 16px; padding: 10px 20px; font-size: 13px; font-weight: 700; color: ${(p) => p.$s.bg}; background: ${(p) => p.$s.accent};
  border-radius: ${(p) => (p.$v.character.geometry[0] === "angular" ? "0" : "999px")};
`;
export const Panel = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  padding: ${(p) => Math.round(PAD[p.$v.character.spacing] * 0.7)}px; border-radius: ${(p) => cardRadius(p.$v)}; display: grid; gap: 12px; justify-items: center;
  ${(p) => material(p.$v, p.$s)} ${(p) => depth(p.$v)}
`;
export const Form = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  width: 120px; height: 120px; border-radius: ${(p) => radius(p.$v)};
  background: linear-gradient(135deg, ${(p) => p.$s.accent}, ${(p) => p.$s.muted});
  ${(p) => motion(p.$v)}
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
export const Traits = styled.dl`margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px;`;
export const Dt = styled.dt`font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${t("textFaint")};`;
export const Dd = styled.dd`margin: 2px 0 0; font-size: 13px;`;
