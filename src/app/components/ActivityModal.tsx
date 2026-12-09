"use client";

import { usePaneUrl } from "@/app/lib/tileUrl";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState, useEffect, useRef } from "react";
import LogsModal, { type TabMode } from "./LogsModal";
import { colors, type GlowColor } from "../theme";
import NeonX from "./NeonX";
import { LogsIcon, ArchiveIcon } from "./icons";
import { useModalLifecycle } from "../lib/drawerKnobs";
import { Backdrop, Panel, Header, Title, Spacer, DropWrap, DropMenu, DropItem, CtrlBtn, CustomInput, PageInfo, ListBody, Empty, Row, TimeLabel, TypeBadge, EventText } from "./ActivityModal.styles";

type ActivityEvent = {
  timeLabel: string;
  actor: string;
  event: string;
  type: "pm2" | "git" | "system" | "milestone";
  /** milestone rows: theme accent they glow in */
  glow?: string;
};

const TYPE_COLOR: Record<string, string> = {
  pm2:    colors.gold,
  git:    colors.pink,
  system: colors.green,
  milestone: colors.cyan,
};
const glowName = (g?: string): GlowColor => (g && g in colors ? (g as GlowColor) : "cyan");

const PAGE_OPTIONS = [5, 10, 25, 50] as const;

function ArrowGlyph({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {dir === "left"
        ? <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

function CaretDown() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 7L1 3h8L5 7z" />
    </svg>
  );
}

export default function ActivityModal({
  onClose,
  /** Child surface from the dashboard search (OFFICE_CHILDREN → detail):
   *  "logs" or "archive" opens that LogsModal straight away. */
  initialTab,
}: {
  onClose: () => void;
  initialTab?: string;
}) {
  useModalLifecycle();
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [perPage, setPerPage] = useState<number>(25);
  const [customPerPage, setCustomPerPage] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [page, setPage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [logsTab, setLogsTab] = useState<TabMode | null>(
    initialTab === "logs" || initialTab === "archive" ? initialTab : null,
  );
  const [showDropdown, setShowDropdown] = useState(false);
  usePaneUrl("Logs", logsTab);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/activity")
      .then((r) => r.json())
      .then((d) => { setActivity(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (fullscreen) { setFullscreen(false); return; }
      onClose();
    },
  });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setShowDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const effectivePerPage = showCustom && parseInt(customPerPage) > 0
    ? parseInt(customPerPage) : perPage;
  const totalPages = Math.max(1, Math.ceil(activity.length / effectivePerPage));
  const pageItems = activity.slice(page * effectivePerPage, (page + 1) * effectivePerPage);

  return (
    <>
      {logsTab && <LogsModal onClose={() => setLogsTab(null)} initialTab={logsTab} />}
      <Backdrop onClick={onClose} />
      <Panel $fs={fullscreen}>
        <Header>
          <Title>Recent Activity</Title>
          {(["logs", "archive"] as TabMode[]).map((t) => (
            <CtrlBtn key={t} onClick={() => setLogsTab(t)} title={t === "logs" ? "Open logs" : "Open archive"}>
              {t === "logs" ? <LogsIcon size={14} /> : <ArchiveIcon size={14} />}
              <span>{t === "logs" ? "Logs" : "Archive"}</span>
            </CtrlBtn>
          ))}
          <Spacer />
          <DropWrap ref={dropRef}>
            <CtrlBtn $active onClick={() => setShowDropdown((p) => !p)} title="Items per page">
              <span>{showCustom && parseInt(customPerPage) > 0 ? customPerPage : effectivePerPage} / pg</span>
              <CaretDown />
            </CtrlBtn>
            {showDropdown && (
              <DropMenu>
                {PAGE_OPTIONS.map((n) => (
                  <DropItem
                    key={n}
                    $active={effectivePerPage === n && !showCustom}
                    onClick={() => { setPerPage(n); setShowCustom(false); setPage(0); setShowDropdown(false); }}
                  >{n}</DropItem>
                ))}
                <DropItem
                  $active={showCustom}
                  onClick={() => { setShowCustom(true); setShowDropdown(false); }}
                  style={{ borderTop: "1px solid var(--t-border)" }}
                >Custom…</DropItem>
              </DropMenu>
            )}
          </DropWrap>
          {showCustom && (
            <CustomInput
              type="number"
              value={customPerPage}
              onChange={(e) => { setCustomPerPage(e.target.value); setPage(0); }}
              placeholder="n"
              autoFocus
            />
          )}
          <CtrlBtn onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} title="Previous page">
            <ArrowGlyph dir="left" />
          </CtrlBtn>
          <PageInfo>{page + 1} / {totalPages}</PageInfo>
          <CtrlBtn onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} title="Next page">
            <ArrowGlyph dir="right" />
          </CtrlBtn>
          <NeonX accent="cyan" onClick={() => setFullscreen((p) => !p)} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
            {fullscreen ? "⊡" : "⊞"}
          </NeonX>
          <NeonX accent="cyan" onClick={onClose} title="Close (Esc)" />
        </Header>
        <ListBody>
          {loading ? <Empty>Loading…</Empty>
          : pageItems.length === 0 ? <Empty>No activity yet.</Empty>
          : pageItems.map((item, i) => (
            <Row key={i} $glow={item.type === "milestone" ? glowName(item.glow) : undefined}>
              <TimeLabel>{item.timeLabel}</TimeLabel>
              <TypeBadge $color={item.type === "milestone" ? colors[glowName(item.glow)] : TYPE_COLOR[item.type] ?? "var(--t-text)"}>
                {item.type === "milestone" ? "★ win" : item.type}
              </TypeBadge>
              <EventText $wrap={item.type === "milestone"}>{item.event}</EventText>
            </Row>
          ))}
        </ListBody>
      </Panel>
    </>
  );
}
