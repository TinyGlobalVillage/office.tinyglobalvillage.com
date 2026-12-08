"use client";
// Code Map — the readable face of the generated code directory (utils/scripts/code-map/README.md).
// Search by keyword, browse by app / kind / lane, and write the human description of any entry.
// The same database answers `where <keyword>` in a terminal and the `where` MCP tool in Claude
// sessions, so a description written here shows up there too. API: /api/code-map/*.
// The whole view (words + filters) rides in ?view= so a search can be shared by link.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { GlowButton, Input, Label, PillButton, SubtleButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { ArrowRightIcon, CheckIcon, CopyIcon, EditIcon, SearchIcon } from "@/app/components/icons";
import TopNav from "@/app/components/TopNav";
import { initialPageView, usePublishPageView } from "@/app/lib/pageView";
import { colors, rgb, t, type GlowColor } from "@/app/theme";

type Entry = {
  sid: string; kind: string; name: string; app: string; path: string; line: number; descr: string;
  lane: string | null; lanes: string[]; human: string | null; human_by: string | null; human_at: string | null;
  artifact?: { url?: string | null; verdict?: string | null; reasons?: string[] } | null; // kind "artifact" rows only
};
type Facets = {
  apps: { app: string; count: number }[];
  kinds: { kind: string; count: number }[];
  lanes: { lane: string; files: number; entries: number }[];
  meta: Record<string, string>;
  described: number;
};
type View = { q: string; kind: string; app: string; lane: string };

const PAGE_SIZE = 40;
const KIND_ORDER = ["component", "hook", "function", "page", "api", "table", "type", "package", "vocab", "procedure", "script", "doc", "breadcrumb", "artifact"];
const KIND_GLOW: Record<string, GlowColor> = {
  component: "pink", hook: "violet", function: "cyan", class: "cyan", page: "green", api: "green", table: "gold",
  package: "gold", export: "gold", vocab: "orange", procedure: "orange", breadcrumb: "orange", script: "cyan", artifact: "gold",
};

const Page = styled.div`padding: 24px; display: grid; gap: 14px; max-width: 1180px; margin: 0 auto;`;
const Row = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;
const SearchWrap = styled.div`position: relative; flex: 1; min-width: 240px; svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); opacity: 0.5; pointer-events: none; } input { padding-left: 40px; }`;
const Select = styled.select`
  padding: 0.7rem 0.9rem; border-radius: 0.75rem; font-size: 0.8rem; color: ${t("text")};
  background: ${t("inputBg")}; border: 1px solid ${t("borderStrong")}; outline: none; max-width: 260px;
`;
const Meta = styled.p`margin: 0; font-size: 12px; opacity: 0.6;`;
const List = styled.div`display: grid; gap: 0; border-top: 1px solid ${t("border")};`;
const Item = styled.div`
  display: grid; grid-template-columns: 92px 1fr auto; gap: 4px 12px; padding: 10px 6px; align-items: start;
  border-bottom: 1px solid ${t("border")};
  &:hover { background: rgba(${rgb.cyan}, 0.05); }
  @media (max-width: 640px) { grid-template-columns: 1fr auto; }
`;
const Kind = styled.span<{ $c: GlowColor }>`
  justify-self: start; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
  text-transform: uppercase; color: ${(p) => colors[p.$c]}; background: rgba(${(p) => rgb[p.$c]}, 0.12);
  border: 1px solid rgba(${(p) => rgb[p.$c]}, 0.3);
`;
const Name = styled.div`font-weight: 700; font-size: 14px; word-break: break-word;`;
const Where = styled.code`font-size: 12px; opacity: 0.75; word-break: break-all;`;
const Desc = styled.div`font-size: 13px; opacity: 0.7; margin-top: 2px;`;
const Human = styled.div`font-size: 13px; margin-top: 4px; padding-left: 8px; border-left: 2px solid ${colors.gold}; white-space: pre-wrap;`;
const By = styled.span`font-size: 11px; opacity: 0.55; margin-left: 6px;`;
const LaneTag = styled.span`
  display: inline-block; margin-left: 8px; padding: 1px 7px; border-radius: 999px; font-size: 10px; font-weight: 700;
  color: ${colors.violet}; background: rgba(${rgb.violet}, 0.12); border: 1px solid rgba(${rgb.violet}, 0.3); vertical-align: middle;
`;
const Tools = styled.div`display: flex; gap: 2px;`;
const Body = styled.div`min-width: 0;`;

function parseView(raw: string | null): View {
  const p = new URLSearchParams(raw ?? "");
  return { q: p.get("q") ?? "", kind: p.get("kind") ?? "", app: p.get("app") ?? "", lane: p.get("lane") ?? "" };
}
function viewString(v: View): string | null {
  const p = new URLSearchParams();
  (Object.keys(v) as (keyof View)[]).forEach((k) => { if (v[k]) p.set(k, v[k]); });
  return p.toString() || null;
}

function EntryRow({ entry, onSaved }: { entry: Entry; onSaved: (e: Entry) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.human ?? "");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const where = `${entry.path}:${entry.line}`;
  const openUrl = /^https?:\/\//i.test(entry.artifact?.url ?? "") ? (entry.artifact?.url as string) : null;

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/code-map/describe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: entry.sid, text: draft }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error ?? "failed");
      onSaved({ ...entry, human: j.human, human_by: j.human_by, human_at: j.human_at });
      setEditing(false);
    } catch (e) {
      showNotice({ title: "Couldn’t save", message: String((e as Error).message) });
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(where);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      showNotice({ title: "Couldn’t copy", message: where });
    }
  };

  return (
    <Item>
      <Kind $c={KIND_GLOW[entry.kind] ?? "cyan"}>{entry.kind}</Kind>
      <Body>
        <Name>
          {entry.name}
          {entry.lane && <LaneTag>new in {entry.lane}</LaneTag>}
          {entry.lanes.map((l) => <LaneTag key={l}>changed in {l}</LaneTag>)}
        </Name>
        <Where>{where}</Where>
        {entry.descr && <Desc>{entry.descr}</Desc>}
        {editing ? (
          <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
            <TextArea
              rows={3} autoFocus value={draft} maxLength={2000} $accent="gold"
              placeholder="What is this, in our words? (leave empty to remove)"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") { setEditing(false); setDraft(entry.human ?? ""); }
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void save();
              }}
            />
            <Row>
              <GlowButton type="button" $color="gold" disabled={busy} onClick={save}>Save</GlowButton>
              <SubtleButton type="button" onClick={() => { setEditing(false); setDraft(entry.human ?? ""); }}>Cancel</SubtleButton>
            </Row>
          </div>
        ) : entry.human ? (
          <Human>
            {entry.human}
            {entry.human_by && <By>— {entry.human_by}{entry.human_at ? `, ${entry.human_at.slice(0, 10)}` : ""}</By>}
          </Human>
        ) : null}
      </Body>
      <Tools>
        {openUrl && (
          <IconButton label="Open artifact" onClick={() => window.open(openUrl, "_blank", "noopener,noreferrer")}>
            <ArrowRightIcon size={15} />
          </IconButton>
        )}
        <IconButton label={copied ? "Copied" : "Copy path"} onClick={copy}>
          {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
        </IconButton>
        <IconButton label={entry.human ? "Edit description" : "Add description"} onClick={() => setEditing(true)}>
          <EditIcon size={15} />
        </IconButton>
      </Tools>
    </Item>
  );
}

export default function CodeMapClient() {
  const [view, setView] = useState<View>(() => parseView(initialPageView()));
  const [facets, setFacets] = useState<Facets | null>(null);
  const [rows, setRows] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const publish = usePublishPageView();
  const seq = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch("/api/code-map/facets", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => (j.ok ? setFacets(j) : setError(j.error ?? "Code map unavailable")))
      .catch(() => setError("Code map unavailable"));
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
    publish(viewString(view));
    if (!hasView) { setRows([]); setTotal(0); return; }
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

  const set = (patch: Partial<View>) => setView((v) => ({ ...v, ...patch }));
  const kinds = useMemo(() => {
    const have = new Set((facets?.kinds ?? []).map((k) => k.kind));
    return KIND_ORDER.filter((k) => have.has(k));
  }, [facets]);

  return (
    <>
      <TopNav />
      <Page>
        <Row>
          <SearchWrap>
            <SearchIcon size={16} />
            <Input
              ref={inputRef} autoFocus $accent="cyan" value={view.q} aria-label="Search the code map"
              placeholder="Search a component, hook, page, API route, package, term, script…  ( / )"
              onChange={(e) => set({ q: e.target.value })}
            />
          </SearchWrap>
          <Select aria-label="App or package" value={view.app} onChange={(e) => set({ app: e.target.value })}>
            <option value="">Every app & package</option>
            {(facets?.apps ?? []).map((a) => <option key={a.app} value={a.app}>{a.app} ({a.count})</option>)}
          </Select>
        </Row>

        <Row>
          <Label>Kind</Label>
          {kinds.map((k) => (
            <PillButton key={k} type="button" $color={KIND_GLOW[k] ?? "cyan"} $active={view.kind === k} onClick={() => set({ kind: view.kind === k ? "" : k })}>
              {k}
            </PillButton>
          ))}
        </Row>

        {!!facets?.lanes.length && (
          <Row>
            <Label>Lane</Label>
            {facets.lanes.filter((l) => l.entries > 0 || view.lane === l.lane).map((l) => (
              <PillButton key={l.lane} type="button" $color="violet" $active={view.lane === l.lane} onClick={() => set({ lane: view.lane === l.lane ? "" : l.lane })}>
                {l.lane} · {l.entries}
              </PillButton>
            ))}
          </Row>
        )}

        {error ? (
          <Meta role="alert">{error}</Meta>
        ) : !hasView ? (
          <Meta>
            {facets
              ? `${Number(facets.meta.symbols ?? 0).toLocaleString()} entries across ${facets.apps.length} apps & packages · ${facets.described} described by us · updated ${(facets.meta.updated_at ?? "").replace("T", " ").slice(0, 16)}. Type a word, or pick an app, kind or lane to browse. In a terminal: where <keyword>.`
              : "Loading the map…"}
          </Meta>
        ) : (
          <Meta>{loading && !rows.length ? "Searching…" : `${total.toLocaleString()} ${total === 1 ? "match" : "matches"}`}</Meta>
        )}

        {!!rows.length && (
          <List>
            {rows.map((r) => (
              <EntryRow key={`${r.sid}|${r.lane ?? ""}`} entry={r} onSaved={(next) => setRows((all) => all.map((x) => (x.sid === next.sid ? { ...x, human: next.human, human_by: next.human_by, human_at: next.human_at } : x)))} />
            ))}
          </List>
        )}
        {rows.length < total && (
          <Row>
            <SubtleButton type="button" disabled={loading} onClick={() => void load(view, rows.length)}>Show more</SubtleButton>
          </Row>
        )}
      </Page>
    </>
  );
}
