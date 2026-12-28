"use client";
// Code Map — the readable face of the generated code directory (utils/scripts/code-map/README.md).
// One framed panel inside the Office view: a search box on top, a side menu (what it is · who is
// changing it · where it lives) and the results beside it. The same database answers
// `where <keyword>` in a terminal and the `where` MCP tool, so a description written here shows
// up there too. API: /api/code-map/*. The whole view rides in ?view= so it can be shared by link.
import { useCallback, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import Link from "next/link";
import { Input, SubtleButton } from "@/app/styled";
import { SearchIcon } from "@/app/components/icons";
import PanelPage, { PanelBar as Bar, PanelFilter as Filter, PanelList as List, PanelMeta as Meta, PanelNote as Note } from "@/app/components/PanelPage";
import { initialPageView, usePublishPageView, parseView, viewString } from "@/app/lib/pageView";
import { t } from "@/app/theme";
import CodeMapEntry from "./CodeMapEntry";
import CodeMapOverview from "./CodeMapOverview";
import CodeMapSidebar from "./CodeMapSidebar";
import { EMPTY, kindLabel, type Entry, type Facets, type View } from "./codeMapShared";

const PAGE_SIZE = 40;
const SearchWrap = styled.div`
  position: relative; flex: 1; min-width: 220px; max-width: 720px;
  svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); opacity: 0.5; pointer-events: none; }
  input { padding-left: 40px; }
`;
const AppHead = styled.h2`margin: 8px 0 0; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: ${t("textFaint")};`;

export default function CodeMapClient() {
  const [view, setView] = useState<View>(() => parseView(initialPageView(), EMPTY));
  const [facets, setFacets] = useState<Facets | null>(null);
  const [rows, setRows] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDecide, setToDecide] = useState(0); // log entries waiting for Gio or Marthe
  const [menuOpen, setMenuOpen] = useState(false);
  const publish = usePublishPageView();
  const seq = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/code-map/facets", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => (j.ok ? setFacets(j) : setError(j.error ?? "Code map unavailable")))
      .catch(() => setError("Code map unavailable"));
  }, []);

  useEffect(() => {
    fetch("/api/governance?view=log", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setToDecide(j.counts?.review ?? 0))
      .catch(() => { /* the map works without the count */ });
  }, []);

  const load = useCallback(async (v: View, offset: number) => {
    const mine = ++seq.current;
    setLoading(true);
    const p = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
    (Object.keys(v) as (keyof View)[]).forEach((k) => { if (v[k]) p.set(k, v[k]); });
    try {
      const j = await (await fetch(`/api/code-map/search?${p}`, { cache: "no-store" })).json();
      if (mine !== seq.current) return;
      if (!j.ok) throw new Error(j.error ?? "Search failed");
      setError(null);
      setTotal(j.total);
      setRows((prev) => (offset ? [...prev, ...j.results] : j.results));
    } catch (e) {
      if (mine === seq.current) setError(String((e as Error).message));
    } finally {
      if (mine === seq.current) setLoading(false);
    }
  }, []);

  const hasView = !!(view.q || view.kind || view.app || view.lane);
  useEffect(() => {
    publish(viewString(view, EMPTY));
    if (!hasView) { setRows([]); setTotal(0); return; }
    setLoading(true); // from the first keystroke, so the pane never says "nothing matches" before it has looked
    const id = setTimeout(() => void load(view, 0), 180);
    return () => clearTimeout(id);
  }, [view, hasView, load, publish]);

  // "/" jumps to the search box from anywhere on the page
  useEffect(() => {
    const doc = inputRef.current?.ownerDocument ?? document;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || el?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    doc.addEventListener("keydown", onKey);
    return () => doc.removeEventListener("keydown", onKey);
  }, []);

  const set = (patch: Partial<View> | null) => {
    setView((v) => (patch ? { ...v, ...patch } : EMPTY));
    setMenuOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  };
  const groupByApp = hasView && !view.q && !view.app && view.kind !== "artifact"; // no words: the list comes back in app order, so it reads better under app headings

  return (
    <PanelPage
      title="Code Map" accent="cyan" sideLabel="Browse" sideOpen={menuOpen} onSideOpen={setMenuOpen} mainRef={mainRef}
      head={(<>
        <SearchWrap>
          <SearchIcon size={16} />
          <Input
            ref={inputRef} autoFocus $accent="cyan" value={view.q} aria-label="Search the code map"
            placeholder="Find a screen, component, table, word, script…  ( / )"
            onChange={(e) => setView((v) => ({ ...v, q: e.target.value }))}
          />
        </SearchWrap>
        <SystemAtlasLink href="/dashboard/system-atlas">System Atlas ↗</SystemAtlasLink>
      </>)}
      side={<CodeMapSidebar facets={facets} view={view} toDecide={toDecide} onPick={set} />}
    >
      {error ? (
        <Note role="alert">{error}</Note>
      ) : !hasView ? (
        facets ? <CodeMapOverview facets={facets} onPick={set} /> : <Note>Loading the map…</Note>
      ) : (
        <>
          <Bar>
            {view.q && <Filter type="button" aria-label="Clear the words" onClick={() => set({ q: "" })}>“{view.q}”</Filter>}
            {view.kind && <Filter type="button" aria-label="Clear the kind" onClick={() => set({ kind: "" })}>{kindLabel(view.kind)}</Filter>}
            {view.lane && <Filter type="button" aria-label="Clear the lane" onClick={() => set({ lane: "" })}>changed in {view.lane}</Filter>}
            {view.app && <Filter type="button" aria-label="Clear the app" onClick={() => set({ app: "" })}>in {view.app}</Filter>}
            <Meta>{loading ? "Searching…" : `${total.toLocaleString()} ${total === 1 ? "match" : "matches"}`}</Meta>
          </Bar>
          <List>
            {rows.map((r, i) => (
              <div key={`${r.sid}|${r.lane ?? ""}`} style={{ display: "contents" }}>
                {groupByApp && r.app !== rows[i - 1]?.app && <AppHead>{r.app}</AppHead>}
                <CodeMapEntry entry={r} onSaved={(next) => setRows((all) => all.map((x) => (x.sid === next.sid ? { ...x, human: next.human, human_by: next.human_by, human_at: next.human_at } : x)))} />
              </div>
            ))}
          </List>
          {!loading && !rows.length && <Note>Nothing matches. Try fewer words, or clear a filter above.</Note>}
          {rows.length < total && (
            <Bar><SubtleButton type="button" disabled={loading} onClick={() => void load(view, rows.length)}>Show more</SubtleButton></Bar>
          )}
        </>
      )}
    </PanelPage>
  );
}

const SystemAtlasLink = styled(Link)`
  display: inline-flex; align-items: center; justify-content: center; white-space: nowrap;
  border: 1px solid ${t("borderStrong")}; border-radius: 8px; background: ${t("inputBg")};
  color: ${t("text")}; padding: 7px 10px; font-size: 12px; text-decoration: none;
  &:hover { border-color: ${t("borderStrong")}; background: ${t("surfaceAlt")}; }
`;
