"use client";

import { useState } from "react";
import { DabActions, DabBtn, DabForm, DabInput, DabRow, DabTile } from "./DaB.styles";
import { Highlight } from "./shared";

export function DaBDemo() {
  const [mode, setMode] = useState<"tile" | "form">("tile");
  const [value, setValue] = useState("");
  const accent = "#ff4ecb";
  const accentRgb = "255, 78, 203";
  const confirm = () => {
    setValue("");
    setMode("tile");
  };
  const cancel = () => {
    setValue("");
    setMode("tile");
  };
  return (
    <DabRow>
      <Highlight label="DaB">
        {mode === "tile" ? (
          <DabTile
            $accent={accent}
            $accentRgb={accentRgb}
            onClick={() => setMode("form")}
          >
            <span style={{ fontSize: "1.25rem", lineHeight: 1 }}>+</span>
            Add session
          </DabTile>
        ) : (
          <DabForm $accent={accent} $accentRgb={accentRgb}>
            <DabInput
              autoFocus
              $accent={accent}
              placeholder="Session name…"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && value.trim()) confirm();
                if (e.key === "Escape") cancel();
              }}
            />
            <DabActions>
              <DabBtn $ghost onClick={cancel}>Cancel</DabBtn>
              <DabBtn
                $accent={accent}
                $accentRgb={accentRgb}
                onClick={confirm}
                disabled={!value.trim()}
              >
                Create
              </DabBtn>
            </DabActions>
          </DabForm>
        )}
      </Highlight>
    </DabRow>
  );
}
