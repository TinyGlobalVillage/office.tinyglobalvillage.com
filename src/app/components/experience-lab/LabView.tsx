"use client";
// P4 — the laboratory: live previews of motion, composition, visual language
// and interaction. Which lab and which entry is open rides in the URL.
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import { rgb } from "@/app/theme";
import { Stack } from "./labUi";
import CompositionLab from "./lab/CompositionLab";
import InteractionLab from "./lab/InteractionLab";
import MotionLab from "./lab/MotionLab";
import VisualLanguageLab from "./lab/VisualLanguageLab";

export const LABS = ["motion", "composition", "visual", "interaction"] as const;
export type LabKey = (typeof LABS)[number];

const Bar = styled.div`display: flex;`;

export default function LabView({ lab, pick, onNav }: { lab: LabKey; pick: string; onNav: (patch: { lab?: LabKey; pick?: string }) => void }) {
  return (
    <Stack>
      <Bar>
        <PillBar
          segments={[
            { key: "motion", label: "Motion" }, { key: "composition", label: "Composition" },
            { key: "visual", label: "Visual language" }, { key: "interaction", label: "Interaction" },
          ]}
          active={lab} onChange={(k) => onNav({ lab: k as LabKey, pick: "" })} accent={rgb.violet} ariaLabel="Laboratory"
        />
      </Bar>
      {lab === "motion" && <MotionLab fx={pick} onFx={(id) => onNav({ pick: id })} />}
      {lab === "composition" && <CompositionLab comp={pick} onComp={(id) => onNav({ pick: id })} />}
      {lab === "visual" && <VisualLanguageLab lang={pick} onLang={(id) => onNav({ pick: id })} />}
      {lab === "interaction" && <InteractionLab />}
    </Stack>
  );
}
