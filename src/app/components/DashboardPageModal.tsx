"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useEffect, useRef, useState, useCallback } from "react";
import { colors, type GlowColor } from "../theme";
import NeonX from "./NeonX";
import CopyLinkButton from "./CopyLinkButton";
import Tooltip from "./ui/Tooltip";
import { useModalLifecycle } from "../lib/drawerKnobs";
import { useTerminal } from "./TerminalProvider";
import { usePreview } from "./PreviewDrawer";
import { Backdrop, Panel, Header, Title, Spacer, CtrlBtn, ZoomLabel, Separator, ZoomTrio, ZoomDDMWrap, ZoomDDMTrigger, ZoomDDMArrow, ZoomDDMPanel, ZoomDDMItem, ZoomDDMGlyph, Body, FrameShell, Frame, Blackout, BlackoutMsg, BlackoutSub, BlackoutBtn } from "./DashboardPageModal.styles";

type Props = {
  pageKey: string;
  title: string;
  glow: GlowColor;
  /** Sub-view inside the embedded page (`?view=`), so a link can open a tile
   *  at a specific panel rather than at its landing grid. */
  view?: string;
  /** The embedded page reporting that its own sub-view changed, so the parent
   *  can keep the address bar shareable while you click around inside. */
  onViewChange?: (view: string | null, push?: boolean) => void;
  onClose: () => void;
};

const HEARTBEAT_MS = 1200;
const STALE_MS = 3500;
const ZOOM_STEP = 10;
const ZOOM_MIN = 50;
const ZOOM_MAX = 200;

const SidebarSvg = ({ open }: { open: boolean }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    <line x1="15" y1="4" x2="15" y2="20" />
    {open && <circle cx="6" cy="12" r="0.8" fill="currentColor" />}
  </svg>
);

export default function DashboardPageModal({ pageKey, title, glow, view, onViewChange, onClose }: Props) {
  useModalLifecycle();
  const [sidebarShown, setSidebarShown] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [zoomDDMOpen, setZoomDDMOpen] = useState(false);
  const [popoutActive, setPopoutActive] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const channelName = `tgv-dash-${pageKey}-popout`;
  const windowName = `tgv-dash-${pageKey}-popout`;
  const lastBeat = useRef<number>(0);

  // Only the view we were OPENED at goes in the src. Once the iframe is live it
  // reports its own view changes upward (tgv-view-change) and the parent writes
  // them to the address bar — feeding those back into src would reload the
  // iframe on every click and throw away whatever the operator was doing.
  // A view change that did NOT come from the iframe (Back/Forward, the Find palette) reloads the
  // iframe at that view — otherwise Back to ?view=home left the modal showing whatever it last had.
  const [srcView, setSrcView] = useState(view);
  const reportedView = useRef(view ?? null);
  useEffect(() => {
    if ((view ?? null) === reportedView.current) return;
    reportedView.current = view ?? null;
    setSrcView(view);
    setIframeKey((k) => k + 1);
  }, [view]);
  const viewQS = srcView ? `&view=${encodeURIComponent(srcView)}` : "";
  const iframeSrc = `/dashboard/${pageKey}?embedded=1${viewQS}`;

  useEffect(() => {
    const prevModal = document.body.dataset.dashboardModal;
    const prevSide = document.body.dataset.dashboardSidebar;
    document.body.dataset.dashboardModal = "open";
    document.body.dataset.dashboardSidebar = sidebarShown ? "shown" : "hidden";
    return () => {
      if (prevModal === undefined) delete document.body.dataset.dashboardModal;
      else document.body.dataset.dashboardModal = prevModal;
      if (prevSide === undefined) delete document.body.dataset.dashboardSidebar;
      else document.body.dataset.dashboardSidebar = prevSide;
    };
  }, [sidebarShown]);

  useEscapeToClose({ open: true, onClose });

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

  // ESC pressed inside the embedded iframe can't bubble up to the parent;
  // the iframe forwards it as a postMessage so the modal still closes.
  // Same path is used by the iframe's `>_ terminal` button to open the
  // parent's CliTerminal on top of this modal — position:fixed elements
  // inside an iframe can't escape the iframe's bounds.
  const { toggleTerminal, runCommand } = useTerminal();
  const { openPreview } = usePreview();
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const t = e.data?.type;
      if (t === "tgv-modal-close") onClose();
      else if (t === "tgv-toggle-terminal") toggleTerminal();
      else if (t === "tgv-run-command" && typeof e.data?.script === "string") {
        // An embedded Utils action Run forwards here so the parent's mounted CliTerminal
        // renders the stream (runCommand opens the terminal itself).
        runCommand(e.data.script, Array.isArray(e.data.args) ? e.data.args : []);
      }
      else if (t === "tgv-open-preview" && typeof e.data?.domain === "string") {
        openPreview(e.data.domain);
      }
      else if (t === "tgv-view-change") {
        const v = typeof e.data?.view === "string" && e.data.view ? e.data.view : null;
        reportedView.current = v;
        // `push`: the page says this move is a destination (Modules' panels), so Back returns to it.
        onViewChange?.(v, e.data?.push === true);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [onClose, toggleTerminal, runCommand, openPreview, onViewChange]);

  // Popout ↔ main coordination via BroadcastChannel heartbeat.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(channelName);

    const check = setInterval(() => {
      if (lastBeat.current && Date.now() - lastBeat.current > STALE_MS) {
        setPopoutActive(false);
        lastBeat.current = 0;
      }
    }, 700);

    bc.onmessage = (e) => {
      const t = e.data?.type;
      if (t === "popout-open") {
        lastBeat.current = Date.now();
        setPopoutActive(true);
      } else if (t === "popout-close") {
        lastBeat.current = 0;
        setPopoutActive(false);
        setIframeKey((k) => k + 1);
      }
    };

    bc.postMessage({ type: "ping" });

    return () => {
      clearInterval(check);
      bc.close();
    };
  }, [channelName]);

  const openPopout = useCallback(() => {
    const w = Math.round(window.screen.width * 0.8);
    const h = Math.round(window.screen.height * 0.85);
    const left = Math.round((window.screen.width - w) / 2);
    const top = Math.round((window.screen.height - h) / 2);
    window.open(
      `/dashboard/${pageKey}?popout=1${viewQS}`,
      windowName,
      `width=${w},height=${h},left=${left},top=${top}`
    );
  }, [pageKey, windowName, viewQS]);

  const closePopout = useCallback(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(channelName);
    bc.postMessage({ type: "popout-close-request" });
    bc.close();
  }, [channelName]);

  return (
    <>
      <Backdrop onClick={onClose} />
      <Panel $glow={glow} $fs={fullscreen} role="dialog" aria-modal="true" aria-label={title}>
        <Header $glow={glow}>
          <Title $accent={glow}>{title}</Title>
          <Spacer />

          <ZoomTrio>
            <Tooltip accent={colors[glow]} label="Zoom out" disabled={zoom <= ZOOM_MIN}>
              <CtrlBtn
                $glow={glow}
                onClick={() => setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))}
                disabled={zoom <= ZOOM_MIN}
                aria-label="Zoom out"
              >
                −
              </CtrlBtn>
            </Tooltip>
            <Tooltip accent={colors[glow]} label="Reset zoom">
              <ZoomLabel
                $glow={glow}
                onClick={() => setZoom(100)}
                aria-label={`Zoom ${zoom}% (click to reset)`}
              >
                {zoom}%
              </ZoomLabel>
            </Tooltip>
            <Tooltip accent={colors[glow]} label="Zoom in" disabled={zoom >= ZOOM_MAX}>
              <CtrlBtn
                $glow={glow}
                onClick={() => setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))}
                disabled={zoom >= ZOOM_MAX}
                aria-label="Zoom in"
              >
                +
              </CtrlBtn>
            </Tooltip>
          </ZoomTrio>

          <ZoomDDMWrap onClick={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
            <Tooltip accent={colors[glow]} label="Zoom">
              <ZoomDDMTrigger
                $glow={glow}
                $open={zoomDDMOpen}
                onClick={() => setZoomDDMOpen((v) => !v)}
                aria-label={`Zoom ${zoom}%`}
              >
                {zoom}%
                <ZoomDDMArrow $open={zoomDDMOpen}>▾</ZoomDDMArrow>
              </ZoomDDMTrigger>
            </Tooltip>
            {zoomDDMOpen && (
              <ZoomDDMPanel $glow={glow}>
                <ZoomDDMItem
                  $glow={glow}
                  disabled={zoom <= ZOOM_MIN}
                  $disabled={zoom <= ZOOM_MIN}
                  onClick={() => {
                    setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP));
                  }}
                >
                  <ZoomDDMGlyph>−</ZoomDDMGlyph>
                  <span>Zoom out</span>
                </ZoomDDMItem>
                <ZoomDDMItem
                  $glow={glow}
                  onClick={() => {
                    setZoom(100);
                    setZoomDDMOpen(false);
                  }}
                >
                  <ZoomDDMGlyph>⟳</ZoomDDMGlyph>
                  <span>Reset · 100%</span>
                </ZoomDDMItem>
                <ZoomDDMItem
                  $glow={glow}
                  disabled={zoom >= ZOOM_MAX}
                  $disabled={zoom >= ZOOM_MAX}
                  onClick={() => {
                    setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP));
                  }}
                >
                  <ZoomDDMGlyph>+</ZoomDDMGlyph>
                  <span>Zoom in</span>
                </ZoomDDMItem>
              </ZoomDDMPanel>
            )}
          </ZoomDDMWrap>

          <Separator $glow={glow} />

          <Tooltip accent={colors[glow]} label={sidebarShown ? "Hide side drawers" : "Show side drawers"}>
            <CtrlBtn
              $glow={glow}
              $active={sidebarShown}
              onClick={() => setSidebarShown((v) => !v)}
              aria-label={sidebarShown ? "Hide side drawers" : "Show side drawers"}
            >
              <SidebarSvg open={sidebarShown} />
            </CtrlBtn>
          </Tooltip>

          <Tooltip accent={colors[glow]} label={popoutActive ? "Already open in pop-out" : "Open in new window"}>
            <CtrlBtn
              $glow={glow}
              onClick={openPopout}
              disabled={popoutActive}
              aria-label="Open in new window"
            >
              ⧉
            </CtrlBtn>
          </Tooltip>

          <Tooltip accent={colors[glow]} label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
            <CtrlBtn
              $glow={glow}
              $active={fullscreen}
              onClick={() => setFullscreen((p) => !p)}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {fullscreen ? "⊡" : "⊞"}
            </CtrlBtn>
          </Tooltip>

          {/* The URL already describes this modal — the button is the shortcut
              for sending it to someone without going near the address bar. */}
          <Tooltip accent={colors[glow]} label="Copy link to this view">
            <CopyLinkButton
              url={() => window.location.href}
              label={`Copy link to ${title}`}
            />
          </Tooltip>

          <Tooltip accent={colors[glow]} label="Close (Esc)">
            <NeonX accent={glow} onClick={onClose} title="Close (Esc)" />
          </Tooltip>
        </Header>

        <Body>
          {popoutActive ? (
            <Blackout $glow={glow}>
              <BlackoutMsg>Currently working in pop-out window</BlackoutMsg>
              <BlackoutSub>
                Your work is live in the other window. Close the pop-out to continue here.
              </BlackoutSub>
              <BlackoutBtn $glow={glow} type="button" onClick={closePopout}>
                Close pop-out
              </BlackoutBtn>
            </Blackout>
          ) : (
            <FrameShell $zoom={zoom}>
              <Frame key={iframeKey} src={iframeSrc} title={title} />
            </FrameShell>
          )}
        </Body>
      </Panel>
    </>
  );
}
