"use client";

import { useState, useEffect } from "react";
import GPG from "@tgv/module-component-library/components/ui/GPG";
import { AcrGrid, AcrTile, AcrViewportLabel, DemoCol, EclFill, EclInput, EclResetBtn, EclRow, EclSectionLabel, EclToggleLabel, EclToggleRow, EclTrackBar, EclWrap, GpgTile, GpgTileNum, MutedNote, RrtHint, RrtLabel, RrtList, RrtRow, RrtTag } from "./GPG.styles";
import { Highlight, LightswitchSwitch } from "./shared";

// ── GPG demo — the library component IS the canon now (2026-07-09); this
//    demo consumes it instead of re-implementing the hook/grid/pager.
export function GPGDemo() {
  const items = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <DemoCol>
      <Highlight label="GPG (library canon)">
        <div style={{ width: "100%", ["--gpg-accent" as string]: "#ff4ecb" }}>
          <GPG
            items={items}
            keyFor={(n) => n}
            renderItem={(n) => (
              <GpgTile>
                <GpgTileNum>{n}</GpgTileNum>
              </GpgTile>
            )}
          />
        </div>
      </Highlight>
      <MutedNote>Resize the window — cols switch at 600/900/1200; pager only when total &gt; pageSize.</MutedNote>
    </DemoCol>
  );
}

// ── ACR demo ────────────────────────────────────────────────────────────
export function ACRDemo() {
  const [cols, setCols] = useState(3);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 600) setCols(1);
      else if (w < 900) setCols(2);
      else if (w < 1200) setCols(3);
      else setCols(5);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <Highlight label="ACR">
      <DemoCol>
        <AcrViewportLabel>
          viewport → <b>{cols === 1 ? "GPG (mobile)" : `TPG ${cols}-col`}</b>
        </AcrViewportLabel>
        <AcrGrid $cols={cols}>
          {Array.from({ length: cols }).map((_, i) => (
            <AcrTile key={i} />
          ))}
        </AcrGrid>
        <MutedNote>Resize the window — cols switch at 600/900/1200.</MutedNote>
      </DemoCol>
    </Highlight>
  );
}

export function RRTDemo() {
  const items = [
    { key: "r1", label: "Saved chart", isNew: false },
    { key: "r2", label: "Transit report", isNew: true },
    { key: "r3", label: "Profile export", isNew: true },
    { key: "r4", label: "Archived session", isNew: false },
  ];
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const markSeen = (key: string) =>
    setSeen((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  const newCount = items.filter((i) => i.isNew && !seen.has(i.key)).length;
  return (
    <DemoCol>
      <Highlight label="RRT">
        <RrtList>
          {items.map((it) => {
            const showTag = it.isNew && !seen.has(it.key);
            return (
              <RrtRow
                key={it.key}
                onClick={() => {
                  if (showTag) markSeen(it.key);
                }}
              >
                <RrtLabel>{it.label}</RrtLabel>
                {showTag && <RrtTag aria-label="New entry">NEW</RrtTag>}
              </RrtRow>
            );
          })}
        </RrtList>
      </Highlight>
      <RrtHint>
        {newCount > 0
          ? `Click a row with a NEW tag to dismiss it (${newCount} left).`
          : "All receipts consumed — refresh the page to reset this demo."}
      </RrtHint>
    </DemoCol>
  );
}

// ── ECL demo ────────────────────────────────────────────────────────────
export function ECLDemo() {
  const [expanded, setExpanded] = useState(true);
  return (
    <EclWrap>
      <EclRow>
        <EclSectionLabel>Zoom</EclSectionLabel>
        <EclTrackBar>
          <EclFill $pct={expanded ? "55%" : "0%"} />
        </EclTrackBar>
        {expanded && (
          <>
            <EclResetBtn>↺</EclResetBtn>
            <EclInput defaultValue="1.0" />
          </>
        )}
        <Highlight label="ECL">
          <EclToggleRow>
            <EclToggleLabel>{expanded ? "Collapse" : "Expand"}</EclToggleLabel>
            <LightswitchSwitch on={expanded} onChange={setExpanded} highlighted />
          </EclToggleRow>
        </Highlight>
      </EclRow>
      <MutedNote>Toggling ECL hides only the controls (↺ + input), not the row or label.</MutedNote>
    </EclWrap>
  );
}
