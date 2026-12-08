"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import TopNav from "../components/TopNav";
import UsersCard from "../components/UsersCard";
import AnnouncementsPanel from "../components/AnnouncementsPanel";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import {
  OFFICE_TILES,
  tilesFor,
  TILE_GROUPS,
  TILE_GROUP_ACCENT,
  OFFICE_CHILDREN,
  tileMatchScore,
  dispatchTileAction,
  shareUrlForTile,
  type OfficeTileGroup,
} from "../components/dashboardTiles";
import CopyLinkButton from "../components/CopyLinkButton";
import { TILE_PARAM, VIEW_PARAM, tileUrlFor } from "@/app/lib/tileUrl";
import { SearchIcon } from "../components/icons";
import { useIsStaff } from "../lib/useIsStaff";
import { rgb, type GlowColor } from "@/app/theme";
import { Main, Hero, HeroTitle, HeroSub, SBDMWrap, SBDMBar, SBDMIcon, SBDMInput, SBDMArrow, SBDMPanel, SBDMInnerBar, SBDMInnerInput, SBDMSortBtn, SBDMList, SBDMItem, SBDMDot, SBDMSub, SectionTile, TilesTile, MasterAdl, MasterBody, SectionHeader, SectionTitle, TilesTitle, TileCategory, TileCategoryHeader, TileCategoryToggle, TileCategoryAddm, TileCategorySort, TileCategoryTitle, TileCategoryCount, TileCategoryRule, EclRow, EclLabel, EclSwitch, TileGrid, TileSlot, TileCopy, TileOuter, TileLabel, TileSub, EmptyTiles, ActivitySub, ActivityDivider, ActivityRow, ActivityTime, ActivityType, ActivityText, MoreLabel } from "./page.styles";

// Renders only while a tile page is open — its own chunk (stack-efficiency P2).
const DashboardPageModal = dynamic(() => import("../components/DashboardPageModal"), { ssr: false });

type DashTile = {
  key: string;
  title: string;
  subtitle: string;
  glow: GlowColor;
  icon: React.ReactNode;
  group?: OfficeTileGroup;
  pageKey?: string;
  onClick?: () => void;
  /** Set on child surfaces (a modal inside a tile) — searchable, not shown idle. */
  childOf?: string;
  detail?: string;
  /** OFFICE_TILES key this row links to — a child shares its PARENT's key + detail. */
  shareKey: string;
};

type ActivityEvent = {
  timeLabel: string;
  actor: string;
  event: string;
  type: "pm2" | "git" | "system";
};

const TILES_COLLAPSED_KEY = "tgv_dash_tiles_collapsed";
// Per-category collapse for the tile grid (Gio 2026-08-02) — one JSON map so a
// new category doesn't need a new storage key.
const TILE_GROUPS_COLLAPSED_KEY = "tgv_dash_tile_groups_collapsed";
// Per-category sort order. Same shape and the same reason as the collapse map
// above: one JSON blob keyed by category name, so adding a category to
// TILE_GROUPS never means adding a storage key here.
const TILE_GROUPS_SORT_KEY = "tgv_dash_tile_groups_sort";
const TEAM_COLLAPSED_KEY = "tgv_dash_team_collapsed";
const ACTIVITY_COLLAPSED_KEY = "tgv_dash_activity_collapsed";
const MASTER_COLLAPSED_KEY = "tgv_dash_master_collapsed";

/**
 * How one tile category is ordered. "default" is the registry's own order,
 * which is curated rather than incidental (see the comment on TILE_GROUPS in
 * dashboardTiles.tsx — the things you reach for daily come first), so it has to
 * stay reachable. That is the whole reason this is a three-state cycle and not
 * the two-state A-Z/Z-A toggle used elsewhere on this page: with only two
 * states, one click would throw away the curated order for good.
 */
type TileSortMode = "default" | "az" | "za";

const SORT_NEXT: Record<TileSortMode, TileSortMode> = {
  default: "az",
  az: "za",
  za: "default",
};

/** The button's face. It names the mode a click MOVES you to — see TileCategorySort. */
const SORT_ACTION: Record<TileSortMode, string> = {
  default: "DEFAULT",
  az: "A-Z",
  za: "Z-A",
};

/** Prose for the tooltip, which is where the mode you are currently IN is spelled out. */
const SORT_IS: Record<TileSortMode, string> = {
  default: "in the dashboard's own order",
  az: "A-Z",
  za: "Z-A",
};

/**
 * Order one category's tiles. Suggest stays pinned last in every mode, exactly
 * as the picker panel pins it: it is an action rather than a room, and letting
 * the alphabet drop it into the middle of the grid makes the grid read as if a
 * tile went missing.
 */
function sortTiles(list: DashTile[], mode: TileSortMode): DashTile[] {
  if (mode === "default") return list;
  const dir = mode === "az" ? 1 : -1;
  return [...list].sort((a, b) => {
    if (a.key === "Suggest") return 1;
    if (b.key === "Suggest") return -1;
    return dir * a.title.localeCompare(b.title);
  });
}

/* SVG filter that rasterizes text then subtracts an eroded inner copy, so the
   outline is one unified hollow shape — adjacent glyph stems (e.g. "ff") merge
   instead of showing per-glyph outlines. */
const HeroFilterDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <filter id="tgv-hero-outline" x="-5%" y="-5%" width="110%" height="110%">
        <feMorphology operator="erode" radius="1.5" in="SourceAlpha" result="inner" />
        <feComposite operator="out" in="SourceGraphic" in2="inner" />
      </filter>
    </defs>
  </svg>
);

const TilesHeader = SectionHeader;

/* ── Tile deep-linking ─────────────────────────────────────────────
   Tiles open an in-page modal over /dashboard, so without this the address bar
   says "/dashboard" no matter what you are looking at and there is nothing to
   send anyone. `?tile=<pageKey>` names the open tile and `?view=<sub>` the panel
   inside it, so a link opens straight to where the sender was.

   Deliberately window.location + history rather than useSearchParams/router:
   useSearchParams would force this page under a Suspense boundary (same call as
   dashboard/utils), and router.push would re-run the dashboard's server
   component just to record which modal is open. */

type OpenTile = { pageKey: string; title: string; glow: GlowColor; view?: string };

/**
 * Resolve ?tile=… against the registry. Accepts a page key ("processes") for
 * the links already in circulation, or a registry key ("Sandbox") so EVERY
 * tile is addressable — event and drawer tiles included (Gio 2026-08-02:
 * "every tile and its selection should have a hyperlink").
 */
function tileDefFromParam(value: string | null) {
  if (!value) return null;
  return (
    OFFICE_TILES.find((t) => "page" in t.action && t.action.page === value) ??
    OFFICE_TILES.find((t) => t.key.toLowerCase() === value.toLowerCase()) ??
    null
  );
}

/** ?tile=… → the tile it names, only when that tile opens as a page modal. */
function tileFromParams(params: URLSearchParams): OpenTile | null {
  const def = tileDefFromParam(params.get(TILE_PARAM));
  if (!def || !("page" in def.action)) return null;
  return {
    pageKey: def.action.page,
    title: def.title,
    glow: def.glow,
    view: params.get(VIEW_PARAM) ?? undefined,
  };
}

function tileUrl(tile: OpenTile | null): string {
  return tileUrlFor(tile ? tile.pageKey : null, tile?.view);
}

/* ── Component ─────────────────────────────────────────────────── */

export default function Home() {
  const [activity, setActivity] = useState<ActivityEvent[]>([]);

  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState("");
  const [asc, setAsc] = useState(true);
  const sbdmRef = useRef<HTMLDivElement | null>(null);
  const [modalPage, setModalPage] = useState<OpenTile | null>(null);
  const [tilesExpanded, setTilesExpanded] = useState(true);
  const [teamExpanded, setTeamExpanded] = useState(true);
  const [activityExpanded, setActivityExpanded] = useState(true);
  const [masterExpanded, setMasterExpanded] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(TILES_COLLAPSED_KEY) === "1") setTilesExpanded(false);
      if (localStorage.getItem(TEAM_COLLAPSED_KEY) === "1") setTeamExpanded(false);
      if (localStorage.getItem(ACTIVITY_COLLAPSED_KEY) === "1") setActivityExpanded(false);
      if (localStorage.getItem(MASTER_COLLAPSED_KEY) === "1") setMasterExpanded(false);
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem(TILES_COLLAPSED_KEY, tilesExpanded ? "0" : "1"); } catch {}
  }, [tilesExpanded]);
  useEffect(() => {
    try { localStorage.setItem(TEAM_COLLAPSED_KEY, teamExpanded ? "0" : "1"); } catch {}
  }, [teamExpanded]);
  useEffect(() => {
    try { localStorage.setItem(ACTIVITY_COLLAPSED_KEY, activityExpanded ? "0" : "1"); } catch {}
  }, [activityExpanded]);
  useEffect(() => {
    try { localStorage.setItem(MASTER_COLLAPSED_KEY, masterExpanded ? "0" : "1"); } catch {}
  }, [masterExpanded]);

  useEffect(() => {
    fetch("/api/activity")
      .then((r) => r.json())
      // A 4xx/5xx answers `{ error }`, and .slice() on that threw the whole
      // dashboard into its error boundary — an empty feed is the right failure.
      .then((d: unknown) => setActivity(Array.isArray(d) ? (d as ActivityEvent[]) : []))
      .catch(() => {});
  }, []);

  // Open whatever ?tile= names on arrival — this is what makes a sent link land
  // somewhere — and keep following it through Back/Forward, so the browser's
  // own history closes and reopens tiles the way it closes any other page.
  useEffect(() => {
    const sync = () => setModalPage(tileFromParams(new URLSearchParams(window.location.search)));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  /** Opening a tile is a navigation: push, so Back closes it. */
  const openTile = useCallback((tile: OpenTile) => {
    setModalPage(tile);
    window.history.pushState({}, "", tileUrl(tile));
  }, []);

  const closeTile = useCallback(() => {
    setModalPage(null);
    window.history.pushState({}, "", tileUrl(null));
  }, []);

  /** The embedded page moved to another panel. Replace, not push — clicking
   *  around inside one tile shouldn't bury the dashboard under history. */
  const setTileView = useCallback((view: string | null, push?: boolean) => {
    setModalPage((prev) => {
      if (!prev) return prev;
      const next = { ...prev, view: view ?? undefined };
      // A page whose panels are destinations (Modules) asks for push, so Back returns to the panel.
      if (push && (prev.view ?? null) !== (view ?? null)) window.history.pushState({}, "", tileUrl(next));
      else window.history.replaceState({}, "", tileUrl(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (sbdmRef.current && !sbdmRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Tiles come from the shared registry (dashboardTiles.tsx) — the TgvNav
  // Menu derives from the same list, so adding there updates both surfaces.
  // Staff-only tiles (Fundraiser) are drawn for roster staff alone — fail-closed until known.
  const isStaff = useIsStaff();
  const tiles: DashTile[] = useMemo(() =>
    tilesFor(isStaff).filter((t) => t.inTiles !== false).map((t) => ({
      key: t.key,
      title: t.title,
      subtitle: t.subtitle,
      glow: t.glow,
      group: t.group,
      icon: t.icon(28),
      pageKey: "page" in t.action ? t.action.page : undefined,
      shareKey: t.key,
      onClick: "page" in t.action ? undefined : () => dispatchTileAction(t.action),
    })), [isStaff]);

  // Scored search (see tileMatchScore): closest match first, alphabetical
  // within a tier. Suggest is pinned last only while browsing — once you've
  // typed something, relevance decides, so searching "suggest" finds it.
  // Child surfaces (Library shelves, Sandbox columns, Modules panels) are
  // searchable in their own right — "glossary" should find the Glossary, not
  // just the Library it lives in. They stay OUT of the idle grid so the
  // dashboard still reads as one tile per room; a search brings them forward.
  const childTiles: DashTile[] = useMemo(
    () =>
      OFFICE_CHILDREN.flatMap((c) => {
        const parent = OFFICE_TILES.find((t) => t.key === c.parent);
        if (!parent) return [];
        return [{
          key: `child:${c.key}`,
          title: c.title,
          subtitle: c.subtitle,
          glow: parent.glow,
          group: parent.group,
          icon: parent.icon(28),
          childOf: parent.title,
          detail: c.detail,
          shareKey: parent.key,
          pageKey: "page" in parent.action ? parent.action.page : undefined,
          onClick:
            "page" in parent.action
              ? undefined
              : () => dispatchTileAction(parent.action, c.detail),
        }];
      }),
    [],
  );

  const filteredTiles = useMemo(() => {
    const searching = filter.trim().length > 0;
    // Children only join the list once you're actually searching.
    const pool = searching ? [...tiles, ...childTiles] : tiles;
    return pool
      .map((t) => ({ tile: t, score: tileMatchScore(t, filter) }))
      .filter((r): r is { tile: DashTile; score: number } => r.score !== null)
      .sort((a, b) => {
        if (!searching) {
          if (a.tile.key === "Suggest") return 1;
          if (b.tile.key === "Suggest") return -1;
        } else if (a.score !== b.score) {
          return b.score - a.score;
        }
        return a.tile.title.localeCompare(b.tile.title);
      })
      .map((r) => r.tile);
  }, [tiles, childTiles, filter]);

  // Tiles render one sub-grid per category. A search still groups — it just
  // drops the categories that have no match, so the shape stays familiar.
  const [groupCollapsed, setGroupCollapsed] = useState<Record<string, boolean>>({});
  const [groupSort, setGroupSort] = useState<Record<string, TileSortMode>>({});
  useEffect(() => {
    // Two reads, two catches: a collapse map that got corrupted must not also
    // cost the operator their sort preferences, and vice versa.
    try {
      const raw = localStorage.getItem(TILE_GROUPS_COLLAPSED_KEY);
      if (raw) setGroupCollapsed(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* unreadable prefs — every group starts open */
    }
    try {
      const raw = localStorage.getItem(TILE_GROUPS_SORT_KEY);
      if (raw) setGroupSort(JSON.parse(raw) as Record<string, TileSortMode>);
    } catch {
      /* unreadable prefs — every group starts in the registry's own order */
    }
  }, []);
  /** Collapse or expand every tile category at once. */
  const setAllGroups = useCallback((collapsed: boolean) => {
    const next = Object.fromEntries(TILE_GROUPS.map((g) => [g, collapsed]));
    setGroupCollapsed(next);
    try {
      localStorage.setItem(TILE_GROUPS_COLLAPSED_KEY, JSON.stringify(next));
    } catch {
      /* private mode — still applies for this session */
    }
  }, []);

  const toggleGroup = useCallback((g: string) => {
    setGroupCollapsed((prev) => {
      const next = { ...prev, [g]: !prev[g] };
      try {
        localStorage.setItem(TILE_GROUPS_COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        /* private mode — collapse still works for this session */
      }
      return next;
    });
  }, []);

  /** Advance one category through default → A-Z → Z-A → default. */
  const cycleGroupSort = useCallback((g: string) => {
    setGroupSort((prev) => {
      const next = { ...prev, [g]: SORT_NEXT[prev[g] ?? "default"] };
      try {
        localStorage.setItem(TILE_GROUPS_SORT_KEY, JSON.stringify(next));
      } catch {
        /* private mode — the sort still holds for this session */
      }
      return next;
    });
  }, []);

  // A category's sort applies while searching too, so relevance only decides
  // the order inside categories the operator hasn't sorted. That's deliberate:
  // an explicit sort is a stated preference and outranks the implicit ordering
  // the score produces, and "default" is precisely the mode that defers to it.
  const groupedTiles = useMemo(() => {
    const order: Array<OfficeTileGroup | "Other"> = [...TILE_GROUPS, "Other"];
    return order
      .map((g) => {
        const sort = groupSort[g] ?? "default";
        return {
          group: g,
          accent: g === "Other" ? ("pink" as GlowColor) : TILE_GROUP_ACCENT[g],
          sort,
          tiles: sortTiles(filteredTiles.filter((t) => (t.group ?? "Other") === g), sort),
        };
      })
      .filter((row) => row.tiles.length > 0);
  }, [filteredTiles, groupSort]);

  // The picker panel uses the same matcher so it can never disagree with the
  // grid, but keeps its own A-Z / Z-A toggle as the primary sort.
  const panelList = useMemo(() => {
    return [...tiles, ...childTiles]
      .map((t) => ({ tile: t, score: tileMatchScore(t, inner) }))
      .filter((r): r is { tile: DashTile; score: number } => r.score !== null)
      .sort((a, b) => {
        if (a.tile.key === "Suggest") return 1;
        if (b.tile.key === "Suggest") return -1;
        return asc
          ? a.tile.title.localeCompare(b.tile.title)
          : b.tile.title.localeCompare(a.tile.title);
      })
      .map((r) => r.tile);
  }, [tiles, childTiles, inner, asc]);

  return (
    <>
      {modalPage && (
        <DashboardPageModal
          // Remount on tile change so a link-driven switch can't leave the old
          // iframe mounted; the view is carried by the modal, not the key.
          key={modalPage.pageKey}
          pageKey={modalPage.pageKey}
          title={modalPage.title}
          glow={modalPage.glow}
          view={modalPage.view}
          onViewChange={setTileView}
          onClose={closeTile}
        />
      )}
      <TopNav />
      <HeroFilterDefs />
      <Main>
        <Hero>
          <div style={{ height: "1.25rem" }} />
          <HeroTitle>TGV Office</HeroTitle>
          <HeroSub>
            Internal operations hub. Manage processes, deploys, and infrastructure
            for all TGV &amp; Refusionist projects.
          </HeroSub>
        </Hero>

        <div style={{ marginBottom: "1rem" }}><AnnouncementsPanel /></div>

        {(() => {
          const anyInnerExpanded = tilesExpanded || teamExpanded || activityExpanded;
          const toggleAll = () => {
            const next = !anyInnerExpanded;
            setTilesExpanded(next);
            setTeamExpanded(next);
            setActivityExpanded(next);
            setMasterExpanded(next);
            // Collapse-all means ALL the way down (Gio 2026-08-02): the tile
            // categories fold with their section, not just the section itself.
            setAllGroups(!next);
          };
          const showBody = masterExpanded || anyInnerExpanded;
          return (
        <MasterAdl $accent="pink">
          <SectionHeader
            type="button"
            onClick={toggleAll}
            aria-expanded={anyInnerExpanded}
            aria-label={anyInnerExpanded ? "Collapse all" : "Expand all"}
          >
            <SectionTitle $accent="pink">Dashboard</SectionTitle>
            <EclRow>
              <EclLabel>{anyInnerExpanded ? "Collapse All" : "Expand All"}</EclLabel>
              <EclSwitch as="span" $on={anyInnerExpanded} $accent="pink" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {showBody && (
            <MasterBody>

        <SectionTile $accent="violet">
          <SectionHeader
            type="button"
            onClick={() => setTeamExpanded((v) => !v)}
            aria-expanded={teamExpanded}
            aria-label={teamExpanded ? "Collapse Team" : "Expand Team"}
          >
            <SectionTitle $accent="violet">Team</SectionTitle>
            <EclRow>
              <EclLabel>{teamExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch as="span" $on={teamExpanded} $accent="violet" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {teamExpanded && <UsersCard embedded />}
        </SectionTile>

        <TilesTile $accent="orange">
          <TilesHeader
            type="button"
            onClick={() => {
              // Tools' toggle drives its categories too (Gio 2026-08-02):
              // expanding must actually open every category, not restore one
              // that was left collapsed, and collapsing closes them all.
              const next = !tilesExpanded;
              setTilesExpanded(next);
              setAllGroups(!next);
            }}
            aria-expanded={tilesExpanded}
            aria-label={tilesExpanded ? "Collapse Tools tiles" : "Expand Tools tiles"}
          >
            <TilesTitle $accent="orange">Tools</TilesTitle>
            <EclRow>
              <EclLabel>{tilesExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch
                as="span"
                $on={tilesExpanded}
                $accent="orange"
                aria-hidden="true"
              />
            </EclRow>
          </TilesHeader>
          {tilesExpanded && (<>
        <SBDMWrap ref={sbdmRef}>
          <SBDMBar>
            <SBDMIcon><SearchIcon size={16} /></SBDMIcon>
            <SBDMInput
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter dash…"
            />
            <SBDMArrow onClick={() => setOpen((v) => !v)} aria-label="Open tile list">
              ▾
            </SBDMArrow>
          </SBDMBar>
          {open && (
            <SBDMPanel>
              <SBDMInnerBar>
                <SBDMInnerInput
                  value={inner}
                  onChange={(e) => setInner(e.target.value)}
                  placeholder="Search…"
                  autoFocus
                />
                <SBDMSortBtn onClick={() => setAsc((v) => !v)}>
                  {asc ? "Z-A" : "A-Z"}
                </SBDMSortBtn>
              </SBDMInnerBar>
              <SBDMList>
                {panelList.length === 0 ? (
                  <div style={{ padding: "0.75rem 1rem", fontSize: "0.75rem", color: "var(--t-textFaint)", textAlign: "center" }}>
                    No matches
                  </div>
                ) : (
                  panelList.map((t) => (
                    <SBDMItem key={t.key} onClick={() => { setFilter(t.title); setOpen(false); }}>
                      <SBDMDot $glow={t.glow} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{t.title}</span>
                      <SBDMSub>{t.subtitle}</SBDMSub>
                    </SBDMItem>
                  ))
                )}
              </SBDMList>
            </SBDMPanel>
          )}
        </SBDMWrap>

        {filteredTiles.length === 0 ? (
          <TileGrid>
            <EmptyTiles>No tiles match &ldquo;{filter}&rdquo;</EmptyTiles>
          </TileGrid>
        ) : (
          groupedTiles.map(({ group, accent, sort, tiles: groupTiles }) => {
            const collapsed = groupCollapsed[group] ?? false;
            const sortHint =
              `${group} — sorted ${SORT_IS[sort]}. Click to sort ${SORT_IS[SORT_NEXT[sort]]}.`;
            return (
              <TileCategory key={group}>
                <TileCategoryHeader>
                  <TileCategoryToggle
                    type="button"
                    onClick={() => toggleGroup(group)}
                    aria-expanded={!collapsed}
                    aria-label={`${collapsed ? "Expand" : "Collapse"} ${group}`}
                  >
                    <TileCategoryTitle $accent={accent}>{group}</TileCategoryTitle>
                    <TileCategoryCount $accent={accent}>{groupTiles.length}</TileCategoryCount>
                    <TileCategoryRule $accent={accent} />
                  </TileCategoryToggle>
                  {/* A single tile has no order to change, so the control would
                      only be one more thing to read past. */}
                  {groupTiles.length > 1 && (
                    <TileCategorySort
                      type="button"
                      $accent={accent}
                      $on={sort !== "default"}
                      onClick={() => cycleGroupSort(group)}
                      title={sortHint}
                      aria-label={sortHint}
                    >
                      {SORT_ACTION[SORT_NEXT[sort]]}
                    </TileCategorySort>
                  )}
                  <TileCategoryAddm onClick={() => toggleGroup(group)} aria-hidden="true">
                    <AddmToggle open={!collapsed} />
                  </TileCategoryAddm>
                </TileCategoryHeader>
                {!collapsed && (
                  <TileGrid>
                    {groupTiles.map((tile) => {
                      const isSuggest = tile.key === "Suggest";
                      const inner = (
                        <TileOuter $glow={tile.glow} $isSuggest={isSuggest}>
                          {tile.icon}
                          <TileLabel $glow={tile.glow}>{tile.title}</TileLabel>
                          <TileSub>{tile.subtitle}</TileSub>
                        </TileOuter>
                      );
                      const handleClick = tile.pageKey
                        ? () =>
                            openTile({
                              pageKey: tile.pageKey!,
                              title: tile.childOf ?? tile.title,
                              glow: tile.glow,
                              view: tile.detail,
                            })
                        : tile.onClick;
                      return (
                        // The copy control is a SIBLING of the tile button, not a
                        // child: a button inside a button is invalid HTML and one
                        // of the two stops working.
                        <TileSlot key={tile.key}>
                          <button
                            onClick={handleClick}
                            style={{ padding: 0, background: "none", border: "none", textAlign: "left", cursor: "pointer", width: "100%" }}
                          >
                            {inner}
                          </button>
                          <TileCopy>
                            <CopyLinkButton
                              url={() => shareUrlForTile(tile.shareKey, tile.detail)}
                              label={`Copy link to ${tile.title}`}
                            />
                          </TileCopy>
                        </TileSlot>
                      );
                    })}
                  </TileGrid>
                )}
              </TileCategory>
            );
          })
        )}
          </>)}
        </TilesTile>

        <SectionTile $accent="cyan">
          <SectionHeader
            type="button"
            onClick={() => setActivityExpanded((v) => !v)}
            aria-expanded={activityExpanded}
            aria-label={activityExpanded ? "Collapse Recent Activity" : "Expand Recent Activity"}
          >
            <SectionTitle $accent="cyan">Recent Activity</SectionTitle>
            <EclRow>
              <EclLabel>{activityExpanded ? "Collapse" : "Expand"}</EclLabel>
              <EclSwitch as="span" $on={activityExpanded} $accent="cyan" aria-hidden="true" />
            </EclRow>
          </SectionHeader>
          {activityExpanded && (
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("open-activity"))}
              style={{ textAlign: "left", width: "100%", padding: "0 0.375rem 0.375rem", background: "none", border: "none", cursor: "pointer" }}
            >
              <ActivitySub>Click to expand · PM2 + git</ActivitySub>
              <ActivityDivider>
                {activity.length === 0 ? (
                  <div style={{ padding: "0.75rem 0", fontSize: "0.75rem", color: `rgba(${rgb.cyan}, 0.5)` }}>
                    Loading activity…
                  </div>
                ) : (
                  activity.slice(0, 5).map((item, i) => (
                    <ActivityRow key={i}>
                      <ActivityTime>{item.timeLabel}</ActivityTime>
                      <ActivityType $type={item.type}>{item.type}</ActivityType>
                      <ActivityText>{item.event}</ActivityText>
                    </ActivityRow>
                  ))
                )}
              </ActivityDivider>
              {activity.length > 5 && (
                <MoreLabel>+{activity.length - 5} more · click to view all</MoreLabel>
              )}
            </button>
          )}
        </SectionTile>

            </MasterBody>
          )}
        </MasterAdl>
          );
        })()}
      </Main>
    </>
  );
}
