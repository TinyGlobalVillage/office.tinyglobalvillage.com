"use client";
// Experience Lab — the Office home of the Experience Design Framework
// (plan: ~/.claude/checklist/experience-design-framework.md, phases P1–P6).
// Libraries of design intelligence a person combines into one recipe, instead
// of picking a finished template. Tabs: Library · Brief · References · Recipe
// · Lab · Evaluate. Data: @tgv/module-page-editor/editor/experience (pure
// data, owned by the page-editor lane). API: /api/experience-lab/*.
// The open tab, item and lab entry ride in ?view= so any state can be shared.
import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import type { ExperienceRecipe } from "@tgv/module-page-editor/editor/experience/index";
import { showNotice } from "@/app/components/dialogService";
import { ExperienceLabIcon } from "@/app/components/icons";
import TopNav from "@/app/components/TopNav";
import { initialPageView, usePublishPageView } from "@/app/lib/pageView";
import { colors, rgb, t } from "@/app/theme";
import BriefView from "./BriefView";
import EvaluateView from "./EvaluateView";
import { errorText, labFetch, type LabStatus } from "./labApi";
import { FieldHint, Grow, Row } from "./labUi";
import LabView, { LABS, type LabKey } from "./LabView";
import LibraryView from "./LibraryView";
import RecipeView from "./RecipeView";
import ReferencesView from "./ReferencesView";

const TABS = ["library", "brief", "references", "recipe", "lab", "evaluate"] as const;
type Tab = (typeof TABS)[number];
type View = { tab: Tab; lib: string; q: string; id: string; lab: LabKey; pick: string };

const Page = styled.div<{ $clearNav: boolean }>`padding: ${(p) => (p.$clearNav ? 84 : 20)}px 24px 64px; display: grid; gap: 16px; max-width: 1280px; margin: 0 auto;`;
const Title = styled.h1`margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.03em; color: ${colors.violet};`;
const Sub = styled.p`margin: 0; font-size: 13px; color: ${t("textMuted")}; max-width: 70ch; line-height: 1.5;`;
const AiBox = styled.div`
  display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px;
  border: 1px solid rgba(${rgb.orange}, 0.35); background: rgba(${rgb.orange}, 0.06);
`;
const AiName = styled.span`font-size: 12.5px; font-weight: 700; color: ${colors.orange};`;

function parseView(raw: string | null): View {
  const p = new URLSearchParams(raw ?? "");
  const tab = p.get("tab") as Tab | null;
  const lab = p.get("lab") as LabKey | null;
  return {
    tab: tab && TABS.includes(tab) ? tab : "library",
    lib: p.get("lib") ?? "narratives", q: p.get("q") ?? "", id: p.get("id") ?? "",
    lab: lab && LABS.includes(lab) ? lab : "motion", pick: p.get("pick") ?? "",
  };
}

function viewString(v: View): string | null {
  const p = new URLSearchParams();
  if (v.tab !== "library") p.set("tab", v.tab);
  if (v.tab === "library") {
    if (v.lib !== "narratives") p.set("lib", v.lib);
    if (v.q) p.set("q", v.q);
  } else if (v.tab === "lab") {
    if (v.lab !== "motion") p.set("lab", v.lab);
    if (v.pick) p.set("pick", v.pick);
  } else if (v.id) p.set("id", v.id);
  return p.toString() || null;
}

export default function ExperienceLabClient() {
  const [view, setView] = useState<View>(() => parseView(null));
  const [status, setStatus] = useState<LabStatus | null>(null);
  const [toggling, setToggling] = useState(false);
  const [seed, setSeed] = useState<{ recipe: ExperienceRecipe; briefId: string | null } | null>(null);
  const publish = usePublishPageView();
  const arrived = useRef(false);
  // Opened on its own (not inside the dashboard modal) the floating top nav sits over the page.
  const [standalone, setStandalone] = useState(false);

  // The link that opened the page decides the first view (read after mount: no window on the server).
  useEffect(() => {
    setView(parseView(initialPageView()));
    arrived.current = true;
    setStandalone(new URLSearchParams(window.location.search).get("embedded") !== "1");
    labFetch<LabStatus>("settings").then(setStatus).catch(() => setStatus(null));
  }, []);

  useEffect(() => {
    if (!arrived.current) return;
    const timer = window.setTimeout(() => publish(viewString(view)), view.q ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [view, publish]);

  const nav = useCallback((patch: Partial<View>) => setView((v) => ({ ...v, ...patch })), []);
  const setId = useCallback((id: string | null) => setView((v) => ({ ...v, id: id ?? "" })), []);
  const clearSeed = useCallback(() => setSeed(null), []);

  const toggleAi = async (on: boolean) => {
    setToggling(true);
    try {
      setStatus(await labFetch<LabStatus>("settings", { method: "PUT", body: JSON.stringify({ aiEnabled: on }) }));
    } catch (e) {
      void showNotice({ title: "Couldn’t change the AI helper", message: errorText(e), intent: "danger" });
    } finally {
      setToggling(false);
    }
  };

  const aiOn = !!status?.settings.aiEnabled && !!status.ai.available;
  const usage = status?.ai.usage30d;

  return (
    <>
      <TopNav />
      <Page $clearNav={standalone}>
        <Row style={{ alignItems: "flex-start" }}>
          <ExperienceLabIcon size={26} style={{ color: colors.violet, marginTop: 2 }} />
          <div style={{ display: "grid", gap: 4 }}>
            <Title>Experience Lab</Title>
            <Sub>Design intelligence instead of finished templates: write a brief, read references through eight lenses, combine one pick from each library into a recipe, try it in the lab, then score the result.</Sub>
          </div>
          <Grow />
          {status && (
            <AiBox>
              <div style={{ display: "grid", gap: 1 }}>
                <AiName>AI helper</AiName>
                <FieldHint>
                  {!status.ai.available
                    ? "No AI key on this server"
                    : status.settings.aiEnabled
                      ? `On · ${usage?.calls ?? 0} draft${usage?.calls === 1 ? "" : "s"} in 30 days`
                      : "Off · no AI calls are made"}
                </FieldHint>
              </div>
              <Lightswitch
                on={status.settings.aiEnabled} onChange={(on) => void toggleAi(on)} disabled={toggling || !status.ai.available}
                title={status.settings.aiEnabled ? "Turn the AI helper off" : "Turn the AI helper on"} ariaLabel="AI helper"
              />
            </AiBox>
          )}
        </Row>

        <PillBar
          segments={[
            { key: "library", label: "Library" }, { key: "brief", label: "Brief" }, { key: "references", label: "References" },
            { key: "recipe", label: "Recipe" }, { key: "lab", label: "Lab" }, { key: "evaluate", label: "Evaluate" },
          ]}
          active={view.tab} onChange={(k) => nav({ tab: k as Tab, id: "" })} accent={rgb.violet} ariaLabel="Experience Lab section"
        />

        {view.tab === "library" && <LibraryView lib={view.lib} q={view.q} onNav={nav} />}
        {view.tab === "brief" && (
          <BriefView
            id={view.id || null} onId={setId} aiOn={aiOn}
            onStartRecipe={(recipe, briefId) => { setSeed({ recipe, briefId }); nav({ tab: "recipe", id: "" }); }}
          />
        )}
        {view.tab === "references" && <ReferencesView id={view.id || null} onId={setId} aiOn={aiOn} />}
        {view.tab === "recipe" && <RecipeView id={view.id || null} onId={setId} seed={seed} onSeedUsed={clearSeed} />}
        {view.tab === "lab" && <LabView lab={view.lab} pick={view.pick} onNav={nav} />}
        {view.tab === "evaluate" && <EvaluateView id={view.id || null} onId={setId} aiOn={aiOn} canCapture={!!status?.capture.available} />}
      </Page>
    </>
  );
}
