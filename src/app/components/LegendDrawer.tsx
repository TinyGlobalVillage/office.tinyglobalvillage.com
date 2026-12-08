"use client";
import { defaultDrawerTabY } from "../lib/drawerTabSlots";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { DrawerTabLabel } from "../styled";
import { DTogExpandIcon } from "./icons";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import { useKnobVisibility } from "../lib/drawerKnobs";
import { useDrawerLifecycle, DRAWER_DATA_ATTR } from "../lib/drawerStack";
import { useDrawerPersistedState } from "../lib/drawerPersist";
import { Tab, Panel, Header, HeaderLabel, HeaderTitle, ItemList, Item, ItemGlyph, ItemLabel, ItemDesc, Footer, ActionBtn } from "./LegendDrawer.styles";

type LegendItem = { glyph: string; label: string; desc: string };
type PageLegend = { title: string; items: LegendItem[] };

const LEGENDS: Record<string, PageLegend> = {
  "/dashboard": {
    title: "Dashboard",
    items: [
      { glyph: "●", label: "Online",    desc: "Service is running normally" },
      { glyph: "○", label: "Offline",   desc: "User is not currently active" },
      { glyph: "↺", label: "Restarts",  desc: "Number of times the process has restarted" },
      { glyph: "▲", label: "Deploy",    desc: "Trigger a deployment or build" },
      { glyph: "MB", label: "Memory",   desc: "RAM consumed by the process in megabytes" },
      { glyph: "%",  label: "CPU",      desc: "CPU usage percentage at last sample" },
    ],
  },
  "/dashboard/processes": {
    title: "Processes",
    items: [
      { glyph: "●",    label: "Green dot",     desc: "Process is online and running" },
      { glyph: "●",    label: "Gray dot",      desc: "Process is stopped" },
      { glyph: "●",    label: "Red dot",       desc: "Process has errored or crashed" },
      { glyph: "#N",   label: "PM2 ID",        desc: "Unique PM2 process identifier" },
      { glyph: ":PORT", label: "Port",         desc: "Network port this service listens on" },
      { glyph: "↺ N",  label: "Restart count", desc: "How many times PM2 has restarted this process" },
      { glyph: "MB",   label: "Memory",        desc: "RAM used by this process" },
      { glyph: "% CPU", label: "CPU",          desc: "CPU usage at last 1s sample" },
      { glyph: "up Xh", label: "Uptime",       desc: "How long since the process last started" },
    ],
  },
  "/dashboard/deploy": {
    title: "Deploy",
    items: [
      { glyph: "▲", label: "Deploy",  desc: "Run build & restart the selected project" },
      { glyph: "↺", label: "Rebuild", desc: "Force a clean rebuild from source" },
      { glyph: "⬡", label: "Project", desc: "A Next.js client project managed by PM2" },
      { glyph: "●", label: "Online",  desc: "Project is live and serving traffic" },
      { glyph: "○", label: "Stopped", desc: "Project is not serving traffic" },
    ],
  },
  "/dashboard/database": {
    title: "Database",
    items: [
      { glyph: "⊞",    label: "Table",       desc: "A PostgreSQL database table" },
      { glyph: "→",    label: "Foreign key", desc: "A relation to another table" },
      { glyph: "PK",   label: "Primary key", desc: "Unique row identifier" },
      { glyph: "NULL", label: "Nullable",    desc: "Column allows null values" },
      { glyph: "▶",    label: "Run query",   desc: "Execute the SQL in the editor" },
      { glyph: "#",    label: "Row count",   desc: "Number of rows returned or in table" },
    ],
  },
  "/dashboard/utils": {
    title: "Utils",
    items: [
      { glyph: "▶",  label: "Run",      desc: "Execute this utility script" },
      { glyph: ">_", label: "Terminal", desc: "Open the live terminal drawer" },
      { glyph: "⊘",  label: "Kill",     desc: "Abort the currently running command" },
      { glyph: "●",  label: "Running",  desc: "A command is actively executing" },
      { glyph: "✓",  label: "Exit 0",   desc: "Command completed successfully" },
      { glyph: "✗",  label: "Exit N",   desc: "Command failed with non-zero exit code" },
    ],
  },
  "/dashboard/editor": {
    title: "Editor",
    items: [
      { glyph: "▸", label: "Folder",   desc: "Click to expand / collapse directory" },
      { glyph: "·", label: "File",     desc: "Click to open file in editor" },
      { glyph: "●", label: "Unsaved",  desc: "Yellow dot on tab = unsaved changes" },
      { glyph: "✓", label: "Saved",    desc: "Auto-save fires 1.2s after last keystroke" },
      { glyph: "▶", label: "Deploy",   desc: "Rebuild & restart this project via PM2" },
      { glyph: "×", label: "Close tab", desc: "Close the editor tab (file stays on disk)" },
    ],
  },
  "/dashboard/storage": {
    title: "Storage",
    items: [
      { glyph: "📁",    label: "Bucket",    desc: "A project-scoped folder in the CDN" },
      { glyph: "⬆",    label: "Upload",    desc: "Drag-drop or click to upload files" },
      { glyph: "🔗",   label: "Copy URL",  desc: "Copies the permanent public CDN link" },
      { glyph: "⧉",    label: "Open",      desc: "Open the file in a new browser tab" },
      { glyph: "✕",    label: "Delete",    desc: "Permanently remove the file from CDN" },
      { glyph: "/media/", label: "Path prefix", desc: "All CDN files are served under /media/" },
    ],
  },
};

function getLegend(pathname: string): PageLegend | null {
  if (LEGENDS[pathname]) return LEGENDS[pathname];
  const match = Object.keys(LEGENDS)
    .filter((k) => pathname.startsWith(k))
    .sort((a, b) => b.length - a.length)[0];
  return match ? LEGENDS[match] : null;
}

// ── Constants ────────────────────────────────────────────────────

const TAB_STORAGE_KEY = "tgv-drawer-tab-legend-y.v2";
const DRAWER_ID = "legend";

function getDefaultTabY() {
  return defaultDrawerTabY("legend");
}

// ── Component ────────────────────────────────────────────────────

export default function LegendDrawer() {
  const [open, setOpen] = useState(false);
  const [tabY, setTabY] = useState<number>(400);
  const [anchor, setAnchor] = useDrawerPersistedState<"left" | "right">(DRAWER_ID, "anchor", "right");
  const pathname = usePathname();
  const legend = getLegend(pathname ?? "");
  const { hideKnob } = useKnobVisibility();

  const startTabY = useRef(0);
  const startTabPos = useRef(0);
  const didDrag = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(TAB_STORAGE_KEY);
    setTabY(saved ? parseInt(saved, 10) : getDefaultTabY());
  }, []);

  const { position: stackPosition } = useDrawerLifecycle({
    id: DRAWER_ID,
    open,
    setOpen,
  });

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
        localStorage.setItem(TAB_STORAGE_KEY, String(next));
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

  if (!legend) return null;

  const flipAnchor = () => setAnchor((p) => (p === "left" ? "right" : "left"));
  const stackZ = 60 + Math.max(0, stackPosition) * 2;
  const closedTransform = anchor === "right" ? "translateX(100%)" : "translateX(-100%)";
  const flipTitle = anchor === "right" ? "Mirror to left edge" : "Mirror to right edge";
  const arrowSide: "left" | "right" = anchor === "right"
    ? (open ? "left" : "right")
    : (open ? "right" : "left");

  return (
    <>
      {!hideKnob && (
        <Tooltip label="Page legend">
        <Tab
          {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
          $open={open}
          $anchor={anchor}
          onMouseDown={onTabMouseDown}
          aria-label="Page legend"
          style={{ top: tabY, zIndex: open ? stackZ + 1 : 100 }}
        >
          <DTogExpandIcon side={arrowSide} size={14} />
          <DrawerTabLabel>Legend</DrawerTabLabel>
        </Tab>
        </Tooltip>
      )}

      <Panel
        {...{ [DRAWER_DATA_ATTR]: DRAWER_ID }}
        $anchor={anchor}
        style={{
          transform: open ? "translateX(0)" : closedTransform,
          boxShadow: open
            ? (anchor === "right" ? "-8px 0 40px rgba(0,0,0,0.6)" : "8px 0 40px rgba(0,0,0,0.6)")
            : "none",
          zIndex: stackZ,
        }}
      >
        <Header>
          <div>
            <HeaderLabel>Page Legend</HeaderLabel>
            <HeaderTitle>{legend.title}</HeaderTitle>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Tooltip label={flipTitle}><ActionBtn onClick={flipAnchor} aria-label={flipTitle}>⇄</ActionBtn></Tooltip>
            <NeonX accent="gold" onClick={() => setOpen(false)} title="Close legend" />
          </div>
        </Header>

        <ItemList>
          {legend.items.map((item) => (
            <Item key={item.glyph + item.label}>
              <ItemGlyph>{item.glyph}</ItemGlyph>
              <div>
                <ItemLabel>{item.label}</ItemLabel>
                <ItemDesc>{item.desc}</ItemDesc>
              </div>
            </Item>
          ))}
        </ItemList>

        <Footer>Legend updates per page</Footer>
      </Panel>
    </>
  );
}
