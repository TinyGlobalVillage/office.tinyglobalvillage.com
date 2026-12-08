"use client";

import { ScrollBox } from "./Scrollbar.styles";
import { Highlight } from "./shared";
import { DrawerCaption, DrawerWrap } from "./shared.styles";

export function ScrollbarDemo() {
  const lines = [
    "// scroll me — pink accent thumb, rounded pill",
    "// thin rail, transparent track (dark mode)",
    "const surface = styled.div`",
    "  overflow: auto;",
    "  ${sandboxScrollbar}",
    "`;",
    "",
    "// same mixin flips to tinted track in light mode",
    "// via [data-theme=\"light\"] & selector",
    "",
    "function loremScroll() {",
    "  return Array.from({ length: 20 }, (_, i) =>",
    "    `line ${i + 1}: the quick brown fox jumps`,",
    "  ).join('\\n');",
    "}",
    "",
    "// keep scrolling — thumb auto-sizes to content",
    "// hover the thumb to intensify the pink glow",
    "// never global — always per-element on TGV surfaces",
  ];
  return (
    <DrawerWrap>
      <Highlight label="Scrollbar">
        <ScrollBox>
          {lines.map((l, i) => (
            <div key={i}>{l || "\u00a0"}</div>
          ))}
        </ScrollBox>
      </Highlight>
      <DrawerCaption>Pink accent thumb on transparent rail (dark) / tinted rail (light). Per-element, never global.</DrawerCaption>
    </DrawerWrap>
  );
}
