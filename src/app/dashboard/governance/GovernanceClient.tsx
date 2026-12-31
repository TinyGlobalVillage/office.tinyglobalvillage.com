"use client";
// Governance — one room for the rules every agent works by: Table of Contents | Doc | Files | Log | Duplicates across the top,
// the lanes beside them. Ratifying in the Log or saving the doc sends the update to every lane. Engine: utils/scripts/governance.
// API: /api/governance. The whole view rides in ?view=, so any section, filter or entry can be shared by link.
import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import PanelPage, { PanelNote } from "@/app/components/PanelPage";
import { usePublishPageView, viewString } from "@/app/lib/pageView";
import { rgb } from "@/app/theme";
import GovDoc from "./GovDoc";
import GovDuplicates from "./GovDuplicates";
import GovFiles, { GovContents } from "./GovFiles";
import GovLanes from "./GovLanes";
import GovLog from "./GovLog";
import { getGov, isBusy, openView, START, type Doc, type Lane, type Log, type Tab, type View } from "./governanceShared";

const Tabs = styled.div`
  flex: 1; min-width: 0; max-width: 680px; --pillbar-rail-radius: 999px; --pillbar-pill-radius: 999px;
  @media (max-width: 860px) { order: 5; flex: 1 0 100%; max-width: none; }
`;
const SLOW = 20_000, FAST = 3_000;

export default function GovernanceClient({ start }: { start: string | null }) {
  const [view, setView] = useState<View>(() => openView(start));
  const [doc, setDoc] = useState<Doc | null>(null);
  const [log, setLog] = useState<Log | null>(null);
  const [lanes, setLanes] = useState<Lane[] | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [sideOpen, setSideOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const publish = usePublishPageView();

  const load = useCallback(async <T,>(what: string, put: (v: T) => void) => {
    try {
      put(await getGov<T>(what));
      setErrors((e) => ({ ...e, [what]: null }));
    } catch (e) {
      setErrors((all) => ({ ...all, [what]: (e as Error).message }));
    }
  }, []);
  const loadDoc = useCallback(() => load<Doc>("doc", setDoc), [load]);
  const loadLog = useCallback(() => load<Log>("log", setLog), [load]);
  const loadLanes = useCallback(() => load<{ lanes: Lane[] }>("lanes", (j) => setLanes(j.lanes)), [load]);
  const changed = useCallback(async () => { await Promise.all([loadDoc(), loadLog(), loadLanes()]); }, [loadDoc, loadLog, loadLanes]);

  useEffect(() => { void changed(); }, [changed]);
  useEffect(() => { publish(viewString(view, START)); }, [view, publish]);

  // Lanes move on their own: look again quickly while one is being acted on, slowly otherwise, never in a hidden tab.
  const busy = !!lanes?.some(isBusy);
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy) void loadLog(); // what just finished was written in the Log
    wasBusy.current = busy;
    const id = setInterval(() => { if (!document.hidden) void loadLanes(); }, busy ? FAST : SLOW);
    return () => clearInterval(id);
  }, [busy, loadLanes, loadLog]);

  const go = (patch: Partial<View>) => {
    setView((v) => ({ ...v, ...patch }));
    if (patch.tab || patch.file !== undefined) mainRef.current?.scrollTo({ top: 0 });
  };
  const waiting = (log?.counts.review ?? 0) + (log?.counts.held ?? 0);
  const need = <T,>(what: string, v: T | null, draw: (v: T) => React.ReactNode) =>
    v ? draw(v) : errors[what] ? <PanelNote role="alert">{errors[what]}</PanelNote> : <PanelNote>Loading…</PanelNote>;

  return (
    <PanelPage
      title="Governance" accent="gold" sideLabel="Lanes" sideOpen={sideOpen} onSideOpen={setSideOpen} mainRef={mainRef}
      head={(
        <Tabs>
          <PillBar
            ariaLabel="Governance view" accent={rgb.gold} active={view.tab} onChange={(tab) => go({ tab: tab as Tab, at: "" })}
            segments={[{ key: "contents", label: "Table of Contents" }, { key: "doc", label: "Doc" }, { key: "files", label: "Files" }, { key: "log", label: "Log", count: waiting || undefined }, { key: "duplicates", label: "Duplicates" }]}
          />
        </Tabs>
      )}
      side={<GovLanes lanes={lanes} canDecide={!!log?.canDecide} error={errors.lanes ?? null} onChanged={loadLanes} />}
    >
      {view.tab === "contents" && need("doc", doc, (d) => <GovContents doc={d} onOpen={(at) => go({ tab: "doc", at })} />)}
      {view.tab === "doc" && need("doc", doc, (d) => <GovDoc doc={d} at={view.at} onChanged={changed} />)}
      {view.tab === "files" && <GovFiles file={view.file} onOpen={(file) => go({ file })} />}
      {view.tab === "log" && need("log", log, (l) => (
        <GovLog log={l} view={view} lanes={(lanes ?? []).map((x) => x.lane)} sections={doc?.sections ?? []} onView={go} onChanged={changed} />
      ))}
      {view.tab === "duplicates" && <GovDuplicates view={view} onView={go} onRuled={loadLog} />}
    </PanelPage>
  );
}
