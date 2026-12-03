// The framework's neutral motion spec ↔ what can actually play.
//
//  - `toKeyframes`   neutral spec → Web Animations keyframes: the EXACT
//                    preview, any property, any easing.
//  - `toEditorSpec`  neutral spec → the page editor's MotionSpec (custom
//                    tracks), or null when the editor has no track for one of
//                    the properties (clip-path today — plan P7a). When it is
//                    non-null the lab can render through the editor's own
//                    motionToCss, so the preview is what the editor ships.
import type { MotionEffect, MotionSpecNeutral } from "@tgv/module-page-editor/editor/experience/index";
import type { MotionCurve, MotionSpec, MotionTrack, MotionTrigger } from "@tgv/module-component-library/types/editor/LayerNodeType";

export type LabTuning = { durationMs: number; distancePx: number; staggerMs: number; easing: string; delayMs: number };

type Bag = Record<string, string | number>;

/** Lay the lab's sliders over an effect's default spec. */
export function tuneSpec(effect: MotionEffect, tuning: LabTuning): MotionSpecNeutral {
  const swap = (bag: Bag): Bag => {
    if (!effect.uses.distance) return bag;
    const out: Bag = { ...bag };
    for (const k of ["translateX", "translateY"] as const) {
      const n = parseFloat(String(out[k] ?? ""));
      if (Number.isFinite(n) && n !== 0) out[k] = `${Math.sign(n) * tuning.distancePx}px`;
    }
    return out;
  };
  return {
    ...effect.spec,
    from: swap(effect.spec.from),
    to: swap(effect.spec.to),
    durationMs: tuning.durationMs,
    delayMs: tuning.delayMs,
    staggerMs: effect.uses.stagger ? tuning.staggerMs : 0,
    easing: effect.spec.driver === "scroll" ? "linear" : tuning.easing,
  };
}

function frame(bag: Bag): Keyframe {
  const k: Keyframe = {};
  const tf: string[] = [];
  for (const [prop, v] of Object.entries(bag)) {
    if (prop === "translateX") tf.push(`translateX(${v})`);
    else if (prop === "translateY") tf.push(`translateY(${v})`);
    else if (prop === "scale") tf.push(`scale(${v})`);
    else if (prop === "rotate") tf.push(`rotate(${typeof v === "number" ? `${v}deg` : v})`);
    else (k as Record<string, string | number>)[prop] = v;
  }
  if (tf.length) k.transform = tf.join(" ");
  return k;
}

export function toKeyframes(spec: MotionSpecNeutral): Keyframe[] {
  const from = frame(spec.from);
  const to = frame(spec.to);
  // Both ends name the same properties, so nothing is left to the browser's guess.
  if (from.transform && !to.transform) to.transform = "none";
  if (to.transform && !from.transform) from.transform = "none";
  return [from, to];
}

/** What a visitor who asked for reduced motion gets instead. */
export function reducedKeyframes(spec: MotionSpecNeutral): { frames: Keyframe[]; durationMs: number } | null {
  const mode = spec.accessibility.reducedMotion;
  if (mode === "static") return null;
  if (mode === "fade") return { frames: [{ opacity: 0 }, { opacity: 1 }], durationMs: Math.min(spec.durationMs, 300) };
  return { frames: [{ opacity: Number(spec.from.opacity ?? 0) }, { opacity: Number(spec.to.opacity ?? 1) }], durationMs: Math.round(spec.durationMs * 0.3) };
}

const TRIGGER: Partial<Record<MotionSpecNeutral["trigger"], MotionTrigger>> = {
  "viewport-entry": "enter", load: "enter", hover: "hover", click: "click", scroll: "scroll", loop: "loop",
};

/** The editor's curves are named; a bezier maps to the nearest one. */
export function editorCurve(easing: string): MotionCurve {
  if (easing === "linear") return "linear";
  if (easing.includes(".45,.05,.55,.95")) return "easeInOut";
  return "easeOut";
}

const px = (v: string | number) => (typeof v === "number" ? v : parseFloat(v));

export function toEditorSpec(spec: MotionSpecNeutral): MotionSpec | null {
  const trigger = TRIGGER[spec.trigger];
  if (!trigger) return null;
  const props = new Set([...Object.keys(spec.from), ...Object.keys(spec.to)]);
  const tracks: MotionTrack[] = [];
  const two = (prop: MotionTrack["prop"], a: number, b: number) => tracks.push({ prop, keys: [{ at: 0, value: a }, { at: 1, value: b }] });
  for (const p of props) {
    const a = spec.from[p];
    const b = spec.to[p];
    if (p === "opacity") two("opacity", Number(a ?? 1), Number(b ?? 1));
    else if (p === "translateX") two("x", px(a ?? 0), px(b ?? 0));
    else if (p === "translateY") two("y", px(a ?? 0), px(b ?? 0));
    else if (p === "scale") two("scale", Number(a ?? 1), Number(b ?? 1));
    else if (p === "rotate") two("rotate", px(a ?? 0), px(b ?? 0));
    else if (p === "filter") {
      const blur = (v: string | number | undefined) => /blur\(([\d.]+)px\)/.exec(String(v ?? "blur(0px)"))?.[1];
      const fa = blur(a), fb = blur(b);
      if (fa === undefined || fb === undefined) return null;
      two("blur", Number(fa), Number(fb));
    } else return null;
  }
  if (!tracks.length || tracks.some((t) => t.keys.some((k) => typeof k.value === "number" && !Number.isFinite(k.value)))) return null;
  return {
    preset: "custom", trigger, custom: tracks,
    durationMs: spec.durationMs, delayMs: spec.delayMs, curve: editorCurve(spec.easing),
    iterations: spec.trigger === "loop" ? "infinite" : 1,
    direction: spec.behaviour.reverse && spec.trigger === "loop" ? "alternate" : "normal",
  };
}
