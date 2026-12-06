"use client";
import { defaultDrawerTabY } from "../lib/drawerTabSlots";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import styled from "styled-components";
import { rgb } from "../theme";
import {
  DrawerPanel,
  DrawerHeader,
  DrawerTab,
  DrawerTabLabel,
  DrawerResizeHandle,
  DrawerTitle,
  PanelIconBtn,
} from "../styled";
import { DrawerInboxIcon } from "./icons";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import { useKnobVisibility } from "../lib/drawerKnobs";
import { useDrawerLifecycle, DRAWER_DATA_ATTR } from "../lib/drawerStack";
import { DRAWER_TAB_EVENT, type DrawerTabDetail } from "./dashboardTiles";
import { useDrawerPersistedState } from "../lib/drawerPersist";

const EmailErrorBoundary = dynamic(
  () => import("@tgv/module-inbox/components/EmailErrorBoundary"),
  { ssr: false }
);
const InboxAccounts = dynamic(() => import("./InboxAccounts"), { ssr: false });

const MailApp = dynamic(
  () => import("@tgv/module-inbox/components/mail/MailApp"),
  { ssr: false }
);

const MIN_W = 420;
const MAX_W = 1400;
const DEFAULT_W = 1080;
const TAB_STORAGE_KEY = "tgv-drawer-tab-inbox-y";
const DRAWER_ID = "inbox";

function getDefaultTabY() {
  return defaultDrawerTabY("inbox");
}

// ── Styled ───────────────────────────────────────────────────────

const SideTab = styled(DrawerTab).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $side: p.$anchor,
  $accent: "cyan",
}))<{ $openOffset: string; $open: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right" : "left")}: ${(p) => p.$openOffset};
  z-index: 62;
  ${(p) => (p.$anchor === "right" ? "border-right: none;" : "border-left: none;")}
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1), right 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s;
  backdrop-filter: ${(p) => (p.$open ? "none" : "blur(8px)")};

  @media (max-width: 768px) {
    ${(p) => (p.$anchor === "right"
      ? `right: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`
      : `left: ${p.$openOffset === "0" ? "0" : "calc(100vw - 28px)"};`)}
    ${(p) => (p.$open ? "display: none;" : "")}
  }
`;

const Panel = styled(DrawerPanel)<{ $fs?: boolean; $anchor: "left" | "right" }>`
  ${(p) => (p.$anchor === "right" ? "right: 0;" : "left: 0;")}
  max-width: ${(p) => (p.$fs ? "100vw" : "85vw")};
  ${(p) => (p.$anchor === "right"
    ? `border-left: ${p.$fs ? "none" : `1px solid rgba(${rgb.cyan}, 0.18)`};`
    : `border-right: ${p.$fs ? "none" : `1px solid rgba(${rgb.cyan}, 0.18)`};`)}

  [data-theme="light"] & {
    ${(p) => (p.$anchor === "right" ? "border-left-color" : "border-right-color")}: rgba(${rgb.cyan}, 0.1);
  }
`;

const Header = styled(DrawerHeader)`
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(${rgb.cyan}, 0.15);
`;

const ControlRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: auto;
`;

const ControlBtn = styled(PanelIconBtn)`
  width: 2.125rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  color: #00bfff;
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.7);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;

  &:hover:not(:disabled) {
    background: rgba(${rgb.cyan}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.cyan}, 0.5);
  }

  &:active:not(:disabled) {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  [data-theme="light"] & { text-shadow: none; }

  svg { width: 14px; height: 14px; }

  @media (max-width: 768px) {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1.1875rem;
    border-radius: 0.625rem;
  }
`;

const ZoomLabel = styled.button`
  font-size: 0.6875rem;
  font-weight: 800;
  font-family: var(--font-geist-mono), monospace;
  padding: 0 0.5rem;
  height: 2.125rem;
  border-radius: 0.5rem;
  background: rgba(${rgb.cyan}, 0.14);
  border: 1px solid rgba(${rgb.cyan}, 0.45);
  color: #00bfff;
  text-shadow: 0 0 6px rgba(${rgb.cyan}, 0.7);
  cursor: pointer;
  min-width: 44px;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: rgba(${rgb.cyan}, 0.28);
    box-shadow: 0 0 10px rgba(${rgb.cyan}, 0.5);
  }

  [data-theme="light"] & { text-shadow: none; }
`;

const Separator = styled.div`
  width: 1px;
  height: 1.25rem;
  margin: 0 0.375rem;
  background: rgba(${rgb.cyan}, 0.3);
`;

const ContentWrap = styled.div`
  flex: 1;
  overflow: hidden;
`;

const Resize = styled(DrawerResizeHandle).attrs<{ $anchor: "left" | "right" }>((p) => ({
  $accent: "cyan",
  $anchor: p.$anchor,
}))<{ $anchor: "left" | "right" }>``;

// ── Component ────────────────────────────────────────────────────

export default function InboxDrawer() {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useDrawerPersistedState<number>(DRAWER_ID, "width", DEFAULT_W);
  const [fullscreen, setFullscreen] = useDrawerPersistedState<boolean>(DRAWER_ID, "fullscreen", false);
  const [zoom, setZoom] = useDrawerPersistedState<number>(DRAWER_ID, "zoom", 1.0);
  const [anchor, setAnchor] = useDrawerPersistedState<"left" | "right">(DRAWER_ID, "anchor", "left");
  const [tabY, setTabY] = useState<number>(540);
  const drawerRef = useRef<HTMLDivElement>(null);
  const resizing = useRef(false);
  const startX = useRef(0);
  const startW = useRef(0);

  useEffect(() => { setTabY(getDefaultTabY()); }, []);

  const { hideKnob } = useKnobVisibility();

  // Where the client is (app / folder / conversation / settings section), as a short path —
  // written to ?tile=Inbox&view=<path> so a copied link reopens the same place.
  const [view, setView] = useState<string | null>(null);
  // The path a shared link arrived with; the client reads it once when it mounts.
  const [arrival, setArrival] = useState<{ view: string; n: number } | null>(null);
  const [everOpen, setEverOpen] = useState(false);
  // The "Mail accounts" screen (connect / disconnect your own mailboxes) replaces the client while open.
  const [accounts, setAccounts] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => { if (open) setEverOpen(true); }, [open]);

  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<DrawerTabDetail>).detail;
      if (!d || d.drawer !== DRAWER_ID || !d.tab) return;
      setOpen(true);
      // ?tile=Inbox&view=accounts is the "Mail accounts" screen (also where an OAuth sign-in returns to).
      if (d.tab === "accounts") { setAccounts(true); return; }
      setAccounts(false);
      setArrival((a) => ({ view: d.tab, n: (a?.n ?? 0) + 1 }));
    };
    window.addEventListener(DRAWER_TAB_EVENT, handler);
    return () => window.removeEventListener(DRAWER_TAB_EVENT, handler);
  }, []);

  const { position: stackPosition } = useDrawerLifecycle({
    id: DRAWER_ID,
    open,
    setOpen,
    onClose: () => setFullscreen(false),
    urlView: accounts ? "accounts" : view,
  });

  // Body flag so DrawerStackController suspends its ESC close while a drawer
  // is fullscreen (the local handler exits fullscreen on ESC instead).
  useEffect(() => {
    if (!open || !fullscreen) return;
    document.body.dataset.drawerFullscreen = "1";
    return () => { delete document.body.dataset.drawerFullscreen; };
  }, [open, fullscreen]);

  // Local ESC: exit fullscreen only — closing the top is the controller's job.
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
    window.open("/dashboard/email?popout=1", "tgv-inbox-drawer", `width=${w},height=${h},left=${left},top=${top}`);
  };

  const flipAnchor = () => setAnchor((p) => (p === "left" ? "right" : "left"));
  const stackZ = 60 + Math.max(0, stackPosition) * 2;
  const closedTransform = anchor === "right" ? "translateX(100%)" : "translateX(-100%)";
  const flipTitle = anchor === "left" ? "Mirror to right edge" : "Mirror to left edge";

  return (
    <>
      {!hideKnob && (
        <Tooltip label={open ? "Close inbox" : "Open inbox"}>
        <SideTab
          {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
          onMouseDown={onTabMouseDown}
          aria-label={open ? "Close inbox" : "Open inbox"}
          $open={open && !fullscreen}
          $anchor={anchor}
          $openOffset={open && !fullscreen ? `min(${width}px, 85vw)` : "0"}
          style={{
            top: tabY,
            zIndex: open ? stackZ + 1 : 100,
            backgroundColor: open
              ? `rgba(${rgb.cyan}, 0.25)`
              : `rgba(${rgb.cyan}, 0.12)`,
          }}
        >
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <DrawerInboxIcon size={16} />
          </span>
          <DrawerTabLabel>Inbox</DrawerTabLabel>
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
          <DrawerTitle $accent="cyan">
            <svg width="14" height="12" viewBox="0 0 13 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="0.65" y="0.65" width="11.7" height="9.7" rx="1.4"/>
              <path d="M0.65 2.8L6.5 6.2l5.85-3.4"/>
            </svg>
            Inbox
          </DrawerTitle>

          <ControlRow>
            <Tooltip label="Zoom out"><ControlBtn onClick={zoomOut} aria-label="Zoom out" disabled={zoom <= ZOOM_STEPS[0]}>−</ControlBtn></Tooltip>
            <ZoomLabel onClick={zoomReset} aria-label={`Zoom: ${Math.round(zoom * 100)}% (click to reset)`}>
              {Math.round(zoom * 100)}%
            </ZoomLabel>
            <Tooltip label="Zoom in"><ControlBtn onClick={zoomIn} aria-label="Zoom in" disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}>+</ControlBtn></Tooltip>

            <Separator />

            <Tooltip label={flipTitle}><ControlBtn onClick={flipAnchor} aria-label={flipTitle}>⇄</ControlBtn></Tooltip>
            <Tooltip label="Open in new window"><ControlBtn onClick={popout} aria-label="Open in new window">⧉</ControlBtn></Tooltip>
            <Tooltip label={fullscreen ? "Exit full screen (Esc)" : "Full screen"}>
              <ControlBtn onClick={() => setFullscreen((p) => !p)} aria-label={fullscreen ? "Exit full screen (Esc)" : "Full screen"}>
                {fullscreen ? "⊡" : "⊞"}
              </ControlBtn>
            </Tooltip>
            <NeonX accent="cyan" onClick={() => { setOpen(false); setFullscreen(false); }} title="Close (Esc)" />
          </ControlRow>
        </Header>

        <ContentWrap style={{ fontSize: `${zoom}rem` }}>
          <EmailErrorBoundary>
            {everOpen && accounts && (
              <InboxAccounts onDone={(changed) => { setAccounts(false); if (changed) setReload((n) => n + 1); }} />
            )}
            {everOpen && !accounts && (
              <MailApp key={`${arrival?.n ?? 0}:${reload}`} zoom={zoom} view={arrival?.view ?? null} onViewChange={setView} onManageAccounts={() => setAccounts(true)} />
            )}
          </EmailErrorBoundary>
        </ContentWrap>

        {!fullscreen && (<Tooltip label="Drag to resize"><Resize $anchor={anchor} onMouseDown={onResizeStart} aria-label="Drag to resize" /></Tooltip>)}
      </Panel>
    </>
  );
}
