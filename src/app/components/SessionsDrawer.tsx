"use client";
import { defaultDrawerTabY } from "../lib/drawerTabSlots";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { colors } from "../theme";
import { DrawerTabLabel } from "../styled";

import { DrawerSessionsIcon, SearchIcon, EditIcon } from "./icons";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import { useKnobVisibility } from "../lib/drawerKnobs";
import { useDrawerLifecycle, DRAWER_DATA_ATTR } from "../lib/drawerStack";
import { DRAWER_TAB_EVENT, type DrawerTabDetail } from "./dashboardTiles";
import { useDrawerPersistedState } from "../lib/drawerPersist";
import { CallSurface, CallButton } from "./call";
import type { RingChannel } from "./call";
import dynamic from "next/dynamic";
import { PINK, PINK_RGB, SideTab, Panel, Header, TitleText, ControlBtn, Resize, Body, SidebarCol, SidebarHeader, SearchWrap, SearchInput, SidebarList, CategoryHead, RowWrap, SessionRow, RowIconSlot, RowBody, RowName, RowSub, OccupancyPill, DaBTile, DaBLabel, DaBInput, DaBBtnRow, DaBBtn, RoomCol, RoomHeader, RoomTitle, RoomName, RoomSub, RoomActions, MobileBackBtn, RoomBody, EmptyRoomPad, EmptyLine, ErrorPad } from "./SessionsDrawer.styles";

// Opens from a room's gear only — its own chunk (stack-efficiency P2).
const SessionSettingsModal = dynamic(() => import("./SessionSettingsModal"), { ssr: false });

// ── Types ────────────────────────────────────────────────────────────────────

type SessionKind = "lounge" | "study" | "pair" | "user";

type Session = {
  id: string;
  kind: SessionKind;
  name: string;
  createdBy: string | null;
  createdAt: string;
  cap: number | null;
  memberIds: string[];
  admins: string[];
  banned: string[];
  invisible: string[];
  updatedAt: string;
};

type Selection = { type: "none" } | { type: "room"; sessionId: string };

type MobileView = "list" | "room";
const DEFAULT_W       = 760;
const MIN_W           = 480;
const MAX_W           = 1200;
const DRAWER_ID       = "sessions";
const POLL_MS         = 8000;

function getDefaultTabY() {
  return defaultDrawerTabY("sessions");
}

// Category order + display metadata
const CATEGORY_META: Record<SessionKind, { label: string; accent: string; order: number }> = {
  lounge: { label: "Lounge",          accent: `${PINK}`,          order: 0 },
  study:  { label: "Study",           accent: colors.cyan,        order: 1 },
  pair:   { label: "Pair programming", accent: colors.green,      order: 2 },
  user:   { label: "Custom",           accent: colors.violet,     order: 3 },
};

// ── Component ────────────────────────────────────────────────────────────────

export default function SessionsDrawer() {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useDrawerPersistedState<number>(DRAWER_ID, "width", DEFAULT_W);
  const [anchor, setAnchor] = useDrawerPersistedState<"left" | "right">(DRAWER_ID, "anchor", "left");
  const [tabY, setTabY] = useState<number>(720);
  const { hideKnob } = useKnobVisibility();

  const [sessions, setSessions] = useState<Session[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selection, setSelection] = useDrawerPersistedState<Selection>(DRAWER_ID, "selection", { type: "none" });
  const [mobileView, setMobileView] = useDrawerPersistedState<MobileView>(DRAWER_ID, "mobileView", "list");
  const [observerMode, setObserverMode] = useDrawerPersistedState<boolean>(DRAWER_ID, "observerMode", false);
  const [micOff, setMicOff] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [search, setSearch] = useDrawerPersistedState<string>(DRAWER_ID, "search", "");
  const [daBMode, setDaBMode] = useState<"rest" | "editing">("rest");
  const [daBName, setDaBName] = useState("");
  const [settingsFor, setSettingsFor] = useState<string | null>(null);

  useEffect(() => { setTabY(getDefaultTabY()); }, []);

  // Arrival from a shared link (?tile=Sessions&view=room:<id>): TileUrlSync fires DRAWER_TAB_EVENT.
  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<DrawerTabDetail>).detail;
      if (!d || d.drawer !== DRAWER_ID || !d.tab.startsWith("room:")) return;
      setOpen(true);
      setSelection({ type: "room", sessionId: d.tab.slice(5) });
      setMobileView("room");
    };
    window.addEventListener(DRAWER_TAB_EVENT, handler);
    return () => window.removeEventListener(DRAWER_TAB_EVENT, handler);
  }, [setSelection, setMobileView]);

  const { position: stackPosition } = useDrawerLifecycle({
    id: DRAWER_ID,
    open,
    setOpen,
      urlView: selection.type === "room" ? `room:${selection.sessionId}` : null,
  });

  // ── Sessions fetch ────────────────────────────────────────────────────────

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/sessions", { cache: "no-store" });
      if (!res.ok) throw new Error(`${res.status}`);
      const data = (await res.json()) as { sessions: Session[] };
      setSessions(data.sessions ?? []);
      setLoadError(null);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Failed to load sessions");
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    loadSessions();
    const id = window.setInterval(loadSessions, POLL_MS);
    return () => window.clearInterval(id);
  }, [open, loadSessions]);

  // ── Accept-ring handoff from IncomingCallToast ────────────────────────────

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as
        | { channel: RingChannel; mode: "active" | "observer" }
        | undefined;
      if (!detail) return;
      if (detail.channel.type !== "session") return;
      setSelection({ type: "room", sessionId: detail.channel.id });
      setObserverMode(detail.mode === "observer");
      setMobileView("room");
    };
    window.addEventListener("tgv-call-accept", handler);
    return () => window.removeEventListener("tgv-call-accept", handler);
  }, []);

  const handleClose = () => setOpen(false);

  // ── Presence heartbeat ────────────────────────────────────────────────────
  //
  // Each tab gets its own `deviceId` (mounted once, kept in a ref). The server
  // stores one presence row per (user, device) so two tabs from the same user
  // occupy two seats. If a tab is closed without firing `present: false`, the
  // TTL sweep in lib/sessions.ts drops the row within ~30s.

  const activeId = selection.type === "room" ? selection.sessionId : null;
  const presenceId = useRef<string | null>(null);
  const deviceId = useRef<string>("");
  if (!deviceId.current) {
    deviceId.current =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  useEffect(() => {
    const device = deviceId.current;
    if (!activeId) {
      // Leaving: tell server this device is gone. Use sendBeacon when available
      // so the request survives tab close / navigation.
      const last = presenceId.current;
      presenceId.current = null;
      if (last) {
        const url = `/api/sessions/${encodeURIComponent(last)}/presence`;
        const payload = JSON.stringify({ present: false, deviceId: device });
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          try {
            navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
          } catch {
            fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload }).catch(() => {});
          }
        } else {
          fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload }).catch(() => {});
        }
      }
      return;
    }
    presenceId.current = activeId;
    const beat = () => {
      fetch(`/api/sessions/${encodeURIComponent(activeId)}/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ present: true, deviceId: device }),
      }).catch(() => {});
    };
    beat();
    const hb = window.setInterval(beat, 15_000);

    // On tab close / refresh, best-effort tell the server we're leaving so
    // other devices see the seat free immediately instead of waiting on TTL.
    const leaveOnUnload = () => {
      const url = `/api/sessions/${encodeURIComponent(activeId)}/presence`;
      const payload = JSON.stringify({ present: false, deviceId: device });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        try { navigator.sendBeacon(url, new Blob([payload], { type: "application/json" })); }
        catch { /* ignore */ }
      }
    };
    window.addEventListener("pagehide", leaveOnUnload);
    window.addEventListener("beforeunload", leaveOnUnload);

    return () => {
      window.clearInterval(hb);
      window.removeEventListener("pagehide", leaveOnUnload);
      window.removeEventListener("beforeunload", leaveOnUnload);
    };
  }, [activeId]);

  // ── Resize drag ───────────────────────────────────────────────────────────

  const resizing = useRef(false);
  const startX = useRef(0);
  const startW = useRef(0);

  const onResizeStart = useCallback((e: React.MouseEvent) => {
    resizing.current = true;
    startX.current = e.clientX;
    startW.current = width;
    const onMove = (ev: MouseEvent) => {
      if (!resizing.current) return;
      // Sessions panel grows toward the inner edge: dragging "in" widens it.
      // For a left-anchored panel the inner edge is on the right (drag right
      // = wider). For a right-anchored panel it's the opposite.
      const rawDelta = ev.clientX - startX.current;
      const delta = anchor === "right" ? -rawDelta : rawDelta;
      setWidth(Math.min(MAX_W, Math.max(MIN_W, startW.current + delta)));
    };
    const onUp = () => {
      resizing.current = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [width, anchor, setWidth]);

  // Tab drag / toggle
  const tabDragging = useRef(false);
  const didDrag = useRef(false);
  const tabStartY = useRef(0);
  const tabStartPos = useRef(0);

  const onTabMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    tabDragging.current = true;
    didDrag.current = false;
    tabStartY.current = e.clientY;
    tabStartPos.current = tabY;
    const onMove = (ev: MouseEvent) => {
      if (!tabDragging.current) return;
      const delta = ev.clientY - tabStartY.current;
      if (Math.abs(delta) > 4) didDrag.current = true;
      if (didDrag.current) {
        const newY = Math.max(80, Math.min(window.innerHeight - 120, tabStartPos.current + delta));
        setTabY(newY);
      }
    };
    const onUp = () => {
      tabDragging.current = false;
      if (!didDrag.current) setOpen(p => !p);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [tabY]);

  // ── List grouping ─────────────────────────────────────────────────────────

  const grouped = useMemo(() => {
    const filtered = search.trim()
      ? sessions.filter(s => s.name.toLowerCase().includes(search.trim().toLowerCase()))
      : sessions;
    const buckets: Record<SessionKind, Session[]> = {
      lounge: [], study: [], pair: [], user: [],
    };
    for (const s of filtered) buckets[s.kind].push(s);
    // Stable sort per bucket
    buckets.lounge.sort((a, b) => a.name.localeCompare(b.name));
    buckets.study.sort((a, b) => a.name.localeCompare(b.name));
    buckets.pair.sort((a, b) => a.name.localeCompare(b.name));
    buckets.user.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return buckets;
  }, [sessions, search]);

  const activeSession = useMemo(() => {
    if (!activeId) return null;
    return sessions.find(s => s.id === activeId) ?? null;
  }, [activeId, sessions]);

  // ── Actions ───────────────────────────────────────────────────────────────

  const handleSelect = (s: Session) => {
    setSelection({ type: "room", sessionId: s.id });
    setObserverMode(false);
    setMicOff(false);
    setCamOff(false);
    setMobileView("room");
  };

  const handleLeaveRoom = useCallback(() => {
    setSelection({ type: "none" });
    setObserverMode(false);
    setMobileView("list");
  }, []);

  const handleCreateSession = async () => {
    const name = daBName.trim();
    if (!name) return;
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { session: Session };
      setSessions(prev => [...prev, data.session]);
      setDaBMode("rest");
      setDaBName("");
      setSelection({ type: "room", sessionId: data.session.id });
      setMobileView("room");
    } catch { /* swallow; list will refetch */ }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const liveKitRoom = activeId ? `session:${activeId}` : null;
  const connected = activeId != null;

  const renderCategory = (kind: SessionKind) => {
    const rows = grouped[kind];
    if (rows.length === 0) return null;
    const meta = CATEGORY_META[kind];
    return (
      <div key={kind}>
        <CategoryHead $accent={meta.accent}>
          <span>{meta.label}</span>
          <span className="count">{rows.length}</span>
        </CategoryHead>
        {rows.map(s => {
          const isActive = selection.type === "room" && selection.sessionId === s.id;
          const visibleMembers = s.memberIds.length;
          const capText = s.cap != null ? `${visibleMembers}/${s.cap}` : `${visibleMembers}`;
          const full = s.cap != null && visibleMembers >= s.cap;
          return (
            <RowWrap key={s.id} $active={isActive} $accent={meta.accent}>
              <SessionRow
                $active={isActive}
                $accent={meta.accent}
                onClick={() => handleSelect(s)}
                aria-label={`${s.name} — ${capText} occupant${visibleMembers === 1 ? "" : "s"}`}
              >
                <RowIconSlot $accent={meta.accent}>
                  <DrawerSessionsIcon size={12} />
                </RowIconSlot>
                <RowBody>
                  <RowName>{s.name}</RowName>
                  <RowSub>{meta.label}</RowSub>
                </RowBody>
                <OccupancyPill $accent={meta.accent} $full={full}>{capText}</OccupancyPill>
              </SessionRow>
            </RowWrap>
          );
        })}
      </div>
    );
  };

  const flipAnchor = () => setAnchor((p) => (p === "left" ? "right" : "left"));
  const stackZ = 60 + Math.max(0, stackPosition) * 2;
  const flipTitle = anchor === "left" ? "Mirror to right edge" : "Mirror to left edge";

  return (
    <>
      {!hideKnob && (
        <Tooltip label={open ? "Close sessions" : "Open sessions"}>
        <SideTab
          {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
          onMouseDown={onTabMouseDown}
          aria-label={open ? "Close sessions" : "Open sessions"}
          $openOffset={open ? width : 0}
          $anchor={anchor}
          style={{
            top: tabY,
            zIndex: open ? stackZ + 1 : 100,
            backgroundColor: open
              ? `rgba(${PINK_RGB}, 0.25)`
              : `rgba(${PINK_RGB}, 0.12)`,
          }}
        >
          <DrawerSessionsIcon size={16} />
          <DrawerTabLabel>Sessions</DrawerTabLabel>
        </SideTab>
        </Tooltip>
      )}

      {open && (
        <Panel
          {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
          $anchor={anchor}
          style={{ width, zIndex: stackZ }}
        >
          <Resize $anchor={anchor} onMouseDown={onResizeStart} />

          <Header>
            <TitleText>
              {connected && activeSession ? `🟢 ${activeSession.name}` : "Sessions"}
            </TitleText>
            <Tooltip label={flipTitle}><ControlBtn onClick={flipAnchor} aria-label={flipTitle}>⇄</ControlBtn></Tooltip>
            <Tooltip label="Open in new window">
            <ControlBtn
              onClick={() => {
                const w = window.screen.width * 0.8;
                const h = window.screen.height * 0.85;
                const left = (window.screen.width - w) / 2;
                const top  = (window.screen.height - h) / 2;
                window.open("/dashboard/sessions?popout=1", "tgv-sessions-drawer",
                  `width=${w},height=${h},left=${left},top=${top}`);
              }}
              aria-label="Open in new window"
            >⧉</ControlBtn>
            </Tooltip>
            <NeonX accent="pink" onClick={handleClose} title="Close (Esc)" />
          </Header>

          <Body>
            <SidebarCol $mobileHidden={mobileView === "room" && connected}>
              <SidebarHeader>
                <SearchWrap>
                  <SearchIcon size={12} />
                  <SearchInput
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search sessions"
                  />
                </SearchWrap>
              </SidebarHeader>

              <SidebarList>
                {renderCategory("lounge")}
                {renderCategory("study")}
                {renderCategory("pair")}
                {renderCategory("user")}

                <DaBTile
                  $editing={daBMode === "editing"}
                  onClick={() => { if (daBMode === "rest") setDaBMode("editing"); }}
                >
                  {daBMode === "rest" ? (
                    <DaBLabel>+ Add new session</DaBLabel>
                  ) : (
                    <>
                      <DaBInput
                        autoFocus
                        value={daBName}
                        onChange={e => setDaBName(e.target.value)}
                        placeholder="Session name"
                        onKeyDown={e => {
                          if (e.key === "Enter") handleCreateSession();
                          if (e.key === "Escape") { setDaBMode("rest"); setDaBName(""); }
                        }}
                      />
                      <DaBBtnRow>
                        <DaBBtn onClick={() => { setDaBMode("rest"); setDaBName(""); }}>
                          Cancel
                        </DaBBtn>
                        <DaBBtn
                          $primary
                          onClick={handleCreateSession}
                          disabled={!daBName.trim()}
                        >Create</DaBBtn>
                      </DaBBtnRow>
                    </>
                  )}
                </DaBTile>
              </SidebarList>

              {loadError && <ErrorPad>✕ {loadError}</ErrorPad>}
            </SidebarCol>

            <RoomCol $mobileHidden={mobileView === "list"}>
              {activeSession && liveKitRoom ? (
                <>
                  <RoomHeader>
                    <Tooltip label="Back to sessions">
                    <MobileBackBtn
                      onClick={() => setMobileView("list")}
                      aria-label="Back to sessions"
                    >‹</MobileBackBtn>
                    </Tooltip>
                    <RoomTitle>
                      <RoomName>{activeSession.name}</RoomName>
                      <RoomSub>
                        {CATEGORY_META[activeSession.kind].label} ·{" "}
                        {activeSession.memberIds.length}
                        {activeSession.cap != null ? `/${activeSession.cap}` : ""} occupants
                      </RoomSub>
                    </RoomTitle>
                    <RoomActions>
                      <CallButton
                        variant="mute-mic"
                        accent="pink"
                        active={micOff}
                        onClick={() => setMicOff(v => !v)}
                        title={micOff ? "Unmute mic" : "Mute mic"}
                      />
                      <CallButton
                        variant="mute-cam"
                        accent="pink"
                        active={camOff}
                        onClick={() => setCamOff(v => !v)}
                        title={camOff ? "Turn camera on" : "Turn camera off"}
                      />
                      <CallButton
                        variant="video"
                        accent={observerMode ? "violet" : "pink"}
                        active={observerMode}
                        onClick={() => setObserverMode(v => !v)}
                        title={observerMode ? "Leave observer mode" : "Join as observer"}
                      />
                      <Tooltip label="Session settings">
                      <ControlBtn
                        onClick={() => setSettingsFor(activeSession.id)}
                        aria-label="Session settings"
                      >
                        <EditIcon />
                      </ControlBtn>
                      </Tooltip>
                      <CallButton
                        variant="leave"
                        accent="red"
                        onClick={handleLeaveRoom}
                        title="Leave room"
                      />
                    </RoomActions>
                  </RoomHeader>
                  <RoomBody>
                    <CallSurface
                      room={liveKitRoom}
                      layout="full"
                      mode={observerMode ? "observer" : "active"}
                      onLeave={handleLeaveRoom}
                    />
                  </RoomBody>
                </>
              ) : (
                <EmptyRoomPad>
                  <svg width="48" height="48" viewBox="0 0 24 24"
                       fill={`rgba(${PINK_RGB}, 0.45)`}>
                    <path d="M17 10.5V7a5 5 0 0 0-10 0v3.5A2.5 2.5 0 0 0 4.5 13v5A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5v-5A2.5 2.5 0 0 0 17 10.5zM9 7a3 3 0 0 1 6 0v3.5H9V7z"/>
                  </svg>
                  <EmptyLine>Pick a session to join, or add a custom room from the list.</EmptyLine>
                </EmptyRoomPad>
              )}
            </RoomCol>
          </Body>
        </Panel>
      )}

      {settingsFor && (
        <SessionSettingsModal
          sessionId={settingsFor}
          onClose={() => setSettingsFor(null)}
          onSessionChanged={(next) => {
            if (next == null) {
              setSessions(prev => prev.filter(s => s.id !== settingsFor));
              if (activeId === settingsFor) handleLeaveRoom();
            } else {
              setSessions(prev => {
                const idx = prev.findIndex(s => s.id === next.id);
                if (idx < 0) return [...prev, next];
                const copy = [...prev];
                copy[idx] = next;
                return copy;
              });
            }
          }}
        />
      )}
    </>
  );
}
