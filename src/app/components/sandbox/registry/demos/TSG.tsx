"use client";

import { useState } from "react";
import { TsgControlBar, TsgPinkLabel, TsgToggleGroup, TsgToggleLabel, TsgWrap } from "./TSG.styles";
import { Highlight, LightswitchSwitch } from "./shared";
import { MutedLabel, MutedRow } from "./shared.styles";

// ── TSG demo ────────────────────────────────────────────────────────────
export function TSGDemo() {
  const [icons, setIcons] = useState(false);
  const [all, setAll] = useState(true);
  return (
    <TsgWrap>
      <Highlight label="TSG">
        <TsgControlBar>
          <TsgToggleGroup>
            <TsgPinkLabel>Labels</TsgPinkLabel>
            <LightswitchSwitch on={icons} onChange={setIcons} highlighted />
            <TsgToggleLabel $active={icons}>Icons</TsgToggleLabel>
          </TsgToggleGroup>
          <TsgToggleGroup>
            <TsgPinkLabel>{all ? "Collapse all" : "Expand all"}</TsgPinkLabel>
            <LightswitchSwitch on={all} onChange={setAll} highlighted />
          </TsgToggleGroup>
        </TsgControlBar>
      </Highlight>
      {["Sessions", "Members", "Payouts"].map((s) => (
        <MutedRow key={s}>
          <MutedLabel>{s}</MutedLabel>
          <LightswitchSwitch on={all} onChange={() => {}} highlighted={false} />
        </MutedRow>
      ))}
    </TsgWrap>
  );
}
