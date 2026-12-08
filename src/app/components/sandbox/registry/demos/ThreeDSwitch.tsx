"use client";

import { useState } from "react";
import ThreeDSwitch from "@tgv/module-component-library/components/ui/ThreeDSwitch";
import { LsExpandLabel, LsHighlightRow, LsWrap } from "./ThreeDSwitch.styles";
import { Highlight, LightswitchSwitch } from "./shared";
import { MutedLabel, MutedRow } from "./shared.styles";

export function ThreeDSwitchDemo() {
  const [sky, setSky] = useState(false);
  const [edit, setEdit] = useState(true);
  return (
    <LsWrap>
      <MutedRow>
        <MutedLabel>Sky mode</MutedLabel>
        <ThreeDSwitch on={sky} onChange={setSky} label="Sky mode" />
      </MutedRow>
      <Highlight label="3D-Switch">
        <LsHighlightRow>
          <LsExpandLabel>Edit mode</LsExpandLabel>
          <ThreeDSwitch on={edit} onChange={setEdit} label="Edit mode" />
        </LsHighlightRow>
      </Highlight>
    </LsWrap>
  );
}

export function LightswitchDemo() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(true);
  const [c, setC] = useState(true);
  return (
    <LsWrap>
      {[
        { label: "Notifications", state: a, set: setA },
        { label: "Sound effects",  state: b, set: setB },
      ].map((r, i) => (
        <MutedRow key={i}>
          <MutedLabel>{r.label}</MutedLabel>
          <LightswitchSwitch on={r.state} onChange={r.set} highlighted={false} />
        </MutedRow>
      ))}
      <Highlight label="Lightswitch">
        <LsHighlightRow>
          <LsExpandLabel>Expand section</LsExpandLabel>
          <LightswitchSwitch on={c} onChange={setC} highlighted />
        </LsHighlightRow>
      </Highlight>
    </LsWrap>
  );
}
