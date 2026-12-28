"use client";
// System Atlas — one connected view over Code Map symbols, its style tables, public PageModels
// and the existing Office Sandbox registry. Each source remains authoritative until its evidence
// is represented here; this view makes no writes to the maps or to page/component data.
import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SandboxEntry } from "@/app/components/sandbox/registry";
import { Input, PanelSidebar, PanelSidebarItem, PanelSidebarLabel, SubtleButton } from "@/app/styled";
import styled from "styled-components";
import PanelPage, { PanelNote } from "@/app/components/PanelPage";
import { colors, glowRgba, t, type GlowColor } from "@/app/theme";
import CodeMapEntry from "./CodeMapEntry";
import { kindGlow, type Entry, type Facets } from "./codeMapShared";

type AtlasMode = "parts" | "styles" | "consumers" | "retirements";
type StyleRow = { kind: string; name: string; path: string; line?: number | null; summary: string; uses?: number; data: Record<string, unknown> };
type UseRow = { site: string; slug: string; lang: string; pageKind: string; type: string; occurrence: string; section: number };
type UseType = { type: string; occurrences: number; pages: number; sites: number };

let registryPromise: Promise<SandboxEntry[]> | null = null;
const loadSandboxRegistry = () => {
  registryPromise ??= import("@/app/components/sandbox/registry").then((module) => module.REGISTRY as SandboxEntry[]);
  return registryPromise;
};

function catalogId(entry: Entry, registry: SandboxEntry[]) {
  if (entry.kind !== "part") return null;
  // Prefer the canonical catalog id carried by the Sandbox's own mirrored entry. Some older
  // Code Map rows put a child LayerNode id first in `descr`, so the whole description is matched.
  const linked = registry.find((candidate) => candidate.key.startsWith("catalog:") && candidate.summary && entry.descr.includes(candidate.summary));
  if (linked) return linked.key.slice("catalog:".length);
  const explicit = /\bid\s+["']([^"']+)["']/.exec(entry.descr)?.[1];
  return explicit ?? entry.descr.split(" · ")[0]?.trim() ?? null;
}

function SandboxError({ children }: { children: ReactNode }) {
  return <PreviewBoundary>{children}</PreviewBoundary>;
}
class PreviewBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) { return { error: error.message }; }
  render() {
    return this.state.error
      ? <PreviewMessage>Preview unavailable: {this.state.error}</PreviewMessage>
      : this.props.children;
  }
}

const AtlasSide = ({ mode, setMode, facets, mapAt, styleAt, pageCount }: {
  mode: AtlasMode; setMode: (mode: AtlasMode) => void; facets: Facets | null; mapAt: string; styleAt: string; pageCount: number | null;
}) => {
  const kinds = new Map((facets?.kinds ?? []).map((k) => [k.kind, k.count]));
  const items: { key: AtlasMode; title: string; note: string; count: string; glow: GlowColor; glyph: string }[] = [
    { key: "parts", title: "Parts", note: "Atoms and component groups", count: (kinds.get("part") ?? 0).toLocaleString(), glow: "cyan", glyph: "◈" },
    { key: "styles", title: "Styles & tokens", note: "Definitions and actual use", count: "all", glow: "pink", glyph: "◌" },
    { key: "consumers", title: "Live consumers", note: "Published sections and blocks", count: pageCount == null ? "…" : pageCount.toLocaleString(), glow: "green", glyph: "◎" },
    { key: "retirements", title: "Retirement review", note: "Old ids and remaining use", count: "review", glow: "gold", glyph: "⇢" },
  ];
  return (
    <AtlasSideBar aria-label="System Atlas sections">
      <PanelSidebarLabel>Explore</PanelSidebarLabel>
      {items.map((item) => (
        <PanelSidebarItem key={item.key} type="button" $accent={item.glow} $active={mode === item.key} onClick={() => setMode(item.key)}>
          <span style={{ display: "flex", gap: 9, alignItems: "center", minWidth: 0 }}><b aria-hidden="true">{item.glyph}</b><span>{item.title}</span></span>
          <SideCount>{item.count}</SideCount>
        </PanelSidebarItem>
      ))}
      <SideDivider />
      <PanelSidebarLabel>Evidence feeds</PanelSidebarLabel>
      <Feed>Code Map <small>{mapAt || "loading"}</small></Feed>
      <Feed>Style tables <small>{styleAt || "load on selection"}</small></Feed>
      <Feed>Sandbox registry <small>real component demos</small></Feed>
      <Feed $ok={pageCount != null}>Published pages <small>{pageCount == null ? "loading" : `${pageCount} scanned`}</small></Feed>
      <RetirementGate><b>Retirement gate</b><span>Keep old sources until Atlas evidence covers their saved-page use and visual parity.</span><strong>BLOCKED</strong></RetirementGate>
    </AtlasSideBar>
  );
};

export default function SystemAtlas({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<AtlasMode>("parts");
  const [sideOpen, setSideOpen] = useState(true);
  const [q, setQ] = useState("");
  const [facets, setFacets] = useState<Facets | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [styleRows, setStyleRows] = useState<StyleRow[]>([]);
  const [styleKind, setStyleKind] = useState("token");
  const [styleAt, setStyleAt] = useState("");
  const [usageTypes, setUsageTypes] = useState<UseType[]>([]);
  const [usageResult, setUsageResult] = useState<{ id: string; pages: UseRow[] } | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [selected, setSelected] = useState<Entry | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<StyleRow | null>(null);
  const [activeTab, setActiveTab] = useState<"definition" | "styles" | "uses" | "lifecycle">("definition");
  const [sandboxResult, setSandboxResult] = useState<{ sid: string; entry: SandboxEntry | null; error?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q.trim()), 180);
    return () => window.clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    fetch("/api/code-map/facets", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (j.ok) setFacets(j); });
    fetch("/api/code-map/atlas-usage", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (j.ok) { setUsageTypes(j.types ?? []); setPageCount(j.pages_scanned ?? null); } });
  }, []);

  const loadParts = useCallback(async (nextOffset = 0, append = false) => {
    const params = new URLSearchParams({ kind: "part", limit: "80", offset: String(nextOffset) });
    if (debounced) params.set("q", debounced);
    try {
      const j = await (await fetch(`/api/code-map/search?${params}`, { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Code Map search failed");
      setError(null);
      setEntries((old) => append ? [...old, ...(j.results ?? [])] : (j.results ?? []));
      setTotal(j.total ?? 0); setOffset(nextOffset);
      setSelected((old) => (old && (j.results ?? []).some((item: Entry) => item.sid === old.sid) ? old : (j.results ?? [])[0] ?? null));
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, [debounced]);

  const loadStyles = useCallback(async () => {
    const params = new URLSearchParams({ kind: styleKind, limit: "80" });
    if (debounced) params.set("q", debounced);
    try {
      const j = await (await fetch(`/api/code-map/styles?${params}`, { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Style evidence unavailable");
      setError(null);
      setStyleRows(j.results ?? []); setStyleAt((j.styles_at ?? "").replace("T", " ").slice(0, 16)); setTotal(j.total ?? 0);
      setSelectedStyle((old) => old && (j.results ?? []).some((item: StyleRow) => `${item.kind}:${item.path}:${item.name}` === `${old.kind}:${old.path}:${old.name}`) ? old : (j.results ?? [])[0] ?? null);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, [debounced, styleKind]);

  const loadRetirements = useCallback(async () => {
    const params = new URLSearchParams({ kind: "part", limit: "100" });
    params.set("q", debounced || "folded");
    try {
      const j = await (await fetch(`/api/code-map/search?${params}`, { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Retirement evidence unavailable");
      setError(null);
      const matches: Entry[] = j.results ?? [];
      setEntries(matches); setTotal(j.total ?? 0); setSelected((old) => (old && matches.some((item) => item.sid === old.sid) ? old : matches[0] ?? null));
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, [debounced]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (mode === "parts") void loadParts();
      else if (mode === "styles") void loadStyles();
      else if (mode === "retirements") void loadRetirements();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, debounced, styleKind, loadParts, loadStyles, loadRetirements]);

  const visibleUsageTypes = useMemo(() => usageTypes.filter((item) => !debounced || item.type.toLowerCase().includes(debounced.toLowerCase())), [usageTypes, debounced]);

  const sandboxEntry = sandboxResult?.sid === selected?.sid ? sandboxResult?.entry ?? null : null;
  const sandboxError = sandboxResult?.sid === selected?.sid ? sandboxResult?.error ?? null : null;
  const sandboxLoading = !!selected && (selected.kind === "part" || selected.kind === "component") && sandboxResult?.sid !== selected.sid;
  const resolvedId = useMemo(() => selected ? catalogId(selected, sandboxEntry ? [sandboxEntry] : []) : null, [selected, sandboxEntry]);
  useEffect(() => {
    if (!selected || (selected.kind !== "part" && selected.kind !== "component")) return;
    const selectedEntry = selected;
    let current = true;
    loadSandboxRegistry().then((registry) => {
      if (!current) return;
      const bySummary = registry.find((candidate) => candidate.key.startsWith("catalog:") && candidate.summary && selectedEntry.descr.includes(candidate.summary));
      const id = /\bid\s+["']([^"']+)["']/.exec(selectedEntry.descr)?.[1];
      const byId = id ? registry.find((candidate) => candidate.key === `catalog:${id}`) : undefined;
      const byName = registry.find((candidate) => candidate.name === selectedEntry.name && candidate.key.startsWith("catalog:"));
      const direct = registry.find((candidate) => candidate.name === selectedEntry.name || candidate.key === selectedEntry.name);
      setSandboxResult({ sid: selectedEntry.sid, entry: bySummary ?? byId ?? byName ?? direct ?? null });
    }).catch((e: unknown) => { if (current) setSandboxResult({ sid: selectedEntry.sid, entry: null, error: e instanceof Error ? e.message : "Sandbox registry unavailable" }); });
    return () => { current = false; };
  }, [selected]);

  const stylePath = selected?.path ? selected.path.replace(/\/[^/]+$/, "") : "";
  useEffect(() => {
    if (!selected || !stylePath || (mode !== "parts" && mode !== "retirements")) return;
    let current = true;
    fetch(`/api/code-map/styles?path=${encodeURIComponent(stylePath)}&limit=120`, { cache: "no-store" })
      .then((r) => r.json()).then((j) => { if (current && j.ok) { setStyleRows(j.results ?? []); setStyleAt((j.styles_at ?? "").replace("T", " ").slice(0, 16)); } })
      .catch(() => { if (current) setStyleRows([]); });
    return () => { current = false; };
  }, [selected, stylePath, mode]);

  const canonical = sandboxEntry?.key.startsWith("catalog:") ? sandboxEntry.key.slice("catalog:".length) : resolvedId;
  useEffect(() => {
    if (!canonical || (mode !== "parts" && mode !== "retirements")) return;
    const id = canonical; let current = true;
    fetch(`/api/code-map/atlas-usage?id=${encodeURIComponent(id)}`, { cache: "no-store" })
      .then((r) => r.json()).then((j) => { if (current && j.ok) setUsageResult({ id, pages: j.pages ?? [] }); })
      .catch(() => { if (current) setUsageResult({ id, pages: [] }); });
    return () => { current = false; };
  }, [canonical, mode]);

  const usageReady = !!canonical && usageResult?.id === canonical;
  const usagePages = usageReady ? usageResult?.pages ?? [] : [];
  const usageLoading = !!canonical && (mode === "parts" || mode === "retirements") && !usageReady;

  const openSandbox = () => {
    const detail = sandboxEntry ? `c:${sandboxEntry.key}` : mode === "parts" ? "components" : "atoms";
    window.dispatchEvent(new CustomEvent("open-sandbox", { detail }));
  };
  const chooseMode = (next: AtlasMode) => {
    setLoading(next !== "consumers");
    setMode(next); setQ(""); setActiveTab(next === "styles" ? "styles" : next === "consumers" ? "uses" : next === "retirements" ? "lifecycle" : "definition");
    if (next === "styles" || next === "consumers") setSelected(null);
    if (next === "styles") setSelectedStyle(null);
  };
  const emptyLabel = mode === "styles" ? "No matching style evidence." : mode === "retirements" ? "No folded or retired parts matched." : "No component parts matched.";

  return (
    <PanelPage
      title="System Atlas" accent="cyan" sideLabel="Atlas" sideOpen={sideOpen} onSideOpen={setSideOpen}
      head={<AtlasHead><AtlasSearch $accent="cyan" aria-label="Search the System Atlas" placeholder="Search parts, tokens, consumers…" value={q} onChange={(e) => { setLoading(mode !== "consumers"); setQ(e.target.value); }} /><SubtleButton type="button" onClick={onBack}>Code Map</SubtleButton></AtlasHead>}
      side={<AtlasSide mode={mode} setMode={chooseMode} facets={facets} mapAt={facets?.meta.updated_at?.replace("T", " ").slice(0, 16) ?? ""} styleAt={styleAt} pageCount={pageCount} />}
    >
      <AtlasGrid>
        <Explorer>
          <ExplorerHead>
            <div><ExplorerTitle>{mode === "parts" ? "Parts explorer" : mode === "styles" ? "Styles & tokens" : mode === "consumers" ? "Live consumers" : "Retirement review"}</ExplorerTitle>
              <ExplorerHint>{mode === "parts" ? "Search the registered parts. Select one to see its real Sandbox preview and evidence." : mode === "styles" ? "Style evidence comes from the same Code Map database as the TGV Styles Map." : mode === "consumers" ? "Public pages that use a published section or block id; private drafts are not shown." : "A candidate stays in place until its saved-page consumers have been migrated and checked."}</ExplorerHint></div>
            <ExplorerTotal>{loading ? "Loading…" : `${total.toLocaleString()} ${mode === "parts" ? "parts" : "records"}`}</ExplorerTotal>
          </ExplorerHead>
          {mode === "styles" && <StyleKinds>{["token", "use", "atom", "render", "panel", "component"].map((item) => <KindChip type="button" key={item} $active={styleKind === item} onClick={() => setStyleKind(item)}>{item}</KindChip>)}</StyleKinds>}
          {error && <PanelNote role="alert">{error}</PanelNote>}
          <ExplorerList>
            {mode === "parts" || mode === "retirements" ? entries.map((entry) => (
              <AtlasEntryRow key={entry.sid} type="button" $active={selected?.sid === entry.sid} onClick={() => { setSelected(entry); setActiveTab(mode === "retirements" ? "lifecycle" : "definition"); }}>
                <EntryGlow $c={kindGlow(entry.kind)} />
                <EntryMain><EntryTop><EntryName>{entry.name}</EntryName><EntryKind $c={kindGlow(entry.kind)}>{entry.kind}</EntryKind></EntryTop><EntryDesc>{entry.descr}</EntryDesc><EntryPath>{entry.app} · {entry.path}:{entry.line}</EntryPath></EntryMain>
                {entry.lane && <EntryBadge>new · {entry.lane}</EntryBadge>}{entry.lanes.map((lane) => <EntryBadge key={lane}>changed · {lane}</EntryBadge>)}
              </AtlasEntryRow>
            )) : mode === "styles" ? styleRows.map((row) => (
              <AtlasEntryRow key={`${row.kind}:${row.path}:${row.name}`} type="button" $active={selectedStyle === row} onClick={() => { setSelectedStyle(row); setActiveTab("styles"); }}>
                <EntryGlow $c={row.kind === "token" ? "pink" : row.kind === "panel" ? "gold" : "cyan"} /><EntryMain><EntryTop><EntryName>{row.name || row.kind}</EntryName><EntryKind $c="pink">{row.kind}</EntryKind></EntryTop><EntryDesc>{row.summary}</EntryDesc><EntryPath>{row.path}{row.line ? `:${row.line}` : ""}</EntryPath></EntryMain>{row.uses != null && <EntryBadge>{row.uses} uses</EntryBadge>}
              </AtlasEntryRow>
            )) : visibleUsageTypes.map((row) => (
              <AtlasEntryRow key={row.type} type="button" $active={selected?.name === row.type} onClick={() => { setQ(row.type); setMode("parts"); setActiveTab("uses"); }}>
                <EntryGlow $c="green" /><EntryMain><EntryTop><EntryName>{row.type}</EntryName><EntryKind $c="green">section / block id</EntryKind></EntryTop><EntryDesc>{row.occurrences} placements · {row.pages} pages · {row.sites} sites</EntryDesc></EntryMain><EntryBadge>open references</EntryBadge>
              </AtlasEntryRow>
            ))}
          </ExplorerList>
          {!loading && mode !== "consumers" && !((mode === "styles" ? styleRows.length : entries.length)) && <PanelNote>{emptyLabel}</PanelNote>}
          {(mode === "parts" || mode === "retirements") && entries.length < total && <MoreButton type="button" disabled={loading} onClick={() => { setLoading(true); void loadParts(offset + 80, true); }}>Show more</MoreButton>}
        </Explorer>
        <Inspector>
          {mode === "styles" && selectedStyle ? <StyleInspector row={selectedStyle} /> : selected ? (
            <>
              <InspectorHeader><InspectorIcon $c={kindGlow(selected.kind)}>{selected.kind === "part" ? "◈" : "⌘"}</InspectorIcon><div><InspectorTitle>{selected.name}</InspectorTitle><InspectorSub>{canonical ?? selected.kind} · {selected.app}</InspectorSub></div><SandboxOpen type="button" onClick={openSandbox} disabled={sandboxLoading}>Open in Sandbox ↗</SandboxOpen></InspectorHeader>
              <PreviewBlock>
                <PreviewTitle>Component Library preview <span>{sandboxEntry ? "sandbox-backed" : sandboxLoading ? "loading registry…" : "preview link pending"}</span></PreviewTitle>
                <DemoFrame>
                  {sandboxEntry ? <SandboxError><sandboxEntry.Demo /></SandboxError> : sandboxError ? <PreviewMessage>{sandboxError}</PreviewMessage> : sandboxLoading ? <PreviewMessage>Loading the real Sandbox registry…</PreviewMessage> : <PreviewMessage>No matching component demo was found for this Code Map entry. Open Sandbox to browse the registry.</PreviewMessage>}
                </DemoFrame>
              </PreviewBlock>
              <DetailTabs role="tablist" aria-label="Part evidence">
                {[{ key: "definition", label: "Definition" }, { key: "styles", label: "Styles" }, { key: "uses", label: "Consumers" }, { key: "lifecycle", label: "Lifecycle" }].map((tab) => <DetailTab key={tab.key} role="tab" aria-selected={activeTab === tab.key} $active={activeTab === tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)}>{tab.label}</DetailTab>)}
              </DetailTabs>
              {activeTab === "definition" && <DefinitionPane><CodeMapEntry entry={selected} onSaved={(next) => setSelected(next)} /></DefinitionPane>}
              {activeTab === "styles" && <EvidencePane><EvidenceHeader>Style Map evidence <EvidenceSub>{styleAt || "reading shared style tables"}</EvidenceSub></EvidenceHeader>{styleRows.length ? styleRows.slice(0, 18).map((row, i) => <EvidenceRow key={`${row.kind}-${row.path}-${row.name}-${i}`}><EvidenceTag>{row.kind}</EvidenceTag><div><b>{row.name}</b><small>{row.summary}</small><code>{row.path}{row.line ? `:${row.line}` : ""}</code></div></EvidenceRow>) : <PanelNote>No direct style records for this source path. Its preview may inherit style through a shared component or a dynamically applied theme.</PanelNote>}</EvidencePane>}
              {activeTab === "uses" && <EvidencePane><EvidenceHeader>Published page references <EvidenceSub>{usageLoading ? "checking PageModels…" : `${usagePages.length} references`}</EvidenceSub></EvidenceHeader>{usagePages.length ? usagePages.map((row, i) => <EvidenceRow key={`${row.site}/${row.slug}/${row.lang}/${i}`}><EvidenceTag>{row.site}</EvidenceTag><div><b>{row.slug} · {row.lang}</b><small>{row.occurrence} · section {row.section + 1}</small><code>{row.type}</code></div></EvidenceRow>) : <PanelNote>{usageLoading ? "Searching published public pages…" : "No exact published section/block id reference found. Atomic groups may be cloned into page models without keeping their library id; that lineage gap must be closed before retiring source entries."}</PanelNote>}</EvidencePane>}
              {activeTab === "lifecycle" && <LifecyclePane><LifecycleTitle>Retirement readiness</LifecycleTitle><LifecycleText>Old and atomic versions stay visible together until the Atlas can prove that every saved page renders through the replacement.</LifecycleText><LifecycleList><li><span>Code Map source and description</span><b className="done">captured</b></li><li><span>Sandbox render parity</span><b className={sandboxEntry ? "done" : "pending"}>{sandboxEntry ? "preview available" : "needs preview"}</b></li><li><span>Published PageModel references</span><b className={usageLoading ? "pending" : usagePages.length ? "pending" : "check required"}>{usageLoading ? "checking" : usagePages.length ? `${usagePages.length} found` : "no exact id"}</b></li><li><span>Draft/member references and import paths</span><b className="pending">not yet proven</b></li></LifecycleList><RetirementNotice>Keep the old code entry until these checks are complete and a migration has been verified.</RetirementNotice></LifecyclePane>}
            </>
          ) : mode === "consumers" ? <LifecyclePane><LifecycleTitle>Public page consumers</LifecycleTitle><LifecycleText>{pageCount == null ? "Reading public PageModels…" : `${pageCount} published public page models scanned. Select a section or block id in the middle pane to inspect its pages.`}</LifecycleText><RetirementNotice>Only published public page references are shown. Member-private drafts and page content are not included.</RetirementNotice></LifecyclePane> : <InspectorEmpty>Select a part or style record to inspect its sources, preview, consumers and lifecycle evidence.</InspectorEmpty>}
        </Inspector>
      </AtlasGrid>
      <AtlasFooter><b>Atlas data contract</b><span>Code Map symbols + style tables + Sandbox previews + published PageModel references</span><small>No underlying source data is removed by this view.</small></AtlasFooter>
    </PanelPage>
  );
}

function StyleInspector({ row }: { row: StyleRow }) {
  return <div><InspectorHeader><InspectorIcon $c="pink">◌</InspectorIcon><div><InspectorTitle>{row.name}</InspectorTitle><InspectorSub>{row.kind} · {row.path}{row.line ? `:${row.line}` : ""}</InspectorSub></div></InspectorHeader><PreviewBlock><PreviewTitle>Style evidence <span>Code Map DB · {row.uses ?? "—"} uses</span></PreviewTitle><DetailCode>{JSON.stringify(row.data, null, 2)}</DetailCode></PreviewBlock><LifecyclePane><LifecycleTitle>Collected from the existing style index</LifecycleTitle><LifecycleText>{row.summary || "This record is part of the generated style map."}</LifecycleText><RetirementNotice>The Atlas is presenting the current Style Map rows; no spreadsheet or SQLite data has been removed.</RetirementNotice></LifecyclePane></div>;
}

function EntryGlow({ $c }: { $c: GlowColor }) { return <GlowDot $c={$c} />; }

const AtlasSideBar = styled(PanelSidebar)`width:238px; flex-shrink:0; gap:3px; padding:13px 10px 20px; @media(max-width:860px){width:100%;max-height:42vh;border-right:0;border-bottom:1px solid ${t("border")};}`;
const SideCount = styled.span`margin-left:auto;font-size:11px;opacity:.55;font-variant-numeric:tabular-nums;`;
const SideDivider = styled.div`height:1px;background:${t("border")};margin:13px 7px;`;
const Feed = styled.div<{ $ok?: boolean }>`display:flex;align-items:center;gap:7px;padding:5px 8px;color:${t("textMuted")};font-size:11px;&::before{content:"";width:6px;height:6px;flex:none;border-radius:50%;background:${(p) => p.$ok === false ? colors.gold : colors.green};}small{margin-left:auto;opacity:.6;font-size:10px;}`;
const RetirementGate = styled.div`display:grid;gap:5px;margin:18px 5px 5px;padding:10px;border:1px solid ${glowRgba("gold", .25)};border-radius:9px;background:${glowRgba("gold", .04)};b{font-size:11px;color:${colors.gold};}span{font-size:10px;line-height:1.45;opacity:.7;}strong{font-size:9px;letter-spacing:.1em;color:${colors.gold};}`;
const AtlasHead = styled.div`display:flex;align-items:center;gap:8px;flex:1;min-width:250px;`;
const AtlasSearch = styled(Input)`flex:1;min-width:160px;`;
const AtlasGrid = styled.div`display:grid;grid-template-columns:minmax(320px,1fr) minmax(300px,39%);gap:12px;min-height:0;@media(max-width:1080px){grid-template-columns:minmax(280px,1fr) minmax(280px,40%);}@media(max-width:860px){grid-template-columns:1fr;}`;
const Explorer = styled.section`min-width:0;min-height:0;display:flex;flex-direction:column;border:1px solid ${t("border")};border-radius:10px;background:${t("inputBg")};overflow:hidden;`;
const ExplorerHead = styled.div`display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px;border-bottom:1px solid ${t("border")};`;
const ExplorerTitle = styled.h2`margin:0 0 3px;font-size:14px;`;
const ExplorerHint = styled.p`margin:0;font-size:11px;opacity:.63;max-width:52ch;`;
const ExplorerTotal = styled.span`font-size:11px;white-space:nowrap;opacity:.6;`;
const StyleKinds = styled.div`display:flex;gap:5px;overflow:auto;padding:9px 10px 0;`;
const KindChip = styled.button<{ $active: boolean }>`border:1px solid ${(p) => p.$active ? glowRgba("pink",.45) : t("border")};background:${(p) => p.$active ? glowRgba("pink",.08) : "transparent"};border-radius:7px;color:${(p) => p.$active ? colors.pink : t("textMuted")};padding:5px 8px;font-size:10px;cursor:pointer;`;
const ExplorerList = styled.div`display:grid;align-content:start;gap:5px;overflow:auto;min-height:150px;padding:9px;`;
const AtlasEntryRow = styled.button<{ $active: boolean }>`all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:5px minmax(0,1fr) auto;align-items:center;gap:9px;padding:9px;border:1px solid ${(p) => p.$active ? glowRgba("cyan",.48) : t("border")};border-radius:8px;background:${(p) => p.$active ? glowRgba("cyan",.065) : "transparent"};&:hover{background:${glowRgba("cyan",.04)};border-color:${glowRgba("cyan",.25)};}`;
const GlowDot = styled.i<{ $c: GlowColor }>`width:4px;height:34px;border-radius:9px;background:${(p) => colors[p.$c]};opacity:.8;`;
const EntryMain = styled.div`min-width:0;`;
const EntryTop = styled.div`display:flex;align-items:center;gap:7px;min-width:0;`;
const EntryName = styled.b`font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const EntryKind = styled.span<{ $c: GlowColor }>`flex-shrink:0;color:${(p) => colors[p.$c]};font-size:9px;border:1px solid ${(p) => glowRgba(p.$c,.22)};border-radius:5px;padding:2px 5px;`;
const EntryDesc = styled.span`display:block;margin-top:3px;color:${t("textMuted")};font-size:10px;line-height:1.35;overflow-wrap:anywhere;`;
const EntryPath = styled.code`display:block;margin-top:4px;color:${t("textFaint")};font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const EntryBadge = styled.span`align-self:start;border:1px solid ${t("border")};border-radius:5px;padding:3px 5px;color:${t("textMuted")};font-size:9px;`;
const MoreButton = styled(SubtleButton)`justify-self:center;margin:7px;`;
const Inspector = styled.aside`min-width:0;min-height:0;overflow:auto;padding:11px;border:1px solid ${t("border")};border-radius:10px;background:${t("inputBg")};`;
const InspectorHeader = styled.div`display:flex;align-items:center;gap:9px;margin-bottom:10px;`;
const InspectorIcon = styled.div<{ $c: GlowColor }>`width:31px;height:31px;display:grid;place-items:center;border:1px solid ${(p) => glowRgba(p.$c,.3)};border-radius:8px;color:${(p) => colors[p.$c]};background:${(p) => glowRgba(p.$c,.06)};`;
const InspectorTitle = styled.h2`font-size:14px;margin:0 0 2px;`;
const InspectorSub = styled.p`font:10px/1.4 ui-monospace,monospace;color:${t("textMuted")};margin:0;overflow-wrap:anywhere;`;
const SandboxOpen = styled(SubtleButton)`margin-left:auto;white-space:nowrap;font-size:10px;`;
const PreviewBlock = styled.section`border:1px solid ${t("border")};border-radius:9px;background:${t("surface")};overflow:hidden;margin:8px 0;`;
const PreviewTitle = styled.div`display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border-bottom:1px solid ${t("border")};font-size:10px;font-weight:700;span{font-weight:400;opacity:.55;}`;
const DemoFrame = styled.div`min-height:96px;max-height:220px;overflow:auto;padding:10px;display:grid;align-content:center;background:linear-gradient(45deg,${glowRgba("cyan",.025)} 25%,transparent 25%),linear-gradient(-45deg,${glowRgba("cyan",.025)} 25%,transparent 25%),${t("surface")};background-size:16px 16px;`;
const PreviewMessage = styled.p`margin:0;padding:14px;color:${t("textMuted")};font-size:11px;line-height:1.5;`;
const DetailTabs = styled.div`display:flex;gap:3px;border-bottom:1px solid ${t("border")};margin:11px 0 9px;`;
const DetailTab = styled.button<{ $active: boolean }>`border:0;border-bottom:2px solid ${(p) => p.$active ? colors.cyan : "transparent"};background:transparent;padding:7px 8px;color:${(p) => p.$active ? t("text") : t("textMuted")};font-size:10px;cursor:pointer;`;
const DefinitionPane = styled.div`max-height:360px;overflow:auto;`;
const EvidencePane = styled.div`max-height:360px;overflow:auto;`;
const EvidenceHeader = styled.div`display:flex;justify-content:space-between;align-items:center;margin:4px 0 8px;font-size:11px;font-weight:700;`;
const EvidenceSub = styled.span`font-size:9px;font-weight:400;color:${t("textMuted")};`;
const EvidenceRow = styled.div`display:grid;grid-template-columns:48px minmax(0,1fr);gap:7px;padding:7px 2px;border-bottom:1px solid ${t("border")};font-size:10px;b{display:block;font-size:10px;overflow-wrap:anywhere;}small{display:block;color:${t("textMuted")};font-size:9px;margin:2px 0;}code{display:block;color:${t("textFaint")};font-size:9px;overflow-wrap:anywhere;}`;
const EvidenceTag = styled.span`align-self:start;text-align:center;border:1px solid ${glowRgba("pink",.25)};color:${colors.pink};border-radius:5px;padding:3px 4px;font-size:8px;`;
const LifecyclePane = styled.div`font-size:10px;`;
const LifecycleTitle = styled.h3`font-size:12px;margin:4px 0 5px;`;
const LifecycleText = styled.p`margin:0 0 10px;color:${t("textMuted")};line-height:1.45;`;
const LifecycleList = styled.ul`list-style:none;margin:0;padding:0;li{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid ${t("border")};}b{font-size:9px;color:${colors.gold};}.done{color:${colors.green};}.pending{color:${colors.gold};}`;
const RetirementNotice = styled.div`margin-top:9px;padding:8px;border:1px solid ${glowRgba("gold",.22)};border-radius:7px;color:${colors.gold};font-size:9px;line-height:1.4;`;
const InspectorEmpty = styled.div`min-height:220px;display:grid;place-items:center;text-align:center;padding:18px;color:${t("textMuted")};font-size:11px;line-height:1.5;`;
const DetailCode = styled.pre`margin:0;padding:11px;max-height:300px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:9px/1.5 ui-monospace,monospace;color:${t("textMuted")};`;
const AtlasFooter = styled.div`display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:8px 10px;border:1px solid ${t("border")};border-radius:8px;background:${t("inputBg")};font-size:10px;color:${t("textMuted")};b{color:${colors.cyan};}small{margin-left:auto;opacity:.55;}`;
