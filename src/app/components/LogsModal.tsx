"use client";

import { useState, useCallback, useEffect } from "react";
import { colors } from "@/app/theme";
import { useModalLifecycle } from "@/app/lib/drawerKnobs";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  PanelBackdrop,
  Panel,
  PanelHeader,
  PanelIconBtn,
  PanelActionBtn,
  PanelEmptyState,
  PanelTitle,
  Spacer,
} from "@/app/styled";
import NeonX from "./NeonX";
import { TabPill, SidebarWrap, DateBtn, DateLabel, DateMeta, SidebarPager, PagerBtn, PagerLabel, ViewerWrap, ViewerControls, InfoText, LoadingText, NavBtn, LogPane, LogLine, CompressedWrap, CompressedIcon, CompressedLabel, DateTitle, ArchiveBadge, CountLabel, BodySplit, EmptyCenter } from "./LogsModal.styles";

type LiveDate = { date: string; bytes: number; archived: false };
type ArchiveDate = { date: string; bytes: number; archived: true; decompressed: boolean };
type AnyDate = LiveDate | ArchiveDate;

function fmtBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

export type TabMode = "logs" | "archive";

/* ── LogViewer ─────────────────────────────────────────────────── */

function LogViewer({
  date,
  isArchive,
  decompressed,
  onDecompressRequest,
  onCloseArchive,
}: {
  date: string;
  isArchive: boolean;
  decompressed: boolean;
  onDecompressRequest: (date: string) => Promise<void>;
  onCloseArchive: (date: string) => Promise<void>;
}) {
  const [lines, setLines] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [decompressing, setDecompressing] = useState(false);
  const [isDecompressed, setIsDecompressed] = useState(decompressed);

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const qs =
          isArchive && isDecompressed
            ? `date=${date}&page=${p}&tmp=1`
            : `date=${date}&page=${p}`;
        const res = await fetch(`/api/logs?${qs}`);
        if (res.ok) {
          const d = await res.json();
          setLines(d.lines ?? []);
          setTotal(d.total ?? 0);
          setTotalPages(d.totalPages ?? 1);
          setPage(d.page ?? 1);
        }
      } finally {
        setLoading(false);
      }
    },
    [date, isArchive, isDecompressed]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const handleDecompress = async () => {
    setDecompressing(true);
    await onDecompressRequest(date);
    setIsDecompressed(true);
    setDecompressing(false);
  };

  const handleClose = async () => {
    await onCloseArchive(date);
    setIsDecompressed(false);
    setLines([]);
  };

  if (isArchive && !isDecompressed) {
    return (
      <CompressedWrap>
        <CompressedIcon>🗜</CompressedIcon>
        <CompressedLabel>This log is compressed</CompressedLabel>
        <PanelActionBtn $color="cyan" onClick={handleDecompress} disabled={decompressing}>
          {decompressing ? "Decompressing…" : "🗃 Decompress to View"}
        </PanelActionBtn>
      </CompressedWrap>
    );
  }

  return (
    <>
      <ViewerControls>
        <InfoText>
          {total.toLocaleString()} lines · page {page}/{totalPages}
        </InfoText>
        {loading && <LoadingText>Loading…</LoadingText>}
        {isArchive && isDecompressed && (
          <PanelActionBtn $color="red" onClick={handleClose} style={{ marginLeft: "auto" }}>
            ✕ Close Preview
          </PanelActionBtn>
        )}
        {totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginLeft: "auto" }}>
            <NavBtn disabled={page >= totalPages} onClick={() => load(page + 1)}>
              ← Older
            </NavBtn>
            <NavBtn disabled={page <= 1} onClick={() => load(page - 1)}>
              Newer →
            </NavBtn>
          </div>
        )}
      </ViewerControls>
      <LogPane>
        {lines.length === 0 && !loading && (
          <span style={{ color: "var(--t-textGhost)" }}>No log entries for this date.</span>
        )}
        {lines.map((line, i) => {
          const isErr = line.includes("error") || line.includes("Error") || line.includes("✗");
          return (
            <LogLine key={i} $err={isErr}>
              {line}
            </LogLine>
          );
        })}
      </LogPane>
    </>
  );
}

/* ── Main ──────────────────────────────────────────────────────── */

export default function LogsModal({
  onClose,
  initialTab = "logs",
}: {
  onClose: () => void;
  initialTab?: TabMode;
}) {
  useModalLifecycle();
  useEscapeToClose({ open: true, onClose });
  const [tab, setTab] = useState<TabMode>(initialTab);

  const [liveDates, setLiveDates] = useState<LiveDate[]>([]);
  const [archiveDates, setArchiveDates] = useState<ArchiveDate[]>([]);
  const [selectedDate, setSelectedDate] = useState<AnyDate | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [archiveResult, setArchiveResult] = useState<string | null>(null);
  const [livePage, setLivePage] = useState(0);
  const DATES_PER_PAGE = 30;

  const loadMeta = useCallback(async () => {
    try {
      const res = await fetch("/api/logs");
      if (res.ok) {
        const d = await res.json();
        setLiveDates(d.dates ?? []);
        setArchiveDates(d.archives ?? []);
      }
    } catch {
      /* skip */
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    const all = [...liveDates, ...archiveDates].sort((a, b) => b.date.localeCompare(a.date));
    if (all.length && !selectedDate) setSelectedDate(all[0]);
  }, [liveDates, archiveDates, selectedDate]);

  const handleArchive = async () => {
    setArchiving(true);
    setArchiveResult(null);
    try {
      const res = await fetch("/api/logs/archive", { method: "POST" });
      const d = await res.json();
      const n = d.archived?.length ?? 0;
      setArchiveResult(
        n === 0
          ? "No logs ready to archive (< 30 days old)."
          : `Archived ${n} log${n !== 1 ? "s" : ""}.`
      );
      await loadMeta();
    } finally {
      setArchiving(false);
    }
  };

  const handleDecompress = async (date: string) => {
    await fetch(`/api/logs/archive?decompress=${date}`, { method: "POST" });
    await loadMeta();
    setArchiveDates((prev) =>
      prev.map((d) => (d.date === date ? { ...d, decompressed: true } : d))
    );
  };

  const handleCloseArchive = async (date: string) => {
    await fetch(`/api/logs/archive?date=${date}`, { method: "DELETE" });
    setArchiveDates((prev) =>
      prev.map((d) => (d.date === date ? { ...d, decompressed: false } : d))
    );
  };

  const pagedLive = liveDates.slice(livePage * DATES_PER_PAGE, (livePage + 1) * DATES_PER_PAGE);
  const livePageTotal = Math.ceil(liveDates.length / DATES_PER_PAGE);
  const sidebarDates: AnyDate[] = tab === "logs" ? pagedLive : archiveDates;

  return (
    <>
      <PanelBackdrop onClick={onClose} />
      <Panel $accent="pink">
        <PanelHeader $accent="pink">
          <PanelTitle $color={colors.pink}>Activity Logs</PanelTitle>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
            {(["logs", "archive"] as TabMode[]).map((t) => (
              <TabPill key={t} $active={tab === t} onClick={() => setTab(t)}>
                {t === "logs" ? "📋 Logs" : "🗜 Archive"}
              </TabPill>
            ))}
          </div>
          {tab === "archive" && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginLeft: "0.5rem" }}>
              <PanelActionBtn $color="gold" onClick={handleArchive} disabled={archiving}>
                {archiving ? "Archiving…" : "⚡ Archive Old Logs"}
              </PanelActionBtn>
              {archiveResult && <CountLabel>{archiveResult}</CountLabel>}
            </div>
          )}
          <Spacer />
          <CountLabel>
            {tab === "logs"
              ? `${liveDates.length} day${liveDates.length !== 1 ? "s" : ""} · LA time`
              : `${archiveDates.length} archive${archiveDates.length !== 1 ? "s" : ""}`}
          </CountLabel>
          <NeonX accent="pink" onClick={onClose} title="Close" />
        </PanelHeader>

        <BodySplit>
          <SidebarWrap>
            {sidebarDates.length === 0 ? (
              <PanelEmptyState style={{ fontSize: "0.625rem", padding: "0.75rem 1rem" }}>
                {tab === "logs"
                  ? "No logs yet."
                  : "No archives. Run 'Archive Old Logs' after 30 days."}
              </PanelEmptyState>
            ) : (
              sidebarDates.map((d) => {
                const isSelected = selectedDate?.date === d.date;
                return (
                  <DateBtn key={d.date} $active={isSelected} onClick={() => setSelectedDate(d)}>
                    <DateLabel $active={isSelected}>{d.date}</DateLabel>
                    <DateMeta>
                      {d.archived
                        ? `🗜 ${fmtBytes(d.bytes)}${d.decompressed ? " · open" : ""}`
                        : fmtBytes(d.bytes)}
                    </DateMeta>
                  </DateBtn>
                );
              })
            )}
            {tab === "logs" && livePageTotal > 1 && (
              <SidebarPager>
                <PagerBtn disabled={livePage <= 0} onClick={() => setLivePage((p) => p - 1)}>
                  ↑ Newer
                </PagerBtn>
                <PagerLabel>
                  {livePage + 1}/{livePageTotal}
                </PagerLabel>
                <PagerBtn
                  disabled={livePage >= livePageTotal - 1}
                  onClick={() => setLivePage((p) => p + 1)}
                >
                  Older ↓
                </PagerBtn>
              </SidebarPager>
            )}
          </SidebarWrap>

          {selectedDate ? (
            <ViewerWrap>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
                <DateTitle>{selectedDate.date}</DateTitle>
                {selectedDate.archived && <ArchiveBadge>Archived</ArchiveBadge>}
              </div>
              <LogViewer
                key={selectedDate.date}
                date={selectedDate.date}
                isArchive={selectedDate.archived}
                decompressed={selectedDate.archived ? selectedDate.decompressed : false}
                onDecompressRequest={handleDecompress}
                onCloseArchive={handleCloseArchive}
              />
            </ViewerWrap>
          ) : (
            <EmptyCenter>
              <span style={{ fontSize: "2.5rem" }}>📋</span>
              <p style={{ fontSize: "0.875rem" }}>Select a date to view logs</p>
            </EmptyCenter>
          )}
        </BodySplit>
      </Panel>
    </>
  );
}
