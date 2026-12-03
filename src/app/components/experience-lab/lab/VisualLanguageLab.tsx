"use client";
// P4 — the visual-language lab. Each V-pack applied to one sample section:
// its material, geometry, spacing, lighting, depth and motion character drawn
// from the pack's data. Colour and type are a SAMPLE per pack — on a real
// site they come from the site's own theme tokens.
import styled, { css, keyframes } from "styled-components";
import { VISUAL_LANGUAGES, type VisualLanguage } from "@tgv/module-page-editor/editor/experience/index";
import { Label } from "@/app/styled";
import { t } from "@/app/theme";
import { Card, Choice, ChoiceGrid, ChoiceName, ChoiceSub, FieldHint, H2, Hint, Row, Stack, Tag } from "../labUi";

type Sample = { bg: string; surface: string; text: string; muted: string; accent: string; font: string };

/** Illustration only: one sample palette and type voice per language. */
const SAMPLE: Record<string, Sample> = {
  V01: { bg: "#e9e4da", surface: "#f6f2ea", text: "#2a2722", muted: "#7a7468", accent: "#8a6f4d", font: "Georgia, 'Times New Roman', serif" }, // colour-literal: sample palette for this visual language, not the Office theme
  V02: { bg: "#14110f", surface: "#221b16", text: "#f1e6d2", muted: "#b09a7c", accent: "#e0a04a", font: "Georgia, 'Times New Roman', serif" }, // colour-literal: sample palette for this visual language, not the Office theme
  V03: { bg: "#f2f2f0", surface: "#ffffff", text: "#111111", muted: "#5c5c5c", accent: "#d43a1a", font: "'Helvetica Neue', Arial, sans-serif" }, // colour-literal: sample palette for this visual language, not the Office theme
  V04: { bg: "#e8eef5", surface: "rgba(255,255,255,0.55)", text: "#2a3442", muted: "#6c7a8c", accent: "#7d9cc9", font: "'Helvetica Neue', Arial, sans-serif" }, // colour-literal: sample palette for this visual language, not the Office theme
  V05: { bg: "#f3e7d6", surface: "#fbf3e6", text: "#3d2a1c", muted: "#8a6c55", accent: "#c0562f", font: "Georgia, 'Times New Roman', serif" }, // colour-literal: sample palette for this visual language, not the Office theme
  V06: { bg: "#07101c", surface: "rgba(20,40,66,0.6)", text: "#dcefff", muted: "#7fa3c7", accent: "#4fd6ff", font: "ui-monospace, 'SF Mono', Menlo, monospace" }, // colour-literal: sample palette for this visual language, not the Office theme
  V07: { bg: "#ffd84a", surface: "#ff6f91", text: "#1a1030", muted: "#3b2a66", accent: "#2d2bd9", font: "'Helvetica Neue', Arial, sans-serif" }, // colour-literal: sample palette for this visual language, not the Office theme
};

const PAD = { compact: 14, standard: 22, generous: 36, monumental: 54 } as const;
const float = keyframes`from { transform: translateY(0); } to { transform: translateY(-8px); }`;
const sway = keyframes`0% { transform: rotate(-2deg) scale(1); } 50% { transform: rotate(2deg) scale(1.04); } 100% { transform: rotate(-2deg) scale(1); }`;
const breathe = keyframes`from { transform: scale(1); } to { transform: scale(1.03); }`;

const radius = (v: VisualLanguage) => {
  const g = v.character.geometry[0];
  return g === "angular" ? "0" : g === "rounded" ? "16px" : g === "circular" ? "999px" : g === "irregular" ? "38% 62% 55% 45% / 48% 40% 60% 52%" : "60% 40% 52% 48% / 45% 55% 45% 55%";
};
const cardRadius = (v: VisualLanguage) => (v.character.geometry.includes("angular") && v.character.geometry.length === 1 ? "0" : v.character.geometry[0] === "angular" ? "2px" : "18px");

const lighting = (v: VisualLanguage, s: Sample) => {
  switch (v.character.lighting) {
    case "directional": return `linear-gradient(135deg, rgba(255,255,255,0.35), transparent 45%), ${s.bg}`; // colour-literal: light falling on the sample section
    case "diffused": return `radial-gradient(90% 80% at 50% 40%, rgba(255,255,255,0.7), transparent 75%), ${s.bg}`; // colour-literal: light falling on the sample section
    case "emissive": return `radial-gradient(60% 60% at 70% 35%, ${s.accent}40, transparent 70%), ${s.bg}`;
    default: return s.bg;
  }
};
const material = (v: VisualLanguage, s: Sample) => {
  const m = v.character.material[0];
  if (m === "glass") return css`background: ${s.surface}; backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.6);`; // colour-literal: glass edge on the sample panel
  if (m === "metal") return css`background: linear-gradient(120deg, ${s.surface}, ${s.accent}55 45%, ${s.surface} 70%);`;
  if (m === "paper") return css`background: ${s.surface}; background-image: repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px);`; // colour-literal: paper grain on the sample panel
  if (m === "luminous") return css`background: ${s.surface}; border: 1px solid ${s.accent}88; box-shadow: 0 0 28px ${s.accent}55;`;
  if (m === "organic") return css`background: radial-gradient(120% 100% at 20% 10%, ${s.accent}30, transparent 60%), ${s.surface};`;
  return css`background: ${s.surface};`;
};
const depth = (v: VisualLanguage) => {
  switch (v.character.depth) {
    case "layered": return css`box-shadow: 0 2px 0 rgba(0,0,0,0.06), 14px 18px 0 -4px rgba(0,0,0,0.08);`; // colour-literal: sample depth shadow
    case "atmospheric": return css`box-shadow: 0 30px 80px rgba(0,0,0,0.28);`; // colour-literal: sample depth shadow
    case "dimensional": return css`transform: perspective(700px) rotateY(-9deg) rotateX(3deg); box-shadow: 24px 30px 50px rgba(0,0,0,0.3);`; // colour-literal: sample depth shadow
    default: return css``;
  }
};
const motion = (v: VisualLanguage) => {
  switch (v.character.motion) {
    case "fluid": return css`animation: ${float} 4.5s ease-in-out infinite alternate;`;
    case "expressive": return css`animation: ${sway} 2.4s ease-in-out infinite;`;
    case "cinematic": return css`animation: ${breathe} 7s ease-in-out infinite alternate;`;
    default: return css``;
  }
};

const Section = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  border-radius: 12px; overflow: hidden; padding: ${(p) => PAD[p.$v.character.spacing]}px; min-height: 340px;
  background: ${(p) => lighting(p.$v, p.$s)}; color: ${(p) => p.$s.text}; font-family: ${(p) => p.$s.font};
  display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: ${(p) => PAD[p.$v.character.spacing]}px; align-items: center;
  @media (max-width: 720px) { grid-template-columns: 1fr; }
`;
const Kicker = styled.div<{ $s: Sample }>`font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: ${(p) => p.$s.accent}; font-weight: 700;`;
const Title = styled.div<{ $v: VisualLanguage }>`
  font-size: ${(p) => (p.$v.character.spacing === "monumental" ? 46 : p.$v.character.spacing === "compact" ? 26 : 34)}px; line-height: 1.05; font-weight: 700; margin: 10px 0;
`;
const Body = styled.div<{ $s: Sample }>`font-size: 14px; line-height: 1.6; color: ${(p) => p.$s.muted}; max-width: 34ch;`;
const Cta = styled.span<{ $v: VisualLanguage; $s: Sample }>`
  display: inline-block; margin-top: 16px; padding: 10px 20px; font-size: 13px; font-weight: 700; color: ${(p) => p.$s.bg}; background: ${(p) => p.$s.accent};
  border-radius: ${(p) => (p.$v.character.geometry[0] === "angular" ? "0" : "999px")};
`;
const Panel = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  padding: ${(p) => Math.round(PAD[p.$v.character.spacing] * 0.7)}px; border-radius: ${(p) => cardRadius(p.$v)}; display: grid; gap: 12px; justify-items: center;
  ${(p) => material(p.$v, p.$s)} ${(p) => depth(p.$v)}
`;
const Form = styled.div<{ $v: VisualLanguage; $s: Sample }>`
  width: 120px; height: 120px; border-radius: ${(p) => radius(p.$v)};
  background: linear-gradient(135deg, ${(p) => p.$s.accent}, ${(p) => p.$s.muted});
  ${(p) => motion(p.$v)}
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
const Traits = styled.dl`margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px;`;
const Dt = styled.dt`font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${t("textFaint")};`;
const Dd = styled.dd`margin: 2px 0 0; font-size: 13px;`;

export default function VisualLanguageLab({ lang, onLang }: { lang: string; onLang: (id: string) => void }) {
  const v = VISUAL_LANGUAGES.find((x) => x.id === lang) ?? VISUAL_LANGUAGES[0];
  const s = SAMPLE[v.id] ?? SAMPLE.V01;
  const c = v.character;
  return (
    <Stack>
      <ChoiceGrid $min={190} role="list" aria-label="Visual languages">
        {VISUAL_LANGUAGES.map((x) => (
          <Choice key={x.id} type="button" $on={x.id === v.id} aria-pressed={x.id === v.id} onClick={() => onLang(x.id)}>
            <Row style={{ gap: 6 }}><Tag>{x.id}</Tag><ChoiceName>{x.name}</ChoiceName></Row>
            <ChoiceSub>{x.summary}</ChoiceSub>
          </Choice>
        ))}
      </ChoiceGrid>
      <Card>
        <Row><H2>{v.id} · {v.name}</H2></Row>
        <Hint>{v.traits.join(" · ")}</Hint>
        <Section $v={v} $s={s} aria-label={`A sample section in ${v.name}`}>
          <div>
            <Kicker $s={s}>Sample section</Kicker>
            <Title $v={v}>A world with its own logic</Title>
            <Body $s={s}>The same words and the same layout, drawn in this language’s material, geometry, spacing, light and depth.</Body>
            <Cta $v={v} $s={s}>Enter</Cta>
          </div>
          <Panel $v={v} $s={s}>
            <Form $v={v} $s={s} />
            <Label style={{ color: s.muted }}>{c.material.join(" + ")}</Label>
          </Panel>
        </Section>
        <Traits>
          <div><Dt>Material</Dt><Dd>{c.material.join(", ")}</Dd></div>
          <div><Dt>Geometry</Dt><Dd>{c.geometry.join(", ")}</Dd></div>
          <div><Dt>Spacing</Dt><Dd>{c.spacing}</Dd></div>
          <div><Dt>Lighting</Dt><Dd>{c.lighting}</Dd></div>
          <div><Dt>Depth</Dt><Dd>{c.depth}</Dd></div>
          <div><Dt>Motion</Dt><Dd>{c.motion}</Dd></div>
        </Traits>
        <FieldHint>Colour and type here are one sample. On a site they come from that site’s own theme; the language supplies everything else.</FieldHint>
      </Card>
    </Stack>
  );
}
