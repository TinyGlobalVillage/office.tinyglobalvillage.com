"use client";

import { useState } from "react";
import { EyeBtnStyled, EyeRowLabel, EyeWrap } from "./EyeIcon.styles";
import { Highlight } from "./shared";
import { MutedLabel, MutedRow } from "./shared.styles";

// ── Eyeball demo ────────────────────────────────────────────────────────
// SVG matches the TGV editor accordion toggle on the editor taskbar. See
// vocab/Eyeball.md. NEVER fall back to emoji.
function EyeballOpenSvg() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M1 12 C4 6 8 4 12 4 C16 4 20 6 23 12 C20 18 16 20 12 20 C8 20 4 18 1 12 Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeballClosedSvg() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 3 L21 21" />
      <path d="M10.7 5.1 C11.1 5.0 11.6 5 12 5 C16 5 20 7 23 12 C22.2 13.3 21.3 14.4 20.3 15.4" />
      <path d="M6.6 6.6 C3.9 8.0 2.1 10.0 1 12 C4 17 8 19 12 19 C13.5 19 15 18.7 16.4 18.1" />
      <path d="M9.9 9.9 A3 3 0 0 0 14.1 14.1" />
    </svg>
  );
}

function EyeBtn({ visible, onChange, highlighted }: { visible: boolean; onChange: (v: boolean) => void; highlighted?: boolean }) {
  return (
    <EyeBtnStyled onClick={() => onChange(!visible)} $visible={visible} $highlighted={highlighted}>
      {visible ? <EyeballOpenSvg /> : <EyeballClosedSvg />}
    </EyeBtnStyled>
  );
}

export function EyeIconDemo() {
  const [show1, setShow1] = useState(true);
  const [show2, setShow2] = useState(false);
  const [show3, setShow3] = useState(true);
  return (
    <EyeWrap>
      {[
        { label: "Header block", state: show1, set: setShow1 },
        { label: "Sidebar widget", state: show2, set: setShow2 },
      ].map((r, i) => (
        <MutedRow key={i}>
          <MutedLabel>{r.label}</MutedLabel>
          <EyeBtn visible={r.state} onChange={r.set} />
        </MutedRow>
      ))}
      <MutedRow>
        <EyeRowLabel>Footer section</EyeRowLabel>
        <Highlight label="EYE">
          <EyeBtn visible={show3} onChange={setShow3} highlighted />
        </Highlight>
      </MutedRow>
    </EyeWrap>
  );
}
