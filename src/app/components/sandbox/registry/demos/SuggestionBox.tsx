"use client";

import { useState } from "react";
import { rgb } from "../../../../theme";
import { SbCta, SbDashedBox, SbFooter, SbLine, SbLines, SbModalPreview, SbModalTitle, SbSendBadge, SbWrap } from "./SuggestionBox.styles";
import { Highlight } from "./shared";
import { PINK_RGB } from "./shared.styles";

// ── SuggestionBox demo ──────────────────────────────────────────────────
export function SuggestionBoxDemo() {
  const [open, setOpen] = useState(false);
  return (
    <SbWrap>
      <SbDashedBox $open={open}>
        <Highlight label="tile">
          <SbCta onClick={() => setOpen((v) => !v)}>
            {open ? "Close" : "Make a suggestion"}
          </SbCta>
        </Highlight>
      </SbDashedBox>
      {open && (
        <SbModalPreview>
          <SbModalTitle>SuggestionBox Modal</SbModalTitle>
          <SbLines>
            <SbLine $color={`rgba(${PINK_RGB},0.15)`} $width="80%" />
            <SbLine $color={`rgba(${rgb.cyan},0.15)`} $width="100%" />
            <SbLine $color={`rgba(${rgb.cyan},0.1)`} $width="60%" />
          </SbLines>
          <SbFooter>
            <SbSendBadge>Send to admin</SbSendBadge>
          </SbFooter>
        </SbModalPreview>
      )}
    </SbWrap>
  );
}
