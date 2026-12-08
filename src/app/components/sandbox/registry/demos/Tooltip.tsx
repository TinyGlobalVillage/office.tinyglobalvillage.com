"use client";

import { useState, useEffect } from "react";
import { TtBubble, TtCaption, TtRow, TtTriggerBtn, TtWrap } from "./Tooltip.styles";
import { Highlight } from "./shared";

export function TooltipDemo() {
  const [hovered, setHovered] = useState(false);
  const accent = "#c4b5fd"; // lavender — change this hex, everything cascades

  useEffect(() => {
    if (!hovered) return;
    const t = setTimeout(() => setHovered(false), 2000);
    return () => clearTimeout(t);
  }, [hovered]);

  return (
    <TtWrap>
      <TtRow>
        <Highlight label="Tooltip">
          <TtTriggerBtn
            $accent={accent}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
          >
            Save
            {hovered && <TtBubble $accent={accent}>Save</TtBubble>}
          </TtTriggerBtn>
        </Highlight>
      </TtRow>
      <TtCaption>Hover or focus. Auto-dismisses after 2 seconds.</TtCaption>
    </TtWrap>
  );
}
