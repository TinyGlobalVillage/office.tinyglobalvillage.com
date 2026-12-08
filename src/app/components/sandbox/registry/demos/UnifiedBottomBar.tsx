"use client";

import TgvBalloon from "@tgv/module-component-library/components/tgv-v5/brand/TgvBalloon";
import { UBBDemoCenter, UBBDemoItem, UBBDemoShell } from "./UnifiedBottomBar.styles";

export function UnifiedBottomBarDemo() {
  return (
    <UBBDemoShell>
      <UBBDemoItem>Search</UBBDemoItem>
      <UBBDemoItem>Support</UBBDemoItem>
      <UBBDemoCenter><TgvBalloon size={26} /></UBBDemoCenter>
      <UBBDemoItem>Explore</UBBDemoItem>
      <UBBDemoItem>Cart</UBBDemoItem>
    </UBBDemoShell>
  );
}
