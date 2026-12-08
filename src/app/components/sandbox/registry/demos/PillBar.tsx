"use client";

import { useState } from "react";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import { PillBarDemoLabel, PillBarDemoWrap } from "./PillBar.styles";

export function PillBarDemo() {
  const [v1Tab, setV1Tab] = useState("my");
  const [flatTab, setFlatTab] = useState("appointments");
  return (
    <PillBarDemoWrap>
      <div>
        <PillBarDemoLabel>v1 (canon — 3D recessed rail, count chips)</PillBarDemoLabel>
        <PillBar
          segments={[
            { key: "my", label: "My Courses", count: 3 },
            { key: "browse", label: "Browse", count: 12 },
          ]}
          active={v1Tab}
          onChange={setV1Tab}
          ariaLabel="PillBar v1 demo"
        />
      </div>
      <div>
        <PillBarDemoLabel>flat (legacy variant — solid accent fill)</PillBarDemoLabel>
        <PillBar
          variant="flat"
          segments={[
            { key: "appointments", label: "Appointments" },
            { key: "meeting-room", label: "Meeting Room" },
          ]}
          active={flatTab}
          onChange={setFlatTab}
          ariaLabel="PillBar flat demo"
        />
      </div>
    </PillBarDemoWrap>
  );
}
