"use client";
import { defaultDrawerTabY } from "../lib/drawerTabSlots";

import { useState, useRef, useCallback, useEffect } from "react";
import { colors, rgb } from "../theme";
import { DrawerTabLabel, DrawerTitle } from "../styled";
import dynamic from "next/dynamic";
import FrontDeskShiftBar from "./frontdesk/FrontDeskShiftBar";
import {
  DrawerFrontDeskIcon,
  PhoneIcon,
  ChatIcon,
  ContactIcon,
  DrawerAlertsIcon,
  DrawerInboxIcon,
  WaveformIcon,
  RecordIcon,
  FaxIcon,
} from "./icons";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import { useKnobVisibility } from "../lib/drawerKnobs";
import { useDrawerLifecycle, DRAWER_DATA_ATTR } from "../lib/drawerStack";
import { DRAWER_TAB_EVENT, type DrawerTabDetail } from "./dashboardTiles";
import { useDrawerPersistedState } from "../lib/drawerPersist";
import { SideTab, Panel, Header, ControlRow, ControlBtn, ZoomLabel, Separator, ZoomTrio, ZoomDDMWrap, ZoomDDMTrigger, ZoomDDMArrow, ZoomDDMPanel, ZoomDDMItem, ZoomDDMGlyph, TabBar, TabBtn, ContentWrap, Gutter, Resize } from "./FrontDeskDrawer.styles";

// Stack-efficiency P2: each tab is its own chunk, fetched when the drawer
// first opens on it. Cross-tab intents (Contacts → Call/SMS) already survive a
// late mount through the dialBus, so a tab arriving a beat later loses nothing.
const PhoneTab = dynamic(() => import("./frontdesk/PhoneTab"), { ssr: false });
const SmsTab = dynamic(() => import("./frontdesk/SmsTab"), { ssr: false });
const ContactsTab = dynamic(() => import("./frontdesk/ContactsTab"), { ssr: false });
const AlertsTab = dynamic(() => import("./frontdesk/AlertsTab"), { ssr: false });
const TicketsTab = dynamic(() => import("./frontdesk/TicketsTab"), { ssr: false });
const VoicemailsTab = dynamic(() => import("./frontdesk/VoicemailsTab"), { ssr: false });
const RecordingsTab = dynamic(() => import("./frontdesk/RecordingsTab"), { ssr: false });
const FaxTab = dynamic(() => import("./frontdesk/FaxTab"), { ssr: false });

const MIN_W = 420;
const MAX_W = 1400;
const DEFAULT_W = 640;
const DRAWER_ID = "frontdesk";

type FrontDeskTab = "phone" | "sms" | "fax" | "contacts" | "voicemails" | "alerts" | "tickets" | "recordings";
// Two tab rows (operator layout 2026-07-03): comms tools on top, the
// ON-SHIFT bar between them, inbox-shaped surfaces below (alphabetical).
const TAB_ROWS: FrontDeskTab[][] = [
  ["phone", "sms", "fax", "contacts"],
  ["alerts", "recordings", "tickets", "voicemails"],
];

function getDefaultTabY() {
  return defaultDrawerTabY("frontdesk");
}

// ── Tab metadata ─────────────────────────────────────────────────

const TAB_META: Record<FrontDeskTab, { label: string; Icon: React.ComponentType<{ size?: number }> }> = {
  phone:      { label: "Phone",      Icon: PhoneIcon },
  sms:        { label: "SMS",        Icon: ChatIcon },
  fax:        { label: "Fax",        Icon: FaxIcon },
  contacts:   { label: "Contacts",   Icon: ContactIcon },
  voicemails: { label: "Voicemails", Icon: WaveformIcon },
  alerts:     { label: "Alerts",     Icon: DrawerAlertsIcon },
  tickets:    { label: "Tickets",    Icon: DrawerInboxIcon },
  recordings: { label: "Recordings", Icon: RecordIcon },
};

// ── Component ────────────────────────────────────────────────────

export default function FrontDeskDrawer() {
  const [open, setOpen] = useState(false);
  // The panel stays mounted (it slides off-screen), so without this the active
  // tab polled its API on every Office page from load, drawer shut. A tab now
  // mounts the first time the drawer opens and stays mounted after.
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => { if (open) setEverOpened(true); }, [open]);
  const [width, setWidth] = useDrawerPersistedState<number>(DRAWER_ID, "width", DEFAULT_W);
  const [fullscreen, setFullscreen] = useDrawerPersistedState<boolean>(DRAWER_ID, "fullscreen", false);
  const [zoom, setZoom] = useDrawerPersistedState<number>(DRAWER_ID, "zoom", 1.0);
  const [anchor, setAnchor] = useDrawerPersistedState<"left" | "right">(DRAWER_ID, "anchor", "left");
  const [activeTab, setActiveTab] = useDrawerPersistedState<FrontDeskTab>(DRAWER_ID, "activeTab", "phone");
  const [zoomDDMOpen, setZoomDDMOpen] = useState(false);
  const [tabY, setTabY] = useState<number>(180);
  const drawerRef = useRef<HTMLDivElement>(null);
  const resizing = useRef(false);
  const startX = useRef(0);
  const startW = useRef(0);

  useEffect(() => { setTabY(getDefaultTabY()); }, []);

  const { hideKnob } = useKnobVisibility();

  const { position: stackPosition } = useDrawerLifecycle({
    id: DRAWER_ID,
    open,
    setOpen,
    onClose: () => setFullscreen(false),
      urlView: activeTab,
  });

  // Legacy openers: the dashboard tile fires "alerts" and "frontdesk-dial-prefill"
  // / "frontdesk-sms-open" custom events; route them into this drawer + the
  // appropriate tab without going through the global stack lifecycle.
  useEffect(() => {
    const handler = (e: Event) => {
      if ((e as CustomEvent).detail === "alerts") {
        setOpen(true);
        setActiveTab("alerts");
      }
    };
    window.addEventListener("tgv-drawer-open", handler);
    return () => window.removeEventListener("tgv-drawer-open", handler);
  }, [setActiveTab]);

  // Child-surface opener: a dashboard search result for a Front Desk TAB
  // ("Voicemails", "Tickets") fires tgv-drawer-open then this, so the drawer
  // lands on the tab the operator actually searched for. Unknown tabs are
  // ignored rather than blanking the panel.
  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<DrawerTabDetail>).detail;
      if (!d || d.drawer !== DRAWER_ID) return;
      if (!TAB_ROWS.flat().includes(d.tab as FrontDeskTab)) return;
      setOpen(true);
      setActiveTab(d.tab as FrontDeskTab);
    };
    window.addEventListener(DRAWER_TAB_EVENT, handler);
    return () => window.removeEventListener(DRAWER_TAB_EVENT, handler);
  }, [setActiveTab]);

  useEffect(() => {
    const openToPhone = () => { setOpen(true); setActiveTab("phone"); };
    const openToSms   = () => { setOpen(true); setActiveTab("sms"); };
    window.addEventListener("frontdesk-dial-prefill", openToPhone);
    window.addEventListener("frontdesk-sms-open", openToSms);
    return () => {
      window.removeEventListener("frontdesk-dial-prefill", openToPhone);
      window.removeEventListener("frontdesk-sms-open", openToSms);
    };
  }, [setActiveTab]);

  useEffect(() => {
    if (!open || !fullscreen) return;
    document.body.dataset.drawerFullscreen = "1";
    return () => { delete document.body.dataset.drawerFullscreen; };
  }, [open, fullscreen]);

  useEffect(() => {
    if (!open || !fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, fullscreen, setFullscreen]);

  // Draggable tab pill
  const startTabY = useRef(0);
  const startTabPos = useRef(0);
  const didDrag = useRef(false);

  const onTabMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    startTabY.current = e.clientY;
    startTabPos.current = tabY;
    didDrag.current = false;

    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientY - startTabY.current;
      if (Math.abs(delta) > 4) didDrag.current = true;
      if (didDrag.current) {
        const next = Math.max(40, Math.min(window.innerHeight - 100, startTabPos.current + delta));
        setTabY(next);
      }
    };
    const onUp = () => {
      if (!didDrag.current) setOpen((p) => !p);
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.body.style.cursor = "ns-resize";
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [tabY]);

  // Resize width
  const onResizeStart = useCallback((e: React.MouseEvent) => {
    resizing.current = true;
    startX.current = e.clientX;
    startW.current = width;
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";

    const onMove = (ev: MouseEvent) => {
      if (!resizing.current) return;
      const rawDelta = ev.clientX - startX.current;
      const delta = anchor === "right" ? -rawDelta : rawDelta;
      const newW = Math.min(MAX_W, Math.max(MIN_W, startW.current + delta));
      setWidth(newW);
    };
    const onUp = () => {
      resizing.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [width]);

  // Zoom
  const ZOOM_STEPS = [0.8, 0.9, 1.0, 1.1, 1.25];
  const zoomIn  = () => { const n = ZOOM_STEPS.find((z) => z > zoom) ?? zoom; setZoom(n); };
  const zoomOut = () => { const n = [...ZOOM_STEPS].reverse().find((z) => z < zoom) ?? zoom; setZoom(n); };
  const zoomReset = () => { setZoom(1); };

  // Popout
  const popout = () => {
    const w = window.screen.width * 0.8;
    const h = window.screen.height * 0.85;
    const left = (window.screen.width - w) / 2;
    const top  = (window.screen.height - h) / 2;
    window.open(`/dashboard/frontdesk?popout=1&tab=${activeTab}`, "tgv-frontdesk-drawer", `width=${w},height=${h},left=${left},top=${top}`);
  };

  const switchTab = (t: FrontDeskTab) => setActiveTab(t);

  useEffect(() => {
    if (!zoomDDMOpen) return;
    const close = () => setZoomDDMOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoomDDMOpen(false); };
    window.addEventListener("click", close);
    window.addEventListener("touchstart", close, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("touchstart", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [zoomDDMOpen]);

  const flipAnchor = () => setAnchor((p) => (p === "left" ? "right" : "left"));
  const stackZ = 60 + Math.max(0, stackPosition) * 2;
  const closedTransform = anchor === "right" ? "translateX(100%)" : "translateX(-100%)";
  const flipTitle = anchor === "left" ? "Mirror to right edge" : "Mirror to left edge";

  return (
    <>
      {!hideKnob && (
        <Tooltip label={open ? "Close front desk" : "Open front desk"}>
        <SideTab
          {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
          onMouseDown={onTabMouseDown}
          aria-label={open ? "Close front desk" : "Open front desk"}
          $openOffset={open && !fullscreen ? width : 0}
          $open={open}
          $anchor={anchor}
          style={{
            top: tabY,
            zIndex: open ? stackZ + 1 : 100,
            backgroundColor: open
              ? `rgba(${rgb.gold}, 0.25)`
              : `rgba(${rgb.gold}, 0.12)`,
          }}
        >
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <DrawerFrontDeskIcon size={16} />
          </span>
          <DrawerTabLabel>Front Desk</DrawerTabLabel>
        </SideTab>
        </Tooltip>
      )}

      <Panel
        {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
        ref={drawerRef}
        $fs={fullscreen}
        $anchor={anchor}
        style={{
          width: fullscreen ? "100vw" : width,
          transform: open ? "translateX(0)" : closedTransform,
          transition: resizing.current ? "none" : "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: open && !fullscreen
            ? (anchor === "right" ? "-12px 0 60px rgba(0,0,0,0.7)" : "12px 0 60px rgba(0,0,0,0.7)")
            : "none",
          zIndex: stackZ,
        }}
      >
        <Header>
          <DrawerTitle $accent="gold">
            <DrawerFrontDeskIcon size={14} />
            Front Desk
          </DrawerTitle>

          <ControlRow>
            <ZoomTrio>
              <Tooltip accent={colors.gold} label="Zoom out">
                <ControlBtn onClick={zoomOut} disabled={zoom <= ZOOM_STEPS[0]}>−</ControlBtn>
              </Tooltip>
              <Tooltip accent={colors.gold} label={`Zoom ${Math.round(zoom * 100)}% — click to reset`}>
                <ZoomLabel onClick={zoomReset}>
                  {Math.round(zoom * 100)}%
                </ZoomLabel>
              </Tooltip>
              <Tooltip accent={colors.gold} label="Zoom in">
                <ControlBtn onClick={zoomIn} disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}>+</ControlBtn>
              </Tooltip>
            </ZoomTrio>

            <ZoomDDMWrap onClick={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
              <Tooltip label={`Zoom: ${Math.round(zoom * 100)}%`}>
              <ZoomDDMTrigger
                $open={zoomDDMOpen}
                onClick={() => setZoomDDMOpen((v) => !v)}
                aria-label={`Zoom ${Math.round(zoom * 100)}%`}
              >
                {Math.round(zoom * 100)}%
                <ZoomDDMArrow $open={zoomDDMOpen}>▾</ZoomDDMArrow>
              </ZoomDDMTrigger>
              </Tooltip>
              {zoomDDMOpen && (
                <ZoomDDMPanel>
                  <ZoomDDMItem
                    disabled={zoom <= ZOOM_STEPS[0]}
                    $disabled={zoom <= ZOOM_STEPS[0]}
                    onClick={zoomOut}
                  >
                    <ZoomDDMGlyph>−</ZoomDDMGlyph>
                    <span>Zoom out</span>
                  </ZoomDDMItem>
                  <ZoomDDMItem
                    onClick={() => { zoomReset(); setZoomDDMOpen(false); }}
                  >
                    <ZoomDDMGlyph>⟳</ZoomDDMGlyph>
                    <span>Reset · 100%</span>
                  </ZoomDDMItem>
                  <ZoomDDMItem
                    disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                    $disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                    onClick={zoomIn}
                  >
                    <ZoomDDMGlyph>+</ZoomDDMGlyph>
                    <span>Zoom in</span>
                  </ZoomDDMItem>
                </ZoomDDMPanel>
              )}
            </ZoomDDMWrap>

            <Separator />

            <Tooltip accent={colors.gold} label={flipTitle}>
              <ControlBtn onClick={flipAnchor} aria-label={flipTitle}>⇄</ControlBtn>
            </Tooltip>
            <Tooltip accent={colors.gold} label="Open in new window">
              <ControlBtn onClick={popout}>⧉</ControlBtn>
            </Tooltip>
            <Tooltip accent={colors.gold} label={fullscreen ? "Exit full screen (Esc)" : "Full screen"}>
              <ControlBtn onClick={() => setFullscreen((p) => !p)}>
                {fullscreen ? "⊡" : "⊞"}
              </ControlBtn>
            </Tooltip>
            <Tooltip accent={colors.gold} label="Close (Esc)">
              <NeonX accent="gold" onClick={() => { setOpen(false); setFullscreen(false); }} />
            </Tooltip>
          </ControlRow>
        </Header>

        {/* ON-SHIFT bar on top (visible on every tab), then the two
            centered tab rows (operator layout 2026-07-03). */}
        <Gutter $fs={fullscreen}>
        <div style={{ padding: "0.5rem 0 0.25rem" }}>
          <FrontDeskShiftBar />
        </div>
        {TAB_ROWS.map((row, i) => (
          <div key={i}>
            <TabBar style={i === 0 ? { borderBottom: "none" } : { marginBottom: "0.5rem" }}>
              {row.map((t) => {
                const { label, Icon } = TAB_META[t];
                return (
                  <Tooltip key={t} accent={colors.gold} label={label}>
                    <TabBtn $active={activeTab === t} onClick={() => switchTab(t)}>
                      <Icon size={14} />
                      {label}
                    </TabBtn>
                  </Tooltip>
                );
              })}
            </TabBar>
          </div>
        ))}

        <ContentWrap style={{ fontSize: `${zoom}rem` }}>
          {everOpened && <>
          {activeTab === "phone" && <PhoneTab />}
          {activeTab === "sms" && <SmsTab />}
          {activeTab === "fax" && <FaxTab />}
          {activeTab === "contacts" && <ContactsTab />}
          {activeTab === "voicemails" && <VoicemailsTab />}
          {activeTab === "recordings" && <RecordingsTab />}
          {activeTab === "alerts" && <AlertsTab />}
          {activeTab === "tickets" && <TicketsTab />}
          </>}
        </ContentWrap>
        </Gutter>

        {!fullscreen && (<Tooltip label="Drag to resize"><Resize $anchor={anchor} onMouseDown={onResizeStart} aria-label="Drag to resize" /></Tooltip>)}
      </Panel>
    </>
  );
}

// ── Tab stubs (filled in by later phases) ────────────────────────
