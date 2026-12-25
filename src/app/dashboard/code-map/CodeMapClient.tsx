"use client";
// Code Map — the readable face of the generated code directory (utils/scripts/code-map/README.md).
// One framed panel inside the Office view: a search box on top, a side menu (what it is · who is
// changing it · where it lives) and the results beside it. The same database answers
// `where <keyword>` in a terminal and the `where` MCP tool, so a description written here shows
// up there too. API: /api/code-map/*. The whole view rides in ?view= so it can be shared by link.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import { Input, PillButton, SubtleButton } from "@/app/styled";
import { SearchIcon } from "@/app/components/icons";
import NeonX from "@/app/components/NeonX";
import TopNav from "@/app/components/TopNav";
import { initialPageView, usePublishPageView } from "@/app/lib/pageView";
import { colors, glowRgba, glowShadow, t } from "@/app/theme";
import CodeMapEntry from "./CodeMapEntry";
import CodeMapOverview from "./CodeMapOverview";
import CodeMapSidebar from "./CodeMapSidebar";
import CodeMapReuseLog from "./CodeMapReuseLog";
import { EMPTY, kindLabel, parseView, viewString, type Entry, type Facets, type ReuseLog, type View } from "./codeMapShared";

const PAGE_SIZE = 40;
const NAV_H = 80; // Office's fixed top bar; 36px each side is the drawer-tab gutter (dashboard/layout.tsx)

/* The stage places the frame clear of the top bar, the drawer tabs and the terminal button. */
const Stage = styled.div<{ $bare: boolean }>`
  box-sizing: border-box; height: 100vh;
  padding: ${(p) => (p.$bare ? "0" : `${NAV_H + 12}px 0 16px 36px`)};
  margin-right: ${(p) => (p.$bare ? "-2.25rem" : "0")}; /* bare: give back the layout's drawer gutter */
  @media (max-width: 860px) { height: auto; min-height: 100vh; }
`;
const Frame = styled.section<{ $bare: boolean }>`
  height: 100%; margin: 0 auto; display: flex; flex-direction: column; overflow: hidden; background: ${t("surface")};
  ${(p) => (p.$bare ? "" : `max-width: 1400px; border: 1px solid ${glowRgba("cyan", 0.3)}; border-radius: 14px; box-shadow: ${glowShadow("cyan", 40, 0.1)};`)}
`;
const Head = styled.header`
  display: flex; align-items: center; gap: 14px; padding: 10px 14px; flex-shrink: 0;
  border-bottom: 1px solid ${glowRgba("cyan", 0.2)}; background: ${glowRgba("cyan", 0.05)};
  @media (max-width: 860px) { flex-wrap: wrap; }
`;
const Title = styled.h1`margin: 0; font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: ${colors.cyan}; white-space: nowrap;`;
const SearchWrap = styled.div`
  position: relative; flex: 1; min-width: 220px; max-width: 720px;
  svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); opacity: 0.5; pointer-events: none; }
  input { padding-left: 40px; }
`;
const CloseSlot = styled.div`margin-left: auto; display: flex; flex-shrink: 0;`;
const MenuBtn = styled(PillButton)`display: none; @media (max-width: 860px) { display: inline-flex; }`;
const Body = styled.div`flex: 1; min-height: 0; display: flex; @media (max-width: 860px) { flex-direction: column; }`;
const SideSlot = styled.div<{ $open: boolean }>`
  display: flex; min-height: 0;
  @media (max-width: 860px) { display: ${(p) => (p.$open ? "flex" : "none")}; }
`;
/* a div, not <main>: Office's global `main` rule adds its own top/left padding */
const Main = styled.div`flex: 1; min-width: 0; overflow-y: auto; padding: 16px 18px 76px; display: grid; gap: 12px; align-content: start; scrollbar-width: thin;`;
const Bar = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap; min-height: 26px;`;
const Filter = styled.button`
  all: unset; cursor: pointer; padding: 3px 10px; border-radius: 999px; font-size: 12px;
  border: 1px solid ${glowRgba("cyan", 0.35)}; background: ${glowRgba("cyan", 0.08)};
  &::after { content: "×"; margin-left: 7px; opacity: 0.6; }
  &:hover, &:focus-visible { border-color: ${colors.cyan}; }
`;
const Meta = styled.p`margin: 0 0 0 auto; font-size: 12px; opacity: 0.6;`;
const Note = styled.p`margin: 0; font-size: 13px; opacity: 0.65;`;
const AppHead = styled.h2`margin: 8px 0 0; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: ${t("textFaint")};`;
const List = styled.div`display: grid; gap: 8px;`;

export default function CodeMapClient() {
  const params = useSearchParams();
  const router = useRouter();
  const bare = params?.get("embedded") === "1" || params?.get("popout") === "1"; // inside the dashboard's page modal: it frames us
  const [view, setView] = useState<View>(() => parseView(initialPageView()));
  const [facets, setFacets] = useState<Facets | null>(null);
  const [rows, setRows] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<ReuseLog | null>(null);
  const [logError, setLogError] = useState<string | null>(null); // its own: a missing log must not blank the map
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

  const loadLog = useCallback(async () => {
    try {
      const j = await (await fetch("/api/code-map/reuse", { cache: "no-store" })).json();
      if (!j.ok) throw new Error(j.error ?? "Reuse log unavailable");
      setLog(j);
      setLogError(null);
    } catch (e) {
      setLogError(String((e as Error).message));
    }
  }, []);
  useEffect(() => { void loadLog(); }, [loadLog]);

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
    publish(viewString(view));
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
    setView((v) => (patch ? { ...v, log: "", ...patch } : EMPTY)); // any other pick leaves the reuse log
    setMenuOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  };
  const groupByApp = hasView && !view.q && !view.app && view.kind !== "artifact"; // no words: the list comes back in app order, so it reads better under app headings

  return (
    <>
      <TopNav />
      <Stage $bare={bare}>
        <Frame $bare={bare} aria-label="Code Map">
          <Head>
            {!bare && <Title>Code Map</Title>}
            <SearchWrap>
              <SearchIcon size={16} />
              <Input
                ref={inputRef} autoFocus $accent="cyan" value={view.q} aria-label="Search the code map"
                placeholder="Find a screen, component, table, word, script…  ( / )"
                onChange={(e) => setView((v) => ({ ...v, log: "", q: e.target.value }))}
              />
            </SearchWrap>
            <MenuBtn type="button" $color="cyan" $active={menuOpen} onClick={() => setMenuOpen((v) => !v)}>Browse</MenuBtn>
            {/* standalone only: the dashboard's page modal has its own X. Back to the dashboard that holds the tile. */}
            {!bare && <CloseSlot><NeonX accent="cyan" title="Close" onClick={() => router.push("/dashboard")} /></CloseSlot>}
          </Head>
          <Body>
            <SideSlot $open={menuOpen}>
              <CodeMapSidebar facets={facets} view={view} toReview={log?.counts.pending ?? 0} onPick={set} />
            </SideSlot>
            <Main ref={mainRef} role="main">
              {view.log ? (
                logError ? <Note role="alert">{logError}</Note> : log ? <CodeMapReuseLog log={log} status={view.log} onPick={(status) => set({ log: status })} onChanged={loadLog} /> : <Note>Loading the reuse log…</Note>
              ) : error ? (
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
            </Main>
          </Body>
        </Frame>
      </Stage>
    </>
  );
}
