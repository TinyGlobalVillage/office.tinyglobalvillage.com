"use client";

import { useState } from "react";
import { RstActiveFill, RstHighlightBtn, RstLabel, RstMonoVal, RstMutedResetBtn, RstRow, RstWrap, SrtLabel, SrtMutedFill, SrtMutedRow, SrtMutedTrack, SrtMutedVal, SrtResetBtn, SrtRow, SrtSlider, SrtValueInput, SrtWrap } from "./SRT.styles";
import { Highlight, LightswitchSwitch } from "./shared";

// ── SRT demo ────────────────────────────────────────────────────────────
export function SRTDemo() {
  const [v, setV] = useState(1);
  return (
    <SrtWrap>
      <Highlight label="SRT">
        <SrtRow>
          <SrtLabel $active>Zoom</SrtLabel>
          <SrtSlider
            type="range" min={0.5} max={2} step={0.05} value={v}
            onChange={(e) => setV(Number(e.target.value))}
          />
          <SrtResetBtn onClick={() => setV(1)}>↺</SrtResetBtn>
          <SrtValueInput
            value={v.toFixed(2)}
            onChange={(e) => { const n = Number(e.target.value); if (!Number.isNaN(n)) setV(n); }}
          />
          <LightswitchSwitch on={true} onChange={() => {}} highlighted={false} />
        </SrtRow>
      </Highlight>
      {["X-Axis", "Y-Axis"].map((lbl) => (
        <SrtMutedRow key={lbl}>
          <SrtLabel>{lbl}</SrtLabel>
          <SrtMutedTrack>
            <SrtMutedFill $pct="50%" />
          </SrtMutedTrack>
          <SrtMutedVal>0.00</SrtMutedVal>
        </SrtMutedRow>
      ))}
    </SrtWrap>
  );
}

// ── Reset Button demo ───────────────────────────────────────────────────
export function ResetBtnDemo() {
  const [v, setV] = useState(1.35);
  return (
    <RstWrap>
      {[
        { label: "X-Axis" },
        { label: "Y-Axis" },
      ].map((r) => (
        <RstRow key={r.label}>
          <RstLabel>{r.label}</RstLabel>
          <SrtMutedTrack>
            <SrtMutedFill $pct="50%" />
          </SrtMutedTrack>
          <RstMutedResetBtn>↺</RstMutedResetBtn>
        </RstRow>
      ))}
      <RstRow>
        <RstLabel $active>Zoom</RstLabel>
        <SrtMutedTrack>
          <RstActiveFill $pct={`${(v / 2) * 100}%`} />
        </SrtMutedTrack>
        <Highlight label="RESET">
          <RstHighlightBtn onClick={() => setV(1)}>↺</RstHighlightBtn>
        </Highlight>
        <RstMonoVal>{v.toFixed(2)}</RstMonoVal>
      </RstRow>
    </RstWrap>
  );
}
