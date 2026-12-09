"use client";

import { useState } from "react";
import { AwKnob, AwMutedLine, AwPreviewBar, AwPreviewText, AwToggle, AwWrap } from "./AdminWizard.styles";
import { Highlight } from "./shared";

export function AdminWizardDemo() {
  const [preview, setPreview] = useState(true);
  return (
    <AwWrap>
      <AwMutedLine>Tenant: Acme Studio · setting up payments on their behalf</AwMutedLine>
      <Highlight label="Preview Toggle">
        <AwPreviewBar $on={preview}>
          <AwPreviewText>{preview ? "Preview · test mode" : "LIVE · real provisioning"}</AwPreviewText>
          <AwToggle type="button" $on={preview} onClick={() => setPreview((p) => !p)} aria-pressed={preview}>
            <AwKnob $on={preview} />
            {preview ? "PREVIEW" : "LIVE"}
          </AwToggle>
        </AwPreviewBar>
      </Highlight>
      <AwMutedLine style={{ opacity: 0.65 }}>
        {preview
          ? "Auto-filled fixtures · runs the whole pipeline in test — no real money."
          : "Creates a real managed account for the tenant."}
      </AwMutedLine>
    </AwWrap>
  );
}
