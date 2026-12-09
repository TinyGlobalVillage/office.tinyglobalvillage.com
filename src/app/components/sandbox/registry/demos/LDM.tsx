"use client";

import { useState } from "react";
import { LdmAlertActions, LdmAlertBox, LdmAlertTitle, LdmModeLabel, LdmPreview, LdmStayBtn, LdmSwitchBtn, LdmToggleBtn, LdmWrap } from "./LDM.styles";
import { Highlight } from "./shared";

// ── LDM demo ────────────────────────────────────────────────────
export function LDMDemo() {
  const [dark, setDark] = useState(true);
  const [alert, setAlert] = useState(false);

  return (
    <LdmWrap>
      <LdmPreview $dark={dark}>
        <LdmModeLabel $dark={dark}>
          {dark ? "Dark Mode" : "Light Mode"}
        </LdmModeLabel>
        <Highlight label="LDM">
          <LdmToggleBtn
            onClick={() => { if (dark) setAlert(true); else setDark(true); }}
            $dark={dark}
          >
            {dark ? "🌙" : "☀️"}
          </LdmToggleBtn>
        </Highlight>
      </LdmPreview>
      {alert && (
        <LdmAlertBox>
          <LdmAlertTitle>Dark mode is greener</LdmAlertTitle>
          <LdmAlertActions>
            <LdmStayBtn onClick={() => setAlert(false)}>Stay dark</LdmStayBtn>
            <LdmSwitchBtn onClick={() => { setDark(false); setAlert(false); }}>Switch anyway</LdmSwitchBtn>
          </LdmAlertActions>
        </LdmAlertBox>
      )}
    </LdmWrap>
  );
}
