"use client";

import { useState, useEffect, useCallback } from "react";
import { css } from "styled-components";
import { colors } from "../../theme";
import TopNav from "../../components/TopNav";
import { useTerminal } from "../../components/TerminalProvider";
import { usePreview } from "../../components/PreviewDrawer";
import { PageMain, HeaderRow, PageSubtitle, LastRefreshSpan, ButtonGroup, RefreshBtn, SaveListBtn, SummaryGrid, SummaryCard, SummaryLabel, SummaryCount, ProcessList, SkeletonRow, ProcessRowWrapper, StatusDot, ProcNameWrap, ProcNameRow, ProcName, ProcId, ProcPort, ProcMetaRow, ProcStatus, ProcUptime, ProcRestarts, StatsWrap, ActionsWrap, ActionButton } from "./page.styles";

type Proc = {
  id: number;
  name: string;
  status: "online" | "stopped" | "errored" | string;
  restarts: number;
  uptime: number | null;
  memoryMb: number | null;
  cpu: number | null;
  port: string | null;
};

const STATUS_COLOR: Record<string, string> = {
  online: "#00dc64",
  stopped: "#6b7280",
  errored: colors.red,
};

function formatUptime(ms: number | null) {
  if (!ms) return "—";
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  return `${Math.floor(s / 86400)}d`;
}

/* ── Components ─────────────────────────────────────────────────── */

export default function ProcessesPage() {
  const [processes, setProcesses] = useState<Proc[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const { runCommand, isRunning } = useTerminal();
  const { openPreview } = usePreview();

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/pm2");
      if (res.ok) {
        const data = await res.json();
        setProcesses(data);
        setLastRefresh(new Date());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 10_000);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <>
      <TopNav />
      <PageMain>
        {/* Header */}
        <HeaderRow>
          <div>
            <PageSubtitle>
              PM2 — auto-refreshes every 10s
              {lastRefresh && (
                <LastRefreshSpan>
                  last: {lastRefresh.toLocaleTimeString()}
                </LastRefreshSpan>
              )}
            </PageSubtitle>
          </div>

          <ButtonGroup>
            <RefreshBtn onClick={refresh} title="Manually refresh PM2 process list">
              ↺ Refresh
            </RefreshBtn>
            <SaveListBtn
              onClick={() => runCommand("pm2-save", [])}
              disabled={isRunning}
              title="Save PM2 process list so it survives reboots"
            >
              💾 Save List
            </SaveListBtn>
          </ButtonGroup>
        </HeaderRow>

        {/* Summary bar */}
        {!loading && (
          <SummaryGrid>
            {([
              { label: "Online", count: processes.filter((p) => p.status === "online").length, color: "#00dc64" },
              { label: "Stopped", count: processes.filter((p) => p.status === "stopped").length, color: "#6b7280" },
              { label: "Errored", count: processes.filter((p) => p.status === "errored").length, color: colors.red },
            ] as const).map(({ label, count, color }) => (
              <SummaryCard key={label} $color={color}>
                <SummaryLabel>{label}</SummaryLabel>
                <SummaryCount $color={color}>{count}</SummaryCount>
              </SummaryCard>
            ))}
          </SummaryGrid>
        )}

        {/* Process list */}
        <ProcessList>
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)
            : processes.map((proc) => (
                <ProcessRow
                  key={proc.id}
                  proc={proc}
                  onAction={(action) => {
                    if (action === "preview" && proc.port) {
                      openPreview(proc.name);
                    } else if (action === "restart") {
                      runCommand("pm2-restart", ["--update-env", proc.name]);
                    } else if (action === "stop") {
                      runCommand("pm2-stop", [proc.name]);
                    } else if (action === "logs") {
                      runCommand("pm2-logs", [proc.name]);
                    }
                  }}
                />
              ))}
        </ProcessList>
      </PageMain>
    </>
  );
}

function ProcessRow({
  proc,
  onAction,
}: {
  proc: Proc;
  onAction: (action: string) => void;
}) {
  const { isRunning } = useTerminal();
  const statusColor = STATUS_COLOR[proc.status] ?? "#6b7280";
  const isWebProject = proc.port !== null;

  return (
    <ProcessRowWrapper $statusColor={statusColor}>
      <StatusDot $color={statusColor} $glow={proc.status === "online"} />

      <ProcNameWrap>
        <ProcNameRow>
          <ProcName>{proc.name}</ProcName>
          <ProcId>#{proc.id}</ProcId>
          {proc.port && <ProcPort>:{proc.port}</ProcPort>}
        </ProcNameRow>
        <ProcMetaRow>
          <ProcStatus $color={statusColor}>{proc.status}</ProcStatus>
          <ProcUptime>up {formatUptime(proc.uptime)}</ProcUptime>
          {proc.restarts > 0 && <ProcRestarts>↺ {proc.restarts}</ProcRestarts>}
        </ProcMetaRow>
      </ProcNameWrap>

      <StatsWrap>
        {proc.memoryMb !== null && <span>{proc.memoryMb} MB</span>}
        {proc.cpu !== null && <span>{proc.cpu}% CPU</span>}
      </StatsWrap>

      <ActionsWrap>
        {isWebProject && (
          <ActionButton
            $color={colors.pink}
            onClick={() => onAction("preview")}
            disabled={false}
            title={`Open ${proc.name} in preview pane`}
          >
            Preview
          </ActionButton>
        )}
        <ActionButton
          $color={colors.cyan}
          onClick={() => onAction("logs")}
          disabled={isRunning}
          title={`View last 80 lines of ${proc.name} logs`}
        >
          Logs
        </ActionButton>
        {proc.status === "online" ? (
          <ActionButton
            $color={colors.gold}
            onClick={() => onAction("restart")}
            disabled={isRunning}
            title={`Restart ${proc.name} (with --update-env)`}
          >
            Restart
          </ActionButton>
        ) : (
          <ActionButton
            $color="#00dc64"
            onClick={() => onAction("restart")}
            disabled={isRunning}
            title={`Start ${proc.name}`}
          >
            Start
          </ActionButton>
        )}
        {proc.status === "online" && (
          <ActionButton
            $color={colors.red}
            onClick={() => onAction("stop")}
            disabled={isRunning}
            title={`Stop ${proc.name}`}
          >
            Stop
          </ActionButton>
        )}
      </ActionsWrap>
    </ProcessRowWrapper>
  );
}
