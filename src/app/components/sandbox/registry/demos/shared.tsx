"use client";

import { HighlightLabel, HighlightWrap, LsThumb, LsTrack } from "./shared.styles";

export function Highlight({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <HighlightWrap>
      {label && <HighlightLabel>{label}</HighlightLabel>}
      {children}
    </HighlightWrap>
  );
}

// ── Lightswitch demo ────────────────────────────────────────────────────
export function LightswitchSwitch({ on, onChange, highlighted }: { on: boolean; onChange: (v: boolean) => void; highlighted?: boolean }) {
  return (
    <LsTrack onClick={() => onChange(!on)} $on={on} $highlighted={highlighted}>
      <LsThumb $on={on} $highlighted={highlighted} />
    </LsTrack>
  );
}
