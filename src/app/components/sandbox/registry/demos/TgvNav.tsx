"use client";

import { useState } from "react";
import { colors } from "../../../../theme";
import TgvBalloon from "@tgv/module-component-library/components/tgv-v5/brand/TgvBalloon";
import { TgvNavDemoBar, TgvNavDemoItem, TgvNavDemoMenu, TgvNavDemoTab, TgvNavDemoTrigger, TgvNavDemoWrap } from "./TgvNav.styles";

export function TgvNavDemo() {
  const [open, setOpen] = useState(true);
  return (
    <TgvNavDemoWrap>
      <TgvNavDemoBar>
        <TgvNavDemoTrigger $open={open} onClick={() => setOpen((p) => !p)}>
          <TgvBalloon size={18} />
          <span>Menu</span>
          <span style={{ fontSize: 8 }}>▾</span>
        </TgvNavDemoTrigger>
        <span style={{ fontSize: "0.625rem", color: "var(--t-textFaint)" }}>
          rightSlot: presence · LDM · sign-out
        </span>
      </TgvNavDemoBar>
      <TgvNavDemoTab>▲ Hide Menu ▲</TgvNavDemoTab>
      {open && (
        <TgvNavDemoMenu>
          <TgvNavDemoItem>Dashboard</TgvNavDemoItem>
          <TgvNavDemoItem $accent={colors.gold}>Alerts</TgvNavDemoItem>
          <TgvNavDemoItem $accent={colors.green}>Chats</TgvNavDemoItem>
          <TgvNavDemoItem $accent={colors.cyan}>Utils</TgvNavDemoItem>
        </TgvNavDemoMenu>
      )}
    </TgvNavDemoWrap>
  );
}
