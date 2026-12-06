"use client";
// t326 P6 — draw one stored wizard slide inside a code-built wizard, scaled to the space it
// is given (the slide is authored at the 1426px editor artboard). Same LayerRenderer path the
// Wizards board uses.
import { useEffect, useRef, useState } from "react";
import type { WizardStep } from "@tgv/module-wizards";
import { slideSectionId } from "@tgv/module-wizards/slides";
import LayerRenderer from "@tgv/module-page-editor/editor/renderer/LayerRenderer";
import type { LayersFrame } from "@tgv/module-component-library/types/editor/LayerNodeType";

const CANVAS_W = 1426;
const CANVAS_H = 800;

export default function WizardSlideView({ step }: { step: WizardStep }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const doc = step.doc;
  if (!doc?.layers?.length) return null;
  const zoom = w ? w / CANVAS_W : 0;
  const frame: LayersFrame = doc.frame ?? { desktop: { h: CANVAS_H } };
  return (
    <div ref={box} style={{ width: "100%", height: zoom ? CANVAS_H * zoom : 0, overflow: "hidden", borderRadius: "0.5rem" }}>
      {zoom ? (
        <div style={{ width: CANVAS_W, transform: `scale(${zoom})`, transformOrigin: "0 0", pointerEvents: "none" }}>
          <LayerRenderer sectionId={slideSectionId(step.key)} layers={doc.layers} frame={frame} bp="desktop" />
        </div>
      ) : null}
    </div>
  );
}
