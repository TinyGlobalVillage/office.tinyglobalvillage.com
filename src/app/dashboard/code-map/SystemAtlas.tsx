"use client";
// System Atlas — live Code Map, Style Canon, Sandbox and published PageModel evidence in the
// three-pane layout from the approved interface concept. Existing source indexes remain intact.
import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import styled from "styled-components";
import Link from "next/link";
import type { SandboxEntry } from "@/app/components/sandbox/registry";
import { SubtleButton } from "@/app/styled";
import { colors, glowRgba, t, type GlowColor } from "@/app/theme";
import { dispatchTileAction } from "@/app/components/dashboardTiles";
import CodeMapEntry from "./CodeMapEntry";
import { kindGlow, type Entry, type Facets } from "./codeMapShared";

type AtlasSection = "parts" | "atoms" | "styles" | "consumers" | "pages" | "retirements";
type AtlasMode = "parts" | "styles" | "consumers" | "retirements";
type StackLens = "all" | "shared" | "dashboard" | "editors" | "features";
type PartFilter = "all" | "atomic" | "group" | "style";
type PreviewMode = "canvas" | "tree" | "demo";
type InspectTab = "definition" | "usage" | "evidence";
type StyleRow = { kind: string; name: string; path: string; line?: number | null; summary: string; uses?: number; data: Record<string, unknown> };
type UseRow = { site: string; slug: string; lang: string; pageKind: string; type: string; occurrence: string; section: number };
type UseType = { type: string; occurrences: number; pages: number; sites: number };
const lensTerms: Record<StackLens, string> = { all: "", shared: "packages", dashboard: "dashboard", editors: "editor", features: "feature" };

let registryPromise: Promise<SandboxEntry[]> | null = null;
const loadSandboxRegistry = () => {
  registryPromise ??= import("@/app/components/sandbox/registry").then((module) => module.REGISTRY as SandboxEntry[]);
  return registryPromise;
};
function catalogId(entry: Entry, registry: SandboxEntry[]) {
  if (entry.kind !== "part") return null;
  const linked = registry.find((candidate) => candidate.key.startsWith("catalog:") && candidate.summary && entry.descr.includes(candidate.summary));
  if (linked) return linked.key.slice("catalog:".length);
  const explicit = /\bid\s+["']([^"']+)["']/.exec(entry.descr)?.[1];
  return explicit ?? entry.descr.split(" · ")[0]?.trim() ?? null;
}
function SandboxError({ children }: { children: ReactNode }) { return <PreviewBoundary>{children}</PreviewBoundary>; }
class PreviewBoundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) { return { error: error.message }; }
  render() { return this.state.error ? <PreviewMessage>Preview unavailable: {this.state.error}</PreviewMessage> : this.props.children; }
}

const navItems: { key: AtlasSection; label: string; icon: string; count: (partCount: number, pageCount: number | null) => string }[] = [
  { key: "parts", label: "Parts explorer", icon: "◫", count: () => "▸" },
  { key: "atoms", label: "Atoms & groups", icon: "◈", count: (parts) => parts ? parts.toLocaleString() : "…" },
  { key: "styles", label: "Styles & tokens", icon: "◌", count: () => "all" },
  { key: "consumers", label: "Consumers", icon: "◎", count: (_, pages) => pages == null ? "…" : "all sites" },
  { key: "pages", label: "Live page patterns", icon: "▤", count: (_, pages) => pages == null ? "…" : pages.toLocaleString() },
  { key: "retirements", label: "Consolidation queue", icon: "⇢", count: () => "review" },
];
const stackLenses: { key: StackLens; label: string; icon: string }[] = [
  { key: "all", label: "All layers", icon: "◉" }, { key: "shared", label: "Shared packages", icon: "⌘" },
  { key: "dashboard", label: "Dashboard", icon: "▦" }, { key: "editors", label: "Editors", icon: "✎" }, { key: "features", label: "Features", icon: "◇" },
];

export default function SystemAtlas() {
  const [section, setSection] = useState<AtlasSection>("parts");
  const [mode, setMode] = useState<AtlasMode>("parts");
  const [lens, setLens] = useState<StackLens>("all");
  const [partFilter, setPartFilter] = useState<PartFilter>("all");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("canvas");
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectTab>("definition");
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [facets, setFacets] = useState<Facets | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [styles, setStyles] = useState<StyleRow[]>([]);
  const [styleKind, setStyleKind] = useState("token");
  const [styleAt, setStyleAt] = useState("");
  const [usageTypes, setUsageTypes] = useState<UseType[]>([]);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [selected, setSelected] = useState<Entry | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<StyleRow | null>(null);
  const [selectedUse, setSelectedUse] = useState<UseType | null>(null);
  const [usageResult, setUsageResult] = useState<{ id: string; pages: UseRow[] } | null>(null);
  const [sandboxResult, setSandboxResult] = useState<{ sid: string; entry: SandboxEntry | null; error?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);

  useEffect(() => { const timer = window.setTimeout(() => setDebounced(q.trim()), 180); return () => window.clearTimeout(timer); }, [q]);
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
      setError(null); setEntries((old) => append ? [...old, ...(j.results ?? [])] : (j.results ?? []));
      setTotal(j.total ?? 0); setOffset(nextOffset);
      setSelected((old) => old && (j.results ?? []).some((item: Entry) => item.sid === old.sid) ? old : (j.results ?? [])[0] ?? null);
    } catch (cause) { setError((cause as Error).message); } finally { setLoading(false); }
  }, [debounced]);
  const loadStyles = useCallback(async () => {
    const params = new URLSearchParams({ kind: styleKind, limit: "80" }); if (debounced) params.set("q", debounced);
    try {
      const j = await (await fetch(`/api/code-map/styles?${params}`, { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Style evidence unavailable");
      setError(null); setStyles(j.results ?? []); setStyleAt((j.styles_at ?? "").replace("T", " ").slice(0, 16)); setTotal(j.total ?? 0);
      setSelectedStyle((old) => old && (j.results ?? []).some((item: StyleRow) => `${item.kind}:${item.path}:${item.name}` === `${old.kind}:${old.path}:${old.name}`) ? old : (j.results ?? [])[0] ?? null);
    } catch (cause) { setError((cause as Error).message); } finally { setLoading(false); }
  }, [debounced, styleKind]);
  const loadRetirements = useCallback(async () => {
    const params = new URLSearchParams({ kind: "part", limit: "100", q: debounced || "folded" });
    try {
      const j = await (await fetch(`/api/code-map/search?${params}`, { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Retirement evidence unavailable");
      const matches: Entry[] = j.results ?? []; setError(null); setEntries(matches); setTotal(j.total ?? 0);
      setSelected((old) => old && matches.some((item) => item.sid === old.sid) ? old : matches[0] ?? null);
    } catch (cause) { setError((cause as Error).message); } finally { setLoading(false); }
  }, [debounced]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (mode === "parts") void loadParts(); else if (mode === "styles") void loadStyles(); else if (mode === "retirements") void loadRetirements();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, debounced, styleKind, loadParts, loadStyles, loadRetirements]);

  const sandboxEntry = sandboxResult?.sid === selected?.sid ? sandboxResult?.entry ?? null : null;
  const sandboxError = sandboxResult?.sid === selected?.sid ? sandboxResult?.error ?? null : null;
  const sandboxLoading = !!selected && (selected.kind === "part" || selected.kind === "component") && sandboxResult?.sid !== selected.sid;
  useEffect(() => {
    if (!selected || (selected.kind !== "part" && selected.kind !== "component")) return;
    const currentEntry = selected; let current = true;
    loadSandboxRegistry().then((registry) => {
      if (!current) return;
      const bySummary = registry.find((candidate) => candidate.key.startsWith("catalog:") && candidate.summary && currentEntry.descr.includes(candidate.summary));
      const id = /\bid\s+["']([^"']+)["']/.exec(currentEntry.descr)?.[1];
      const byId = id ? registry.find((candidate) => candidate.key === `catalog:${id}`) : undefined;
      const byName = registry.find((candidate) => candidate.name === currentEntry.name && candidate.key.startsWith("catalog:"));
      const direct = registry.find((candidate) => candidate.name === currentEntry.name || candidate.key === currentEntry.name);
      setSandboxResult({ sid: currentEntry.sid, entry: bySummary ?? byId ?? byName ?? direct ?? null });
    }).catch((cause: unknown) => { if (current) setSandboxResult({ sid: currentEntry.sid, entry: null, error: cause instanceof Error ? cause.message : "Sandbox registry unavailable" }); });
    return () => { current = false; };
  }, [selected]);

  const canonical = sandboxEntry?.key.startsWith("catalog:") ? sandboxEntry.key.slice("catalog:".length) : selected ? catalogId(selected, sandboxEntry ? [sandboxEntry] : []) : null;
  const inspectedId = selectedUse?.type ?? (selectedStyle ? `${selectedStyle.kind}:${selectedStyle.name}` : canonical ?? selected?.name ?? "");
  const usageId = selectedUse?.type ?? canonical;
  useEffect(() => {
    if (!usageId) return;
    const id = usageId; let current = true;
    fetch(`/api/code-map/atlas-usage?id=${encodeURIComponent(id)}`, { cache: "no-store" }).then((r) => r.json())
      .then((j) => { if (current && j.ok) setUsageResult({ id, pages: j.pages ?? [] }); })
      .catch(() => { if (current) setUsageResult({ id, pages: [] }); });
    return () => { current = false; };
  }, [usageId]);
  const usageReady = !!usageId && usageResult?.id === usageId;
  const usagePages = usageReady ? usageResult?.pages ?? [] : [];
  const stylePath = selected?.path ? selected.path.replace(/\/[^/]+$/, "") : "";
  useEffect(() => {
    if (!selected || !stylePath || (mode !== "parts" && mode !== "retirements")) return;
    let current = true;
    fetch(`/api/code-map/styles?path=${encodeURIComponent(stylePath)}&limit=120`, { cache: "no-store" }).then((r) => r.json())
      .then((j) => { if (current && j.ok) { setStyles(j.results ?? []); setStyleAt((j.styles_at ?? "").replace("T", " ").slice(0, 16)); } })
      .catch(() => { if (current) setStyles([]); });
    return () => { current = false; };
  }, [selected, stylePath, mode]);

  const sectionMode = (next: AtlasSection): AtlasMode => next === "styles" ? "styles" : next === "consumers" || next === "pages" ? "consumers" : next === "retirements" ? "retirements" : "parts";
  const chooseSection = (next: AtlasSection) => {
    setSection(next); setMode(sectionMode(next)); setLens("all"); setPartFilter("all"); setExpanded(false); setQ(""); setPreviewMode("canvas"); setSelectedUse(null);
    setActiveTab(next === "styles" ? "evidence" : next === "consumers" || next === "pages" ? "usage" : next === "retirements" ? "evidence" : "definition");
    setLoading(next !== "consumers" && next !== "pages");
    if (next === "styles" || next === "consumers" || next === "pages") setSelected(null);
    if (next === "styles") setSelectedStyle(null);
  };
  const chooseLens = (next: StackLens) => { setLens(next); setSection(next === "all" ? "parts" : "atoms"); setMode("parts"); setExpanded(false); setQ(""); setLoading(true); };
  const chooseUse = (item: UseType) => { setSelectedUse(item); setSelected(null); setSelectedStyle(null); setActiveTab("usage"); };
  const chooseEntry = (entry: Entry) => { setSelected(entry); setSelectedUse(null); setSelectedStyle(null); setPreviewMode("canvas"); setActiveTab(section === "retirements" ? "evidence" : "definition"); };
  const chooseStyle = (row: StyleRow) => { setSelectedStyle(row); setSelected(null); setSelectedUse(null); setActiveTab("evidence"); };
  const openSandbox = () => dispatchTileAction({ event: "open-sandbox" }, sandboxEntry ? `c:${sandboxEntry.key}` : "components");
  const exportEvidence = () => {
    const payload = selectedUse ? { id: selectedUse.type, pages: usagePages } : selectedStyle ?? selected;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `system-atlas-${(inspectedId || "evidence").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`; link.click(); URL.revokeObjectURL(url);
  };
  const visibleUsage = useMemo(() => usageTypes.filter((item) => !debounced || item.type.toLowerCase().includes(debounced.toLowerCase())), [usageTypes, debounced]);
  const partCount = (facets?.kinds ?? []).find((item) => item.kind === "part")?.count ?? 0;
  const visibleEntries = useMemo(() => entries.filter((entry) => {
    const hay = `${entry.name} ${entry.descr} ${entry.path} ${entry.app}`.toLowerCase();
    const atomic = /\batom\b|atom[-_]/i.test(hay); const group = /group|catalog|layernode/i.test(hay); const style = /style|token|theme|border|appearance/i.test(hay);
    const filterMatch = section === "atoms" ? atomic || group : partFilter === "all" || partFilter === "atomic" && atomic || partFilter === "group" && group || partFilter === "style" && style;
    return filterMatch && (!lensTerms[lens] || hay.includes(lensTerms[lens]));
  }), [entries, lens, partFilter, section]);
  const shownEntries = expanded ? visibleEntries : visibleEntries.slice(0, 5);
  const displayedCount = mode === "styles" ? total : mode === "consumers" ? visibleUsage.length : total;
  const pageRefsLoading = !!usageId && !usageReady;
  const title = section === "styles" ? "Styles & tokens" : section === "consumers" ? "Consumers" : section === "pages" ? "Live page patterns" : section === "retirements" ? "Consolidation queue" : section === "atoms" ? "Atoms & groups" : "Reusable parts";
  const description = section === "styles" ? "Tokens, atoms and style relationships from the shared Style Canon." : section === "consumers" || section === "pages" ? "Published page placements connected to reusable ids across live TGV sites." : section === "retirements" ? "Legacy and replacement records stay visible until usage and parity are proven." : "One record per shared building block, connected to its real consumers and evidence.";
  const handleGlobalSearch = (value: string) => { setLoading(mode !== "consumers"); setQ(value); };

  return <AtlasRoot>
    <AtlasTop>
      <Brand><BrandMark>A</BrandMark><BrandText><b>SYSTEM ATLAS</b><small>TGV · REUSE &amp; PROVENANCE</small></BrandText></Brand>
      <GlobalSearch><SearchGlyph>⌕</SearchGlyph><GlobalInput aria-label="Search atoms, components, styles, consumers" placeholder="Search atoms, components, styles, consumers…" value={q} onChange={(event) => handleGlobalSearch(event.target.value)} /><Shortcut>⌘ K</Shortcut></GlobalSearch>
      <TopActions><LiveBadge>LIVE ATLAS</LiveBadge><SiteScope>All TGV sites⌄</SiteScope><TopButton type="button" onClick={exportEvidence}>Export evidence</TopButton><Avatar>G</Avatar><BackButton href="/dashboard/code-map">Code Map</BackButton></TopActions>
    </AtlasTop>
    <AtlasShell>
      <LeftPane aria-label="System Atlas navigation">
        <PaneLabel className="atlas-pane-label">Atlas</PaneLabel>
        {navItems.map((item) => <MapRow key={item.key} type="button" $active={section === item.key} onClick={() => chooseSection(item.key)}><MapIcon>{item.icon}</MapIcon>{item.label}<MapCount>{item.count(partCount, pageCount)}</MapCount></MapRow>)}
        <PaneDivider className="atlas-pane-divider" /><PaneLabel className="atlas-pane-label">Stack lens</PaneLabel>
        {stackLenses.map((item) => <MapRow key={item.key} type="button" $active={lens === item.key} onClick={() => chooseLens(item.key)}><MapIcon>{item.icon}</MapIcon>{item.label}</MapRow>)}
        <SourceCard className="atlas-source-card"><b>Live evidence</b><small><StatusDot /> Code Map · Style Canon · Component Library</small><small>{facets?.meta.updated_at ? facets.meta.updated_at.replace("T", " ").slice(0, 16) : "Reading current maps…"}</small><small>Style Canon · {styleAt || "loading"}</small></SourceCard>
        <MapStateCard className="atlas-map-state"><MapStateTitle>Map migration</MapStateTitle><MapStateLine><StateDot $state="ready" />Source maps shown<em>3 sources</em></MapStateLine><MapStateLine><StateDot $state="ready" />Atlas ingestion<em>live</em></MapStateLine><MapStateLine><StateDot $state="blocked" />Safe to retire maps<em>blocked</em></MapStateLine></MapStateCard>
      </LeftPane>
      <CenterPane role="main">
        <Breadcrumb>System Atlas <span>›</span> Shared UI <span>›</span><strong>{section === "parts" ? "Parts explorer" : title}</strong></Breadcrumb>
        <ViewHead><div><ViewTitle>{title}</ViewTitle><ViewHint>{description}</ViewHint></div><LiveCount><b>{loading ? "…" : displayedCount}</b> records · <ReadyText>● 3 source families</ReadyText></LiveCount></ViewHead>
        <Filters><FilterInput aria-label="Filter this view" placeholder="Filter this view…" value={q} onChange={(event) => handleGlobalSearch(event.target.value)} />
          {mode === "styles" ? ["token", "use", "atom", "render", "panel", "component"].map((kind) => <FilterButton key={kind} type="button" $active={styleKind === kind} onClick={() => { setLoading(true); setStyleKind(kind); }}>{kind}</FilterButton>)
            : mode === "consumers" ? <FilterButton type="button" $active>{visibleUsage.length} ids</FilterButton>
              : ([{ key: "all" as const, label: `All ${total || ""}` }, { key: "atomic" as const, label: "Atomic" }, { key: "group" as const, label: "Groups" }, { key: "style" as const, label: "Styles" }].map((filter) => <FilterButton key={filter.key} type="button" $active={partFilter === filter.key} onClick={() => setPartFilter(filter.key)}>{filter.label}</FilterButton>))}
        </Filters>
        {error && <InlineError role="alert">{error}</InlineError>}
        <PartList aria-label={`${title} records`}>
          {(mode === "parts" || mode === "retirements") && shownEntries.map((entry) => {
            const atomic = /\batom\b|atom[-_]/i.test(`${entry.name} ${entry.descr} ${entry.path}`);
            const review = /legacy|old|folded|retired|atomic/i.test(`${entry.name} ${entry.descr}`);
            return <PartCard key={entry.sid} type="button" $selected={selected?.sid === entry.sid} onClick={() => chooseEntry(entry)}><PartIcon $accent={kindGlow(entry.kind)}>{atomic ? "↗" : "◈"}</PartIcon><PartCardBody><PartTitle>{entry.name}</PartTitle><PartMeta>{entry.descr || entry.kind}</PartMeta><PartTags>{atomic && <PartTag $tone="cyan">standalone atom</PartTag>}{!atomic && <PartTag $tone="cyan">component group</PartTag>}<PartTag>{entry.app}</PartTag>{entry.lane && <PartTag>new · {entry.lane}</PartTag>}{entry.lanes.map((name) => <PartTag key={name}>changed · {name}</PartTag>)}</PartTags></PartCardBody><PartStatus $tone={review ? "gold" : "green"}>{review ? "◐ review" : "● mapped"}</PartStatus></PartCard>;
          })}
          {mode === "styles" && styles.slice(0, 5).map((row) => <PartCard key={`${row.kind}:${row.path}:${row.name}`} type="button" $selected={selectedStyle === row} onClick={() => chooseStyle(row)}><PartIcon $accent={row.kind === "token" ? "pink" : row.kind === "panel" ? "gold" : "cyan"}>◌</PartIcon><PartCardBody><PartTitle>{row.name || row.kind}</PartTitle><PartMeta>{row.kind} · {row.summary}</PartMeta><PartTags><PartTag>{row.path}</PartTag>{row.uses != null && <PartTag $tone="green">{row.uses} uses</PartTag>}</PartTags></PartCardBody><PartStatus $tone="green">● shared</PartStatus></PartCard>)}
          {mode === "consumers" && visibleUsage.slice(0, 5).map((row) => <PartCard key={row.type} type="button" $selected={selectedUse?.type === row.type} onClick={() => chooseUse(row)}><PartIcon $accent="green">◎</PartIcon><PartCardBody><PartTitle>{row.type}</PartTitle><PartMeta>section or block id · {row.occurrences} placements · {row.pages} pages · {row.sites} sites</PartMeta><PartTags><PartTag $tone="green">published pages</PartTag><PartTag>{row.sites} sites</PartTag></PartTags></PartCardBody><PartStatus $tone="green">● live</PartStatus></PartCard>)}
        </PartList>
        {!loading && !displayedCount && <EmptyState>No matching records for this view.</EmptyState>}
        {mode === "parts" && visibleEntries.length > 5 && <MoreButton type="button" onClick={() => setExpanded((value) => !value)}>{expanded ? "Show fewer parts" : "Show all loaded parts"}</MoreButton>}
        {mode === "parts" && entries.length < total && <MoreButton type="button" onClick={() => { setLoading(true); void loadParts(offset + 80, true); }}>Load more parts</MoreButton>}
        <PreviewBox>
          <PreviewTop><PreviewHeading>{selectedStyle ? "Style Canon evidence" : mode === "consumers" ? "Published page references" : "Component Library sandbox"}</PreviewHeading><PreviewSub>{selectedStyle ? `${selectedStyle.kind} · ${selectedStyle.path}` : selectedUse?.type ?? canonical ?? selected?.name ?? "Select a part to load its source-backed preview"}</PreviewSub><PreviewControls>{([{ key: "canvas" as const, label: "Canvas" }, { key: "tree" as const, label: "Layer tree" }, { key: "demo" as const, label: "Library Demo" }]).map((item) => <PreviewButton key={item.key} type="button" $active={previewMode === item.key} onClick={() => setPreviewMode(item.key)}>{item.label}</PreviewButton>)}<OpenSandbox type="button" onClick={openSandbox}>Open Sandbox ↗</OpenSandbox></PreviewControls></PreviewTop>
          {previewMode === "canvas" && <PreviewStage>{selectedStyle ? <StyleCanvas><b>{selectedStyle.name}</b><span>{selectedStyle.summary}</span><code>{selectedStyle.path}</code></StyleCanvas> : selectedUse ? <PreviewMessage>{pageRefsLoading ? "Loading page references…" : `${usagePages.length} exact published page references for ${selectedUse.type}.`}</PreviewMessage> : sandboxEntry ? <SandboxError><sandboxEntry.Demo /></SandboxError> : sandboxError ? <PreviewMessage>Preview unavailable: {sandboxError}</PreviewMessage> : sandboxLoading ? <PreviewMessage>Loading the actual Component Library demo…</PreviewMessage> : <PreviewMessage>Select a part to mount its real Component Library preview.</PreviewMessage>}</PreviewStage>}
          {previewMode === "tree" && <PreviewStage><LayerTree><LayerNode><b>{selected?.name ?? selectedStyle?.name ?? selectedUse?.type ?? "System Atlas selection"}</b> · source record</LayerNode><LayerNode $child>kind · {selected?.kind ?? selectedStyle?.kind ?? "PageModel reference"}</LayerNode><LayerNode $child>path · {selected?.path ?? selectedStyle?.path ?? "—"}</LayerNode><LayerNode $child>library id · {canonical ?? selectedUse?.type ?? "not linked"}</LayerNode></LayerTree></PreviewStage>}
          {previewMode === "demo" && <PreviewStage><DemoCard>{sandboxEntry ? <SandboxError><sandboxEntry.Demo /></SandboxError> : <PreviewMessage>{sandboxLoading ? "Loading the official Sandbox demo…" : "The official demo is unavailable for this record. Open the Sandbox registry to browse related entries."}</PreviewMessage>}</DemoCard></PreviewStage>}
          <PreviewFoot><span><b>Sandbox contract</b> · ComponentEntry defaults render through the existing Page Editor harness.</span><PreviewLink type="button" onClick={openSandbox}>Integration detail ↗</PreviewLink></PreviewFoot>
        </PreviewBox>
        <SourceNotice><b>Preview is source-linked, not a generic thumbnail</b><small>{sandboxEntry ? `The selected ${sandboxEntry.name} demo comes from the real Sandbox registry.` : "Atlas evidence joins Code Map sources, Style Canon records, Sandbox entries and published PageModel references."} Private drafts and untracked component lineage remain outside the retirement proof.</small></SourceNotice>
      </CenterPane>
      <InspectorPane>
        <InspectorHeader><InspectorIcon $c={selectedUse ? "green" : selectedStyle ? "pink" : selected ? kindGlow(selected.kind) : "cyan"}>{selectedUse ? "◎" : selectedStyle ? "◌" : "◈"}</InspectorIcon><InspectorIdentity><h2>{selectedUse?.type ?? selectedStyle?.name ?? selected?.name ?? "Select a record"}</h2><p>{inspectedId}</p></InspectorIdentity><InspectorActions><IconButton type="button" aria-label="Copy stable id" onClick={() => void navigator.clipboard?.writeText(inspectedId)}>⧉</IconButton><IconButton type="button" aria-label="Open in Sandbox" onClick={openSandbox}>···</IconButton></InspectorActions></InspectorHeader>
        <KindBadges><Badge $tone="cyan">{selectedUse ? "PageModel reference" : selectedStyle ? selectedStyle.kind : selected ? sandboxEntry ? "Component Library part" : selected.kind : "Atlas record"}</Badge><Badge $tone={sandboxEntry || selectedStyle ? "green" : "gold"}>{sandboxEntry || selectedStyle ? "source verified" : "evidence pending"}</Badge><Badge>site-themed</Badge></KindBadges>
        <InspectTabs role="tablist" aria-label="Selected record details">{([{ key: "definition" as const, label: "Definition" }, { key: "usage" as const, label: "Usage" }, { key: "evidence" as const, label: "Evidence" }]).map((item) => <InspectTab key={item.key} type="button" role="tab" aria-selected={activeTab === item.key} $active={activeTab === item.key} onClick={() => setActiveTab(item.key)}>{item.label}</InspectTab>)}</InspectTabs>
        <InspectorBody>
          {activeTab === "definition" && <><SectionTitle>Canonical definition</SectionTitle><KeyValue><label>Builds from</label><span>{sandboxEntry?.summary ?? selected?.kind ?? "Select a record"}</span></KeyValue><KeyValue><label>Insert path</label><span><code>{canonical ? "insertFromCatalogEntry → LayerRenderer" : selected?.path ?? "—"}</code></span></KeyValue><KeyValue><label>Style</label><span>{styles.length ? `${styles.length} Style Canon records loaded` : "Theme and shared style evidence pending"}</span></KeyValue><KeyValue><label>Behavior</label><span>{selected?.descr ?? selectedStyle?.summary ?? "Select an item to see its definition."}</span></KeyValue><SectionTitle>Consumers</SectionTitle><UsageLine><i>▣</i> Component Library · Sandbox registry<Verified>verified</Verified></UsageLine><UsageLine><i>✎</i> Office · Code Map and page editor<Verified>verified</Verified></UsageLine><UsageLine><i>◉</i> Public renderer · published pages<Verified>{pageRefsLoading ? "checking" : `${usagePages.length} refs`}</Verified></UsageLine></>}
          {activeTab === "usage" && <><SectionTitle>Published page consumers</SectionTitle>{usagePages.length ? usagePages.map((row, index) => <UsageLine key={`${row.site}/${row.slug}/${row.lang}/${index}`}><i>▣</i><span>{row.site} · {row.slug} · {row.lang}<small>{row.occurrence} · section {row.section + 1}</small></span><Verified>live</Verified></UsageLine>) : <InspectorCopy>{pageRefsLoading ? "Checking published PageModels…" : "No exact published id reference found. Component groups can be cloned into saved page models without retaining their library id, so this result cannot prove a source is safe to retire."}</InspectorCopy>}<ParityCard><b>Retirement gate · not ready</b><p>Show dependent pages here, migrate each one, verify the output, then permit retirement.</p></ParityCard></>}
          {activeTab === "evidence" && <><SectionTitle>Source &amp; provenance</SectionTitle>{selected && <CodeMapEntry entry={selected} onSaved={(next) => setSelected(next)} />}{selectedStyle && <DetailCode>{JSON.stringify(selectedStyle.data, null, 2)}</DetailCode>}{!selected && !selectedStyle && !selectedUse && <InspectorCopy>Select a record to see its source and provenance.</InspectorCopy>}<EvidenceCard><b>Canonical source</b><small><code>{selected?.path ?? selectedStyle?.path ?? selectedUse?.type ?? "Code Map · Style Canon · Component Library"}</code></small></EvidenceCard><EvidenceCard><b>Style Canon</b><small>{styles.slice(0, 5).map((row) => row.name).filter(Boolean).join(" · ") || "Styles load from the existing Code Map database."}</small></EvidenceCard><EvidenceCard><b>Default layer tree</b><small>{sandboxEntry?.summary ?? "Source-linked preview appears when a Sandbox entry is found."}</small></EvidenceCard><ParityCard><b>Retirement gate · not ready</b><p>Old records remain until saved-page use, import paths and visual parity are fully proven.</p></ParityCard></>}
        </InspectorBody>
        <WhyCard><b>Why this pane matters</b><small>The same record connects source, style, render, consumer and replacement evidence. A name match alone never marks an old implementation safe to delete.</small></WhyCard>
      </InspectorPane>
      <AtlasFooter><b>System Atlas · evidence-to-source</b><FooterGate><StateDot $state="blocked" />Map retirement: blocked until parity gates pass</FooterGate><span>Live Code Map · Style Canon · Sandbox · PageModels</span></AtlasFooter>
    </AtlasShell>
  </AtlasRoot>;
}

const AtlasRoot = styled.div`height:100vh;min-height:100vh;display:flex;flex-direction:column;background:${t("bg")};color:${t("text")};font:14px/1.45 var(--font-geist-sans),Inter,ui-sans-serif,system-ui,sans-serif;`;
const AtlasTop = styled.header`height:62px;flex:none;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid ${t("borderStrong")};background:${t("surface")};position:sticky;top:0;z-index:9;@media(max-width:860px){padding:0 10px;gap:9px;}`;
const Brand = styled.div`display:flex;align-items:center;gap:10px;min-width:205px;@media(max-width:1100px){min-width:170px;}@media(max-width:860px){min-width:auto;}@media(max-width:520px){gap:6px;}`;
const BrandMark = styled.div`width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:${t("bg")};font-weight:900;background:linear-gradient(135deg,${colors.cyan},${colors.pink});`;
const BrandText = styled.div`b{font-size:14px;letter-spacing:.12em;}small{display:block;color:${t("textMuted")};font-size:10px;letter-spacing:.12em;}@media(max-width:860px){small{display:none;}}@media(max-width:520px){b{font-size:11px;}}`;
const GlobalSearch = styled.div`flex:1;max-width:650px;display:flex;align-items:center;gap:9px;min-width:140px;background:${t("inputBg")};border:1px solid ${t("borderStrong")};border-radius:10px;padding:8px 12px;color:${t("textMuted")};`;
const SearchGlyph = styled.span`font-size:18px;line-height:1;`;
const GlobalInput = styled.input`border:0;outline:0;background:transparent;flex:1;min-width:40px;color:${t("text")};font:inherit;font-size:12px;&::placeholder{color:${t("textMuted")};}`;
const Shortcut = styled.span`border:1px solid ${t("borderStrong")};border-radius:5px;padding:1px 5px;color:${t("textFaint")};font-size:11px;white-space:nowrap;`;
const TopActions = styled.div`margin-left:auto;display:flex;gap:9px;align-items:center;@media(max-width:1100px){>span:nth-child(2){display:none;}}@media(max-width:860px){>button:first-of-type{display:none;}}@media(max-width:520px){>span:first-child,>button:last-child{display:none;}}`;
const LiveBadge = styled.span`color:${colors.gold};border:1px solid ${glowRgba("gold",.35)};background:${glowRgba("gold",.08)};border-radius:99px;padding:4px 8px;font-size:10px;letter-spacing:.07em;font-weight:700;white-space:nowrap;`;
const SiteScope = styled.span`border:1px solid ${t("borderStrong")};background:${t("inputBg")};padding:7px 10px;border-radius:9px;font-size:12px;white-space:nowrap;`;
const TopButton = styled(SubtleButton)`font-size:12px;white-space:nowrap;`;
const Avatar = styled.div`width:29px;height:29px;flex:none;border-radius:50%;display:grid;place-items:center;background:${glowRgba("cyan",.16)};color:${colors.cyan};font-weight:700;`;
const BackButton = styled(Link)`display:inline-flex;align-items:center;justify-content:center;border:1px solid ${t("borderStrong")};background:${t("inputBg")};border-radius:8px;padding:6px 9px;color:${t("textMuted")};font-size:11px;white-space:nowrap;text-decoration:none;`;
const AtlasShell = styled.div`flex:1;min-height:0;display:grid;grid-template-columns:224px minmax(430px,1fr) 322px;grid-template-rows:minmax(0,1fr) auto;gap:1px;background:${t("borderStrong")};@media(max-width:1100px){grid-template-columns:190px minmax(360px,1fr) 280px;}@media(max-width:860px){grid-template-columns:1fr;grid-template-rows:auto minmax(60vh,1fr) minmax(380px,auto) auto;}`;
const LeftPane = styled.aside`min-width:0;overflow:auto;padding:16px 10px 20px 14px;background:${t("surface")};@media(max-width:860px){display:flex;align-items:center;overflow:auto;padding:6px 10px;gap:3px;border-bottom:1px solid ${t("borderStrong")};.atlas-pane-label,.atlas-pane-divider,.atlas-source-card,.atlas-map-state{display:none;}&>button{width:auto;white-space:nowrap;flex:none;}}`;
const PaneLabel = styled.div`color:${t("textFaint")};font-size:10px;letter-spacing:.13em;text-transform:uppercase;font-weight:800;padding:7px 9px;`;
const MapRow = styled.button<{ $active?: boolean }>`width:100%;display:flex;align-items:center;gap:9px;border:0;text-align:left;padding:8px 9px;border-radius:8px;background:${(p) => p.$active ? t("inputBg") : "transparent"};box-shadow:${(p) => p.$active ? `inset 2px 0 ${colors.cyan}` : "none"};color:${(p) => p.$active ? t("text") : t("textMuted")};font-size:12px;cursor:pointer;&:hover{background:${t("inputBg")};color:${t("text")};}`;
const MapIcon = styled.span`width:20px;flex:none;text-align:center;color:${colors.cyan};`;
const MapCount = styled.span`margin-left:auto;color:${t("textFaint")};font:11px ui-monospace,monospace;white-space:nowrap;`;
const PaneDivider = styled.div`height:1px;background:${t("borderStrong")};margin:10px 8px;`;
const SourceCard = styled.div`margin:12px 7px 4px;padding:9px;border:1px solid ${t("borderStrong")};background:${t("inputBg")};border-radius:9px;font-size:11px;b{display:block;margin-bottom:4px;}small{display:flex;align-items:center;gap:6px;margin-top:5px;color:${t("textMuted")};font-size:9px;}`;
const StatusDot = styled.i`width:6px;height:6px;flex:none;border-radius:50%;background:${colors.green};`;
const MapStateCard = styled.div`margin:18px 7px 0;border:1px solid ${t("borderStrong")};background:${t("surface")};border-radius:10px;padding:10px;`;
const MapStateTitle = styled.h4`margin:0 0 8px;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${t("textMuted")};`;
const MapStateLine = styled.div`display:flex;align-items:center;gap:7px;margin:6px 0;color:${t("textMuted")};font-size:10px;em{font-style:normal;color:${t("textFaint")};margin-left:auto;}`;
const StateDot = styled.i<{ $state: "ready" | "blocked" }>`width:7px;height:7px;flex:none;border-radius:50%;background:${(p) => p.$state === "ready" ? colors.green : colors.gold};`;
const CenterPane = styled.div`min-width:0;min-height:0;overflow:auto;padding:0 18px 24px;background:${t("bg")};scrollbar-width:thin;@media(max-width:860px){padding:0 12px 18px;}`;
const Breadcrumb = styled.div`display:flex;align-items:center;gap:7px;color:${t("textFaint")};font-size:11px;padding:15px 2px;strong{color:${t("textMuted")};font-weight:600;}`;
const ViewHead = styled.div`display:flex;align-items:end;gap:18px;justify-content:space-between;margin:4px 0 14px;`;
const ViewTitle = styled.h1`font-size:22px;letter-spacing:-.03em;margin:0 0 4px;`;
const ViewHint = styled.p`margin:0;color:${t("textMuted")};font-size:12px;`;
const LiveCount = styled.div`border:1px solid ${t("borderStrong")};background:${t("inputBg")};border-radius:8px;padding:6px 9px;color:${t("textMuted")};white-space:nowrap;font-size:11px;b{color:${t("text")};}`;
const ReadyText = styled.span`color:${colors.green};`;
const Filters = styled.div`display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:13px 0;`;
const FilterInput = styled.input`flex:1;min-width:150px;border:1px solid ${t("borderStrong")};border-radius:8px;background:${t("inputBg")};padding:7px 10px;color:${t("text")};font:inherit;font-size:11px;&::placeholder{color:${t("textMuted")};}`;
const FilterButton = styled.button<{ $active?: boolean }>`padding:6px 9px;border:1px solid ${(p) => p.$active ? glowRgba("cyan",.4) : t("borderStrong")};border-radius:7px;background:${(p) => p.$active ? glowRgba("cyan",.08) : t("surface")};color:${(p) => p.$active ? colors.cyan : t("textMuted")};font-size:11px;white-space:nowrap;cursor:pointer;`;
const InlineError = styled.div`padding:8px 10px;border:1px solid ${glowRgba("red",.3)};border-radius:8px;color:${colors.red};font-size:11px;`;
const PartList = styled.div`display:grid;gap:7px;`;
const PartCard = styled.button<{ $selected?: boolean }>`width:100%;display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:center;padding:11px 12px;border:1px solid ${(p) => p.$selected ? glowRgba("cyan",.48) : t("borderStrong")};border-radius:10px;background:${(p) => p.$selected ? glowRgba("cyan",.06) : t("surface")};text-align:left;cursor:pointer;&:hover{border-color:${glowRgba("cyan",.35)};background:${t("inputBg")};}`;
const PartIcon = styled.span<{ $accent: GlowColor }>`height:38px;width:42px;border-radius:8px;display:grid;place-items:center;background:${glowRgba("cyan",.08)};color:${(p) => colors[p.$accent]};font-size:17px;`;
const PartCardBody = styled.span`min-width:0;`;
const PartTitle = styled.b`display:block;font-size:12px;margin:0 0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const PartMeta = styled.span`display:block;color:${t("textMuted")};font:10px/1.4 ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
const PartTags = styled.span`display:flex;gap:5px;flex-wrap:wrap;margin-top:5px;`;
const PartTag = styled.span<{ $tone?: "cyan" | "green" | "gold" }>`font-size:9px;padding:2px 6px;border-radius:5px;background:${(p) => p.$tone ? glowRgba(p.$tone,.08) : t("inputBg")};color:${(p) => p.$tone ? colors[p.$tone] : t("textMuted")};`;
const PartStatus = styled.span<{ $tone: "green" | "gold" }>`color:${(p) => colors[p.$tone]};font-size:10px;white-space:nowrap;`;
const MoreButton = styled(SubtleButton)`justify-self:center;margin:8px auto;font-size:10px;`;
const PreviewBox = styled.section`margin:14px 0;border:1px solid ${t("borderStrong")};border-radius:12px;overflow:hidden;background:${t("surface")};`;
const PreviewTop = styled.div`display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 11px;border-bottom:1px solid ${t("borderStrong")};background:${t("inputBg")};`;
const PreviewHeading = styled.strong`font-size:11px;`;
const PreviewSub = styled.span`color:${t("textMuted")};font:10px ui-monospace,monospace;`;
const PreviewControls = styled.div`margin-left:auto;display:flex;align-items:center;gap:4px;border:1px solid ${t("borderStrong")};border-radius:7px;overflow:hidden;`;
const PreviewButton = styled.button<{ $active: boolean }>`border:0;background:${(p) => p.$active ? t("inputBg") : "transparent"};padding:5px 7px;font-size:10px;color:${(p) => p.$active ? t("text") : t("textMuted")};white-space:nowrap;cursor:pointer;`;
const OpenSandbox = styled(SubtleButton)`font-size:9px;white-space:nowrap;`;
const PreviewStage = styled.div`min-height:265px;padding:19px;display:grid;place-items:center;overflow:auto;background:linear-gradient(45deg,${glowRgba("cyan",.025)} 25%,transparent 25%),linear-gradient(-45deg,${glowRgba("cyan",.025)} 25%,transparent 25%),linear-gradient(45deg,transparent 75%,${glowRgba("cyan",.025)} 75%),linear-gradient(-45deg,transparent 75%,${glowRgba("cyan",.025)} 75%),${t("surface")};background-size:18px 18px;background-position:0 0,0 9px,9px -9px,-9px 0;`;
const PreviewMessage = styled.p`margin:0;padding:14px;color:${t("textMuted")};font-size:11px;line-height:1.5;`;
const LayerTree = styled.div`width:min(520px,100%);border:1px solid ${t("borderStrong")};border-radius:10px;background:${t("surface")};padding:12px;`;
const LayerNode = styled.div<{ $child?: boolean }>`padding:7px 8px;border-radius:6px;margin:4px 0;color:${t("textMuted")};background:${t("inputBg")};font:10px ui-monospace,monospace;${(p) => p.$child ? `margin-left:18px;border-left:2px solid ${glowRgba("cyan",.3)};` : ""}b{color:${colors.cyan};}`;
const DemoCard = styled.div`width:min(520px,100%);padding:14px;border:1px solid ${t("borderStrong")};border-radius:10px;background:${t("surface")};`;
const StyleCanvas = styled.div`width:min(480px,100%);display:grid;gap:9px;padding:18px;border:1px solid ${t("borderStrong")};border-radius:12px;background:${t("inputBg")};b{font-size:18px;}span{font-size:11px;color:${t("textMuted")};}code{font-size:9px;color:${t("textFaint")};}`;
const PreviewFoot = styled.div`padding:8px 11px;border-top:1px solid ${t("borderStrong")};display:flex;justify-content:space-between;gap:9px;color:${t("textMuted")};font-size:10px;b{color:${colors.cyan};}`;
const PreviewLink = styled.button`border:0;background:transparent;color:${colors.cyan};font-size:10px;white-space:nowrap;cursor:pointer;`;
const SourceNotice = styled.div`padding:8px;border:1px solid ${t("borderStrong")};border-radius:8px;background:${t("inputBg")};margin:8px 0;b{display:block;font-size:10px;margin-bottom:4px;}small{display:block;color:${t("textMuted")};font-size:9px;line-height:1.5;}`;
const EmptyState = styled.div`padding:20px;text-align:center;color:${t("textMuted")};font-size:11px;`;
const InspectorPane = styled.aside`min-width:0;overflow:auto;padding:17px 15px 25px;background:${t("surface")};@media(max-width:860px){border-top:1px solid ${t("borderStrong")};}`;
const InspectorHeader = styled.div`display:flex;align-items:start;gap:9px;`;
const InspectorIcon = styled.div<{ $c: GlowColor }>`width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:8px;background:${glowRgba("cyan",.08)};color:${(p) => colors[p.$c]};font-size:17px;`;
const InspectorIdentity = styled.div`min-width:0;h2{font-size:16px;margin:1px 0 3px;overflow-wrap:anywhere;}p{color:${t("textMuted")};font:10px ui-monospace,monospace;margin:0;overflow-wrap:anywhere;}`;
const InspectorActions = styled.div`display:flex;gap:5px;margin-left:auto;`;
const IconButton = styled.button`border:1px solid ${t("borderStrong")};background:${t("inputBg")};border-radius:7px;padding:5px 7px;color:${t("textMuted")};`;
const KindBadges = styled.div`display:flex;flex-wrap:wrap;gap:5px;margin:11px 0;`;
const Badge = styled.span<{ $tone?: "cyan" | "green" | "gold" }>`border:1px solid ${(p) => p.$tone ? glowRgba(p.$tone,.25) : t("borderStrong")};border-radius:6px;padding:4px 6px;font-size:9px;color:${(p) => p.$tone ? colors[p.$tone] : t("textMuted")};`;
const InspectTabs = styled.div`display:flex;gap:4px;border-bottom:1px solid ${t("borderStrong")};margin:13px 0 12px;`;
const InspectTab = styled.button<{ $active: boolean }>`background:transparent;border:0;border-bottom:2px solid ${(p) => p.$active ? colors.cyan : "transparent"};padding:8px 6px;color:${(p) => p.$active ? t("text") : t("textMuted")};font-size:10px;cursor:pointer;`;
const InspectorBody = styled.div`font-size:10px;`;
const SectionTitle = styled.h4`font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:${t("textMuted")};margin:15px 0 6px;`;
const KeyValue = styled.div`display:grid;grid-template-columns:82px minmax(0,1fr);gap:6px;font-size:10px;margin:6px 0;label{color:${t("textFaint")};}span{color:${t("textMuted")};overflow-wrap:anywhere;}`;
const UsageLine = styled.div`display:flex;align-items:center;gap:7px;padding:6px 1px;border-bottom:1px solid ${t("border")};font-size:10px;color:${t("textMuted")};i{font-style:normal;color:${colors.cyan};}small{display:block;margin-top:3px;color:${t("textFaint")};}span{min-width:0;}`;
const Verified = styled.span`margin-left:auto;color:${colors.green};font-size:9px;white-space:nowrap;`;
const InspectorCopy = styled.p`color:${t("textMuted")};font-size:10px;line-height:1.5;`;
const EvidenceCard = styled.div`padding:8px;border:1px solid ${t("borderStrong")};border-radius:8px;background:${t("inputBg")};margin:7px 0;b{font-size:10px;display:block;margin-bottom:3px;}small{display:block;color:${t("textMuted")};font-size:9px;overflow-wrap:anywhere;}`;
const ParityCard = styled.div`border:1px solid ${glowRgba("gold",.3)};background:${glowRgba("gold",.05)};border-radius:9px;padding:9px;margin-top:12px;b{display:block;color:${colors.gold};font-size:10px;}p{color:${t("textMuted")};font-size:9px;margin:4px 0 0;line-height:1.4;}`;
const DetailCode = styled.pre`margin:7px 0;padding:9px;max-height:180px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:9px/1.5 ui-monospace,monospace;color:${t("textMuted")};background:${t("inputBg")};border-radius:8px;`;
const WhyCard = styled.div`margin-top:18px;padding:9px;border:1px solid ${t("borderStrong")};background:${t("inputBg")};border-radius:9px;b{display:block;margin-bottom:4px;font-size:10px;}small{display:block;color:${t("textMuted")};font-size:9px;line-height:1.45;}`;
const AtlasFooter = styled.footer`grid-column:1/-1;background:${t("surface")};border-top:1px solid ${t("borderStrong")};padding:11px 18px;display:flex;align-items:center;gap:13px;color:${t("textMuted")};font-size:10px;b{color:${t("text")};}span:last-child{margin-left:auto;}@media(max-width:860px){flex-wrap:wrap;}`;
const FooterGate = styled.span`display:flex;align-items:center;gap:5px;`;
