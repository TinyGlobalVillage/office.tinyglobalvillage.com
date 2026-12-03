"use client";
// P4 — the interaction lab. One small demo per driver: scroll, pointer,
// gesture, time, state and sequence. Each works from the keyboard and each
// stands still for a visitor who asked for reduced motion.
import { useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { INTERACTION_DRIVERS, type MotionDriver } from "@tgv/module-page-editor/editor/experience/index";
import { PillButton, SubtleButton } from "@/app/styled";
import { colors, rgb, t } from "@/app/theme";
import { Card, FieldHint, Grow, H2, Hint, Row, Tag } from "../labUi";

const Grid = styled.div`display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));`;
const Stage = styled.div`
  position: relative; height: 190px; border-radius: 10px; border: 1px solid ${t("borderStrong")}; background: ${t("surfaceAlt")}; overflow: hidden;
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: 2px; }
`;
const Dot = styled.div`width: 64px; height: 64px; border-radius: 16px; background: linear-gradient(135deg, ${colors.violet}, ${colors.pink});`;
const Fill = styled.div`position: absolute; inset: 0; display: grid; place-items: center;`;
const Bar = styled.div`position: sticky; top: 0; height: 4px; background: ${colors.violet}; transform-origin: left; z-index: 1;`;
const pulse = keyframes`from { transform: scale(1); opacity: 0.75; } to { transform: scale(1.18); opacity: 1; }`;
const Breath = styled(Dot)<{ $on: boolean }>`
  border-radius: 50%; animation: ${pulse} 2.6s ease-in-out infinite alternate; animation-play-state: ${(p) => (p.$on ? "running" : "paused")};
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
const Chip = styled.div<{ $show: boolean }>`
  height: 46px; border-radius: 10px; background: rgba(${rgb.cyan}, 0.25); display: grid; place-items: center; font-size: 12px; font-weight: 700;
  opacity: ${(p) => (p.$show ? 1 : 0.15)}; transform: scale(${(p) => (p.$show ? 1 : 0.9)}); transition: opacity 0.25s, transform 0.25s;
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
const Step = styled.div<{ $on: boolean }>`
  flex: 1; height: 6px; border-radius: 3px; background: ${(p) => (p.$on ? colors.violet : t("borderStrong"))}; transition: background 0.3s;
`;

function ScrollDemo() {
  const [p, setP] = useState(0);
  return (
    <Stage
      tabIndex={0} aria-label="Scroll inside this box" style={{ overflowY: "auto" }}
      onScroll={(e) => { const el = e.currentTarget; setP(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)); }}
    >
      <Bar style={{ transform: `scaleX(${p})` }} />
      <div style={{ height: 620 }}>
        <div style={{ position: "sticky", top: 4, height: 184, display: "grid", placeItems: "center" }}>
          <Dot style={{ transform: `scale(${0.6 + p * 0.9}) rotate(${p * 180}deg)`, opacity: 0.4 + p * 0.6 }} />
        </div>
      </div>
    </Stage>
  );
}

function PointerDemo() {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const move = (dx: number, dy: number) => setPos((q) => ({ x: Math.min(100, Math.max(0, q.x + dx)), y: Math.min(100, Math.max(0, q.y + dy)) }));
  return (
    <Stage
      tabIndex={0} aria-label="Move the pointer here, or use the arrow keys"
      style={{ background: `radial-gradient(160px circle at ${pos.x}% ${pos.y}%, rgba(${rgb.violet}, 0.55), transparent 70%), var(--t-surfaceAlt)` }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      onKeyDown={(e) => {
        const step = 6;
        if (e.key === "ArrowLeft") move(-step, 0); else if (e.key === "ArrowRight") move(step, 0);
        else if (e.key === "ArrowUp") move(0, -step); else if (e.key === "ArrowDown") move(0, step); else return;
        e.preventDefault();
      }}
    >
      <Fill><FieldHint>Light follows the pointer</FieldHint></Fill>
    </Stage>
  );
}

function GestureDemo() {
  const [x, setX] = useState(0);
  const drag = useRef<{ start: number; from: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const clamp = (v: number) => Math.min(110, Math.max(-110, v));
  return (
    <Stage aria-label="Drag the square">
      <Fill>
        <Dot
          role="slider" tabIndex={0} aria-label="Draggable square" aria-valuemin={-110} aria-valuemax={110} aria-valuenow={Math.round(x)}
          style={{ transform: `translateX(${x}px) rotate(${x / 6}deg)`, cursor: "grab", touchAction: "none", transition: dragging ? "none" : "transform 0.35s cubic-bezier(.16,1,.3,1)" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { start: e.clientX, from: x }; setDragging(true); }}
          onPointerMove={(e) => { if (drag.current) setX(clamp(drag.current.from + e.clientX - drag.current.start)); }}
          onPointerUp={() => { drag.current = null; setDragging(false); setX(0); }}
          onPointerCancel={() => { drag.current = null; setDragging(false); setX(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setX((v) => clamp(v - 20)); else if (e.key === "ArrowRight") setX((v) => clamp(v + 20));
            else if (e.key === "Home" || e.key === "Escape") setX(0); else return;
            e.preventDefault();
          }}
        />
      </Fill>
    </Stage>
  );
}

function TimeDemo() {
  const [on, setOn] = useState(true);
  return (
    <>
      <Stage aria-label="A shape that breathes on its own clock"><Fill><Breath $on={on} /></Fill></Stage>
      <Row><SubtleButton type="button" onClick={() => setOn((v) => !v)} style={{ padding: "0.35rem 0.9rem", fontSize: "0.75rem" }}>{on ? "Pause" : "Play"}</SubtleButton></Row>
    </>
  );
}

const KINDS = ["all", "film", "still", "text"] as const;
const ITEMS: { name: string; kind: (typeof KINDS)[number] }[] = [
  { name: "Arrival", kind: "film" }, { name: "Detail", kind: "still" }, { name: "Quote", kind: "text" },
  { name: "Threshold", kind: "film" }, { name: "Portrait", kind: "still" }, { name: "Closing", kind: "text" },
];

function StateDemo() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("all");
  return (
    <>
      <Stage aria-label="Tiles filtered by the chosen kind" style={{ padding: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {ITEMS.map((it) => <Chip key={it.name} $show={kind === "all" || it.kind === kind}>{it.name}</Chip>)}
        </div>
      </Stage>
      <Row>
        {KINDS.map((k) => <PillButton key={k} type="button" $color="violet" $active={kind === k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</PillButton>)}
      </Row>
    </>
  );
}

const STEPS = ["Arrive", "Cross the threshold", "See it differently"];

function SequenceDemo() {
  const [i, setI] = useState(0);
  return (
    <>
      <Stage aria-live="polite" aria-label={`Step ${i + 1} of ${STEPS.length}: ${STEPS[i]}`}>
        <Fill style={{ gap: 14, padding: 20, alignContent: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{STEPS[i]}</div>
          <div style={{ display: "flex", gap: 6, width: "70%" }}>{STEPS.map((s, j) => <Step key={s} $on={j <= i} />)}</div>
        </Fill>
      </Stage>
      <Row>
        <SubtleButton type="button" disabled={i === 0} onClick={() => setI((v) => v - 1)} style={{ padding: "0.35rem 0.9rem", fontSize: "0.75rem" }}>Back</SubtleButton>
        <SubtleButton type="button" disabled={i === STEPS.length - 1} onClick={() => setI((v) => v + 1)} style={{ padding: "0.35rem 0.9rem", fontSize: "0.75rem" }}>Next</SubtleButton>
      </Row>
    </>
  );
}

const DEMO: Record<MotionDriver, () => React.ReactNode> = {
  scroll: () => <ScrollDemo />, pointer: () => <PointerDemo />, gesture: () => <GestureDemo />,
  time: () => <TimeDemo />, state: () => <StateDemo />, sequence: () => <SequenceDemo />,
};

export default function InteractionLab() {
  return (
    <Grid>
      {INTERACTION_DRIVERS.map((d) => (
        <Card key={d.id}>
          <Row><H2>{d.name}</H2><Grow /><Tag>{d.id}</Tag></Row>
          <Hint>{d.summary} For example: {d.examples.join(", ")}.</Hint>
          {DEMO[d.id]()}
        </Card>
      ))}
    </Grid>
  );
}
