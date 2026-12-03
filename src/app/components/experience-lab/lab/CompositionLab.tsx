"use client";
// P4 — the composition lab. S01–S08 drawn with placeholder content at
// desktop, tablet and phone, numbered in focal order, each screen recomposed
// by the pattern's own responsive default under the sizes-hold rule (text and
// pictures keep their size; containers narrow; each screen gets its layout).
import styled from "styled-components";
import { COMPOSITIONS, findResponsiveStrategy } from "@tgv/module-page-editor/editor/experience/index";
import { Label } from "@/app/styled";
import { colors, dark, rgb, t } from "@/app/theme";
import { Card, Choice, ChoiceGrid, ChoiceName, ChoiceSub, FieldHint, H2, Hint, Row, Stack, Tag } from "../labUi";

type Kind = "media" | "text" | "tile";
/** x, y, w, h in percent of the frame; f = focal order (1 or 2); r = round. */
type Box = { x: number; y: number; w: number; h: number; k: Kind; f?: 1 | 2; r?: boolean };
type Screen = "desktop" | "tablet" | "mobile";

const b = (x: number, y: number, w: number, h: number, k: Kind, f?: 1 | 2, r?: boolean): Box => ({ x, y, w, h, k, f, r });

const LAYOUTS: Record<string, Record<Screen, Box[]>> = {
  S01: {
    desktop: [b(0, 0, 100, 100, "media", 1), b(8, 62, 46, 10, "text", 2), b(8, 76, 30, 5, "text")],
    tablet: [b(0, 0, 100, 100, "media", 1), b(8, 68, 70, 8, "text", 2), b(8, 79, 46, 4, "text")],
    mobile: [b(0, 0, 100, 100, "media", 1), b(8, 72, 84, 6, "text", 2), b(8, 81, 60, 3, "text")],
  },
  S02: {
    desktop: [b(6, 8, 52, 62, "media", 1), b(64, 20, 30, 8, "text", 2), b(64, 32, 30, 22, "text"), b(40, 76, 26, 16, "media")],
    tablet: [b(6, 6, 88, 44, "media", 1), b(6, 55, 60, 6, "text", 2), b(6, 64, 70, 14, "text"), b(52, 82, 42, 12, "media")],
    mobile: [b(6, 4, 88, 34, "media", 1), b(6, 42, 80, 5, "text", 2), b(6, 50, 88, 16, "text"), b(6, 70, 88, 24, "media")],
  },
  S03: {
    desktop: [b(0, 0, 50, 100, "media", 1), b(57, 30, 34, 9, "text", 2), b(57, 44, 34, 20, "text")],
    tablet: [b(0, 0, 100, 48, "media", 1), b(8, 56, 70, 7, "text", 2), b(8, 67, 84, 18, "text")],
    mobile: [b(0, 0, 100, 40, "media", 1), b(8, 46, 80, 5, "text", 2), b(8, 54, 84, 22, "text")],
  },
  S04: {
    desktop: [b(12, 14, 44, 58, "media", 2), b(40, 34, 40, 50, "media", 1), b(60, 12, 28, 8, "text"), b(8, 78, 26, 6, "text")],
    tablet: [b(8, 10, 62, 46, "media", 2), b(34, 34, 58, 42, "media", 1), b(8, 82, 60, 6, "text")],
    mobile: [b(8, 6, 84, 34, "media", 2), b(20, 30, 72, 34, "media", 1), b(8, 70, 84, 5, "text"), b(8, 78, 64, 12, "text")],
  },
  S05: {
    desktop: [b(5, 8, 46, 84, "tile", 1), b(54, 8, 20, 40, "tile", 2), b(77, 8, 18, 40, "tile"), b(54, 52, 41, 40, "tile")],
    tablet: [b(6, 6, 88, 40, "tile", 1), b(6, 50, 42, 22, "tile", 2), b(52, 50, 42, 22, "tile"), b(6, 76, 88, 18, "tile")],
    mobile: [b(6, 4, 88, 32, "tile", 1), b(6, 39, 88, 17, "tile", 2), b(6, 59, 88, 17, "tile"), b(6, 79, 88, 17, "tile")],
  },
  S06: {
    desktop: [b(8, 8, 40, 36, "media", 1), b(54, 16, 36, 7, "text"), b(54, 26, 36, 12, "text"), b(52, 56, 40, 36, "media", 2), b(8, 64, 36, 7, "text"), b(8, 74, 36, 12, "text")],
    tablet: [b(8, 5, 84, 26, "media", 1), b(8, 34, 60, 5, "text"), b(8, 41, 84, 8, "text"), b(8, 54, 84, 26, "media", 2), b(8, 83, 60, 5, "text"), b(8, 90, 84, 6, "text")],
    mobile: [b(8, 4, 84, 24, "media", 1), b(8, 31, 70, 4, "text"), b(8, 37, 84, 10, "text"), b(8, 52, 84, 24, "media", 2), b(8, 79, 70, 4, "text"), b(8, 85, 84, 10, "text")],
  },
  S07: {
    desktop: [b(36, 26, 28, 48, "media", 1, true), b(12, 14, 12, 20, "tile", 2, true), b(76, 14, 12, 20, "tile", undefined, true), b(12, 66, 12, 20, "tile", undefined, true), b(76, 66, 12, 20, "tile", undefined, true)],
    tablet: [b(28, 22, 44, 34, "media", 1, true), b(8, 8, 18, 14, "tile", 2, true), b(74, 8, 18, 14, "tile", undefined, true), b(8, 62, 18, 14, "tile", undefined, true), b(74, 62, 18, 14, "tile", undefined, true), b(20, 84, 60, 6, "text")],
    mobile: [b(22, 5, 56, 26, "media", 1, true), b(8, 37, 16, 8, "tile", 2, true), b(30, 38, 60, 5, "text"), b(8, 50, 16, 8, "tile", undefined, true), b(30, 51, 60, 5, "text"), b(8, 63, 16, 8, "tile", undefined, true), b(30, 64, 60, 5, "text"), b(8, 76, 16, 8, "tile", undefined, true), b(30, 77, 60, 5, "text")],
  },
  S08: {
    desktop: [b(8, 14, 24, 8, "text", 2), b(8, 26, 24, 30, "text"), b(38, 14, 24, 42, "tile"), b(54, 34, 40, 54, "media", 1), b(8, 66, 38, 6, "text")],
    tablet: [b(8, 8, 50, 7, "text", 2), b(8, 18, 40, 22, "text"), b(40, 30, 54, 44, "media", 1), b(8, 46, 28, 28, "tile"), b(8, 82, 70, 6, "text")],
    mobile: [b(8, 5, 70, 5, "text", 2), b(8, 13, 84, 14, "text"), b(18, 31, 82, 36, "media", 1), b(8, 71, 84, 12, "tile"), b(8, 87, 60, 5, "text")],
  },
};

const FRAME: Record<Screen, { label: string; ratio: string; width: string }> = {
  desktop: { label: "Desktop", ratio: "16 / 10", width: "100%" },
  tablet: { label: "Tablet", ratio: "3 / 4", width: "100%" },
  mobile: { label: "Phone", ratio: "9 / 17", width: "70%" },
};

const Frames = styled.div`display: grid; gap: 16px; grid-template-columns: 2.2fr 1fr 0.8fr; align-items: start; @media (max-width: 820px) { grid-template-columns: 1fr; }`;
const Frame = styled.div<{ $ratio: string; $width: string }>`
  position: relative; aspect-ratio: ${(p) => p.$ratio}; width: ${(p) => p.$width}; margin: 0 auto; border-radius: 10px; overflow: hidden;
  background: ${t("surfaceAlt")}; border: 1px solid ${t("borderStrong")};
  @media (max-width: 820px) { max-width: 420px; }
`;
const Shape = styled.div<{ $k: Kind; $f?: 1 | 2; $r?: boolean }>`
  position: absolute; border-radius: ${(p) => (p.$r ? "50%" : p.$k === "text" ? "4px" : "8px")};
  background: ${(p) =>
    p.$k === "media" ? `linear-gradient(135deg, rgba(${rgb.violet}, 0.55), rgba(${rgb.pink}, 0.35))`
    : p.$k === "tile" ? `rgba(${rgb.cyan}, 0.22)` : t("textGhost")};
  outline: ${(p) => (p.$f ? `2px solid ${p.$f === 1 ? colors.gold : colors.cyan}` : "none")}; outline-offset: -2px;
  display: grid; place-items: center;
`;
const Badge = styled.span<{ $f: 1 | 2 }>`
  width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 800; color: ${dark.bg};
  background: ${(p) => (p.$f === 1 ? colors.gold : colors.cyan)};
`;

export default function CompositionLab({ comp, onComp }: { comp: string; onComp: (id: string) => void }) {
  const active = COMPOSITIONS.find((c) => c.id === comp) ?? COMPOSITIONS[0];
  const layout = LAYOUTS[active.id];
  const strategy = (s: Screen) => (s === "desktop" ? null : findResponsiveStrategy(active.responsive[s]));
  return (
    <Stack>
      <ChoiceGrid $min={170} role="list" aria-label="Compositions">
        {COMPOSITIONS.map((c) => (
          <Choice key={c.id} type="button" $on={c.id === active.id} aria-pressed={c.id === active.id} onClick={() => onComp(c.id)}>
            <Row style={{ gap: 6 }}><Tag>{c.id}</Tag><ChoiceName>{c.name}</ChoiceName></Row>
            <ChoiceSub>{c.summary}</ChoiceSub>
          </Choice>
        ))}
      </ChoiceGrid>
      <Card>
        <Row>
          <H2>{active.id} · {active.name}</H2>
          <Tag $c="gold">1 · {active.focalOrder[0]}</Tag>
          <Tag $c="cyan">2 · {active.focalOrder[1]}</Tag>
        </Row>
        <Hint>The relationships hold while the content changes. On each smaller screen the pattern recomposes by its own default; every screen stays tweakable in the editor.</Hint>
        <Frames>
          {(Object.keys(FRAME) as Screen[]).map((s) => {
            const st = strategy(s);
            return (
              <div key={s} style={{ display: "grid", gap: 6 }}>
                <Row><Label>{FRAME[s].label}</Label>{st && <Tag>{st.id} {st.name}</Tag>}</Row>
                <Frame $ratio={FRAME[s].ratio} $width={FRAME[s].width} role="img" aria-label={`${active.name} on a ${FRAME[s].label.toLowerCase()} screen. The eye goes to ${active.focalOrder[0]}, then ${active.focalOrder[1]}.`}>
                  {layout[s].map((bx, i) => (
                    <Shape key={i} $k={bx.k} $f={bx.f} $r={bx.r} style={{ left: `${bx.x}%`, top: `${bx.y}%`, width: `${bx.w}%`, height: `${bx.h}%` }}>
                      {bx.f && <Badge $f={bx.f}>{bx.f}</Badge>}
                    </Shape>
                  ))}
                </Frame>
                <FieldHint>{st ? `${st.summary} Watch out: ${st.watchOut}.` : "The composition as designed."}</FieldHint>
              </div>
            );
          })}
        </Frames>
      </Card>
    </Stack>
  );
}
