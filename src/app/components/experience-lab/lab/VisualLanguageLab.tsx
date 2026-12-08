"use client";
// P4 — the visual-language lab. Each V-pack applied to one sample section:
// its material, geometry, spacing, lighting, depth and motion character drawn
// from the pack's data. Colour and type are a SAMPLE per pack — on a real
// site they come from the site's own theme tokens.
import { VISUAL_LANGUAGES } from "@tgv/module-page-editor/editor/experience/index";
import { Label } from "@/app/styled";
import { Card, Choice, ChoiceGrid, ChoiceName, ChoiceSub, FieldHint, H2, Hint, Row, Stack, Tag } from "../labUi";
import { Section, Kicker, Title, Body, Cta, Panel, Form, Traits, Dt, Dd } from "./VisualLanguageLab.styles";

export type Sample = { bg: string; surface: string; text: string; muted: string; accent: string; font: string };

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
