"use client";
// P4 — the motion lab. The ten effects with duration / distance / stagger /
// easing controls, a reduced-motion switch and "copy motion configuration".
// Two renderers: Exact (Web Animations, straight from the neutral spec) and
// Editor (the page editor's own motionToCss, when it can play the effect).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { EASINGS, MOTION_EFFECTS, MOTION_LAB_DEFAULTS, MOTION_PURPOSES, type MotionEffect } from "@tgv/module-page-editor/editor/experience/index";
import { motionForceCss } from "@tgv/module-page-editor/editor/renderer/motionToCss";
import { Label, SubtleButton } from "@/app/styled";
import { colors, dark, rgb, t } from "@/app/theme";
import { Card, Choice, ChoiceName, ChoiceSub, CopyButton, Field, FieldHint, Grow, H2, Hint, Row, Select, Stack, Tag } from "../labUi";
import { editorCurve, reducedKeyframes, toEditorSpec, toKeyframes, tuneSpec, type LabTuning } from "./motionAdapter";

const Layout = styled.div`display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 16px; align-items: start; @media (max-width: 900px) { grid-template-columns: 1fr; }`;
const List = styled.div`display: grid; gap: 6px;`;
const Stage = styled.div<{ $scroll: boolean }>`
  position: relative; height: 320px; border-radius: 12px; border: 1px solid ${t("borderStrong")};
  background: radial-gradient(120% 90% at 50% 0%, rgba(${rgb.violet}, 0.14), transparent 70%), ${t("surfaceAlt")};
  overflow: ${(p) => (p.$scroll ? "auto" : "hidden")};
`;
const Center = styled.div`min-height: 100%; display: grid; place-items: center; padding: 24px;`;
const Tall = styled.div`height: 900px; position: relative;`;
const Sticky = styled.div`position: sticky; top: 0; height: 318px; display: grid; place-items: center; overflow: hidden;`;
const Block = styled.div`
  width: 220px; height: 130px; border-radius: 16px; display: grid; place-items: center; font-weight: 800; letter-spacing: 0.04em; color: ${dark.text};
  background: linear-gradient(135deg, ${colors.violet}, ${colors.pink}); box-shadow: 0 18px 50px rgba(${rgb.violet}, 0.35);
`;
const Tiles = styled.div`display: grid; grid-template-columns: repeat(3, 84px); gap: 12px;`;
const Tile = styled.div`height: 70px; border-radius: 12px; background: linear-gradient(135deg, ${colors.cyan}, ${colors.violet});`;
const Headline = styled.div`font-size: 44px; font-weight: 800; letter-spacing: 0.02em; color: ${t("text")}; white-space: nowrap;`;
const Letter = styled.span`display: inline-block; white-space: pre;`;
const Layer = styled.div<{ $z: number }>`
  position: absolute; left: 50%; top: 50%; border-radius: 50%;
  width: ${(p) => 260 - p.$z * 70}px; height: ${(p) => 260 - p.$z * 70}px; margin: ${(p) => -(130 - p.$z * 35)}px 0 0 ${(p) => -(130 - p.$z * 35)}px;
  background: ${(p) => [`rgba(${rgb.violet}, 0.25)`, `rgba(${rgb.pink}, 0.4)`, `rgba(${rgb.cyan}, 0.75)`][p.$z]};
`;
const Sliders = styled.div`display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));`;
const Range = styled.input`width: 100%; accent-color: ${colors.violet};`;

const WORD = "Emergence";
const D = MOTION_LAB_DEFAULTS;

export default function MotionLab({ fx, onFx }: { fx: string; onFx: (id: string) => void }) {
  const effect = MOTION_EFFECTS.find((m) => m.id === fx) ?? MOTION_EFFECTS[0];
  return (
    <Layout>
      <List role="list" aria-label="Motion effects">
        {MOTION_EFFECTS.map((m) => (
          <Choice key={m.id} type="button" $on={m.id === effect.id} aria-pressed={m.id === effect.id} onClick={() => onFx(m.id)}>
            <Row style={{ gap: 6 }}><Tag>{m.id}</Tag><ChoiceName>{m.name}</ChoiceName></Row>
            <ChoiceSub>{m.summary}</ChoiceSub>
          </Choice>
        ))}
      </List>
      {/* Keyed by effect: each one starts from its own defaults. */}
      <Bench key={effect.id} effect={effect} />
    </Layout>
  );
}

function Bench({ effect }: { effect: MotionEffect }) {
  const [tuning, setTuning] = useState<LabTuning>({
    durationMs: effect.spec.durationMs, distancePx: D.distancePx.default, staggerMs: effect.spec.staggerMs || D.staggerMs.default,
    easing: EASINGS.find((e) => e.css === effect.spec.easing)?.css ?? EASINGS[0].css, delayMs: 0,
  });
  const [reduced, setReduced] = useState(false);
  const [mode, setMode] = useState<"exact" | "editor">("exact");
  const [run, setRun] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const styleRef = useRef<HTMLStyleElement | null>(null);

  const spec = useMemo(() => tuneSpec(effect, tuning), [effect, tuning]);
  const editorSpec = useMemo(() => toEditorSpec(spec), [spec]);
  const useEditor = mode === "editor" && !!editorSpec;
  const scrollDriven = spec.driver === "scroll";
  const parallax = effect.id === "M10";
  const kind: "letters" | "children" | "layers" | "element" =
    spec.target === "letters" ? "letters" : spec.target === "children" ? "children" : parallax ? "layers" : "element";

  const play = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const els = Array.from(stage.querySelectorAll<HTMLElement>("[data-mo]"));
    els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    styleRef.current?.remove();
    styleRef.current = null;
    stage.removeAttribute("data-mo-force");
    stage.style.removeProperty("--mo-p");
    if (!els.length) return;

    const progress = () => {
      const max = stage.scrollHeight - stage.clientHeight;
      return max > 0 ? Math.min(1, Math.max(0, stage.scrollTop / max)) : 0;
    };

    if (reduced) {
      const alt = reducedKeyframes(spec);
      if (!alt || scrollDriven) return; // static: the page simply shows its final state
      els.forEach((el) => el.animate(alt.frames, { duration: alt.durationMs, easing: "ease", fill: "both" }));
      return;
    }

    if (useEditor && editorSpec) {
      // The editor's own emitter: one rule per element so the stagger rides in each delay.
      const css = els
        .map((el, i) => {
          el.setAttribute("data-xlab", String(i));
          const depth = parallax ? 0.4 + i * 0.6 : 1;
          const s = {
            ...editorSpec,
            delayMs: (editorSpec.delayMs ?? 0) + i * spec.staggerMs,
            custom: parallax
              ? editorSpec.custom?.map((tr) => ({ ...tr, keys: tr.keys.map((k) => ({ ...k, value: typeof k.value === "number" ? k.value * depth : k.value })) }))
              : editorSpec.custom,
          };
          return motionForceCss(s, `[data-xlab="${i}"]`, `xlab-${run}-${i}`);
        })
        .join("");
      const style = document.createElement("style");
      style.textContent = css;
      document.head.appendChild(style);
      styleRef.current = style;
      void stage.offsetWidth; // restart the animation from its first frame
      if (scrollDriven) {
        stage.style.setProperty("--mo-p", String(progress()));
        stage.setAttribute("data-mo-force", "scrub");
      } else {
        stage.setAttribute("data-mo-force", "play");
      }
      return;
    }

    const frames = toKeyframes(spec);
    els.forEach((el, i) => {
      const depth = parallax ? 0.4 + i * 0.6 : 1;
      const f = parallax
        ? frames.map((k) => ({ ...k, transform: String(k.transform ?? "none").replace(/(-?[\d.]+)px/g, (_, n) => `${Number(n) * depth}px`) }))
        : frames;
      const anim = el.animate(f, {
        duration: spec.durationMs, delay: spec.delayMs + i * spec.staggerMs, easing: spec.easing, fill: "both",
        iterations: spec.trigger === "loop" ? Infinity : 1,
        direction: spec.trigger === "loop" && spec.behaviour.reverse ? "alternate" : "normal",
      });
      if (scrollDriven) {
        anim.pause();
        anim.currentTime = progress() * spec.durationMs;
      }
    });
  }, [spec, editorSpec, useEditor, reduced, scrollDriven, parallax, run]);

  useEffect(() => {
    play();
    return () => { styleRef.current?.remove(); styleRef.current = null; };
  }, [play]);

  // Scroll-driven effects follow the stage's own scroll position.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !scrollDriven || reduced) return;
    const onScroll = () => {
      const max = stage.scrollHeight - stage.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, stage.scrollTop / max)) : 0;
      if (useEditor) stage.style.setProperty("--mo-p", String(p));
      else stage.querySelectorAll<HTMLElement>("[data-mo]").forEach((el) => el.getAnimations().forEach((a) => { a.currentTime = p * spec.durationMs; }));
    };
    stage.addEventListener("scroll", onScroll, { passive: true });
    return () => stage.removeEventListener("scroll", onScroll);
  }, [scrollDriven, reduced, useEditor, spec.durationMs]);

  const subject =
    kind === "letters" ? <Headline aria-label={WORD}>{WORD.split("").map((ch, i) => <Letter key={i} data-mo aria-hidden>{ch}</Letter>)}</Headline>
    : kind === "children" ? <Tiles>{Array.from({ length: 6 }, (_, i) => <Tile key={i} data-mo />)}</Tiles>
    : kind === "layers" ? <>{[0, 1, 2].map((z) => <Layer key={z} $z={z} data-mo />)}</>
    : <Block data-mo>{effect.name}</Block>;

  const slider = (label: string, key: keyof LabTuning, min: number, max: number, step: number, unit: string, enabled = true) => (
    <Field>
      <Row><Label>{label}</Label><Grow /><FieldHint>{enabled ? `${tuning[key]}${unit}` : "not used"}</FieldHint></Row>
      <Range
        type="range" min={min} max={max} step={step} value={Number(tuning[key])} disabled={!enabled} aria-label={label}
        onChange={(e) => setTuning((tn) => ({ ...tn, [key]: Number(e.target.value) }))}
      />
    </Field>
  );

  const purpose = MOTION_PURPOSES.find((p) => p.id === effect.purpose);
  const curveNote = useEditor && !scrollDriven && tuning.easing !== "linear" ? ` The editor’s curves are named, so this easing plays as ${editorCurve(tuning.easing) === "easeInOut" ? "ease-in-out" : "ease-out"} there.` : "";

  return (
      <Stack>
        <Card>
          <Row>
            <H2>{effect.id} · {effect.name}</H2>
            <Tag $c="cyan">{purpose?.name ?? effect.purpose}</Tag>
            <Tag $c="pink">{effect.driver}-driven</Tag>
            <Grow />
            <SubtleButton type="button" onClick={() => setRun((n) => n + 1)} style={{ padding: "0.45rem 1rem", fontSize: "0.8rem" }}>Replay</SubtleButton>
          </Row>
          <Hint>{purpose?.summary} {scrollDriven ? "Scroll inside the stage to drive it." : ""}</Hint>
          <Stage ref={stageRef} $scroll={scrollDriven} tabIndex={scrollDriven ? 0 : undefined} aria-label="Preview stage">
            {scrollDriven ? <Tall><Sticky>{subject}</Sticky></Tall> : <Center>{subject}</Center>}
          </Stage>
          <Row>
            <PillBar
              segments={[{ key: "exact", label: "Exact" }, { key: "editor", label: "As the editor plays it" }]}
              active={useEditor ? "editor" : "exact"} onChange={(k) => setMode(k as "exact" | "editor")} accent={rgb.violet} ariaLabel="Renderer" kind="choice" dense
            />
            <Grow />
            <Lightswitch on={reduced} onChange={setReduced} title="Reduced motion" ariaLabel="Preview with reduced motion" />
            <FieldHint>Reduced motion</FieldHint>
          </Row>
          <FieldHint>
            {editorSpec
              ? effect.editorPreset
                ? `The page editor already plays this as its “${effect.editorPreset}” preset.`
                : "The page editor can play this from custom tracks; it has no named preset for it yet."
              : "The page editor cannot play this yet: it has no track for this property. Shown with the exact renderer only."}
            {curveNote}
            {reduced ? ` With reduced motion this effect is ${spec.accessibility.reducedMotion === "static" ? "shown still, in its final state" : spec.accessibility.reducedMotion}.` : ""}
          </FieldHint>
        </Card>

        <Card>
          <H2>Controls</H2>
          <Sliders>
            {slider("Duration", "durationMs", D.durationMs.min, D.durationMs.max, 50, " ms", !scrollDriven)}
            {slider("Distance", "distancePx", D.distancePx.min, D.distancePx.max, 4, " px", effect.uses.distance)}
            {slider("Stagger", "staggerMs", D.staggerMs.min, D.staggerMs.max, 4, " ms", effect.uses.stagger)}
            {slider("Delay", "delayMs", 0, 1500, 50, " ms", !scrollDriven)}
            <Field>
              <Label>Easing</Label>
              <Select value={tuning.easing} disabled={scrollDriven} aria-label="Easing" onChange={(e) => setTuning((tn) => ({ ...tn, easing: e.target.value }))}>
                {EASINGS.map((e) => <option key={e.id} value={e.css}>{e.name}</option>)}
              </Select>
            </Field>
          </Sliders>
          <Row>
            <CopyButton label="Copy motion configuration" text={() => JSON.stringify({ effect: effect.id, name: effect.name, ...spec }, null, 2)} />
            {editorSpec && <CopyButton label="Copy as editor motion" text={() => JSON.stringify(editorSpec, null, 2)} />}
          </Row>
        </Card>
      </Stack>
  );
}
