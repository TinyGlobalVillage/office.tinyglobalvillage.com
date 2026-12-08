"use client";

import { DTogDivider, DTogPanel, DTogRow, DTogTab, DTogTabLabel, DTogTabRight, DTogTabRow, RsdBodyRow, RsdCenterPane, RsdCol, RsdFilePanel, RsdHeaderLeft, RsdHeaderRight, RsdHeaderRow, RsdHeaderRsd, RsdHoverDTog, RsdLine, RsdRow, RsdStackFrame } from "./DTog.styles";
import { Highlight } from "./shared";
import { DrawerCaption, DrawerWrap } from "./shared.styles";

function DTogGripDemoSvg() {
  return (
    <svg width="14" height="30" viewBox="0 0 14 30" fill="currentColor" aria-hidden="true">
      <polygon points="7,0.5 2.5,5 11.5,5" />
      <rect x="1" y="8.5" width="12" height="2" rx="1" />
      <rect x="1" y="13" width="12" height="2" rx="1" />
      <rect x="1" y="17.5" width="12" height="2" rx="1" />
      <polygon points="7,29.5 2.5,25 11.5,25" />
    </svg>
  );
}

function ExpandIconDemoSvg({ side }: { side: "left" | "right" }) {
  const pts = side === "left" ? "17,8 17,18 22,13" : "7,8 7,18 2,13";
  const barX = side === "left" ? 2 : 11;
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="2" y="4" width="20" height="2" rx="1" />
      <rect x={barX} y="10" width="11" height="2" rx="1" />
      <rect x={barX} y="14" width="11" height="2" rx="1" />
      <rect x="2" y="20" width="20" height="2" rx="1" />
      <polygon points={pts} />
    </svg>
  );
}

export function DTogDemo() {
  return (
    <DrawerWrap>
      <Highlight label="DTog">
        <DTogRow>
          <DTogPanel>Files</DTogPanel>
          <DTogDivider aria-label="Drag to resize">
            <DTogGripDemoSvg />
          </DTogDivider>
          <DTogPanel>Preview</DTogPanel>
        </DTogRow>
      </Highlight>
      <DrawerCaption>Neon SVG grip (3 bars + up/down triangles) dead-center — inherits accent via currentColor, glows on hover.</DrawerCaption>
      <DTogTabRow>
        <DTogTab><ExpandIconDemoSvg side="left" /></DTogTab>
        <DTogTabLabel>collapsed — left</DTogTabLabel>
        <DTogTabLabel style={{ marginLeft: "auto" }}>collapsed — right</DTogTabLabel>
        <DTogTabRight><ExpandIconDemoSvg side="right" /></DTogTabRight>
      </DTogTabRow>
      <DrawerCaption>Snapped panel tabs use the same SVG language — bars + a neon arrow pointing back INTO the panel. No emoji, ever.</DrawerCaption>
    </DrawerWrap>
  );
}

export function RSDDemo() {
  return (
    <DrawerWrap>
      <Highlight label="RSD">
        <RsdRow>
          <RsdCol>Left</RsdCol>
          <RsdLine />
          <RsdCol>Right</RsdCol>
        </RsdRow>
      </Highlight>
      <DrawerCaption>
        Simple two-column row — the 1px neon rail between the columns IS the RSD. No glow, no animation; purely structural.
      </DrawerCaption>

      <Highlight label="RSD + DTog — sandbox convention">
        <RsdStackFrame>
          <RsdHeaderRow>
            <RsdHeaderLeft>Menu</RsdHeaderLeft>
            <RsdHeaderRsd />
            <RsdHeaderRight>Summary · Preview controls</RsdHeaderRight>
          </RsdHeaderRow>
          <RsdBodyRow>
            <RsdFilePanel>File list</RsdFilePanel>
            <RsdHoverDTog aria-label="Drag to resize">
              <DTogGripDemoSvg />
            </RsdHoverDTog>
            <RsdCenterPane>Preview pane</RsdCenterPane>
          </RsdBodyRow>
        </RsdStackFrame>
      </Highlight>
      <DrawerCaption>
        Mirrors the Sandbox modal: <b>Menu</b> column sits under the Header's left block; the <b>Summary/Preview controls</b> live to the right of the RSD. Below, the <b>File list</b> ↔ <b>Preview pane</b> split is drawn by the DTog. The RSD sits at the DTog's OUTSIDE hairline AND inherits its color — so the pink line is one continuous stroke from the top of the header straight down through the body split. <b>Hover the DTog</b> to see all four hairlines light up together while the outside edge stays unbroken.
      </DrawerCaption>
    </DrawerWrap>
  );
}
