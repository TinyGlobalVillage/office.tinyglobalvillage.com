"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { colors, rgb } from "../../theme";
import TopNav from "../../components/TopNav";
import { usePreview } from "../../components/PreviewDrawer";
import dynamic from "next/dynamic";
import TPG from "@tgv/module-component-library/components/ui/TPG";
import ReleasePanel from "../../components/deploy/ReleasePanel";
import BenchPanel from "../../components/deploy/BenchPanel";
import { PageMain, HeaderRow, PageSubtitle, HeaderActions, EditorLink, RefreshBtn, DdmWrap, DdmTrigger, DdmLabel, DdmTriangle, DdmMenu, DdmHeader, DdmSearchInput, DdmSortBtn, DdmList, DdmEmpty, DdmItem, TileGrid, SkeletonTile, EmptyMessage, TileButton, TileTopRow, TileName, TileStatusDot, TileMetaRow, TilePort, TileStatus, TileRestarts, TileCommitInfo, TileCommitTime, TileNoCommits, TileBottom, TilePreviewLabel, TileActions, TileActionLink, TileActionButton } from "./page.styles";

const DeployTargetsControlModal = dynamic(
  () => import("../../components/hardening/deploy-targets/DeployTargetsControlModal"),
  { ssr: false }
);

type Project = {
  name: string;
  port: string | null;
  url: string;
  pm2Status: string | null;
  pm2Restarts: number;
  lastCommit: { timeAgo: string; author: string; subject: string } | null;
};

type DeployState = {
  jobId: string;
  client: string;
  startedBy: string;
  state: "resolving" | "building" | "done" | "failed";
  phase: string;
  detail?: string;
  finishedAt?: string;
};

const STATUS_COLOR: Record<string, string> = {
  online: "#00dc64",
  stopped: "#6b7280",
  errored: colors.red,
};

// TPG (Table Pagination Group) page-size options — multiples of the 3-col
// tile grid so rows stay square; default preserves the prior 9-per-page.
const DEFAULT_PAGE_SIZE = 9;
const PAGE_SIZE_OPTIONS = [9, 18, 27, 50];

/* ── Component ─────────────────────────────────────────────────── */

export default function DeployPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const { openPreview } = usePreview();

  // Deploy button state — which clients are deployable + each one's latest deploy status.
  const [deployable, setDeployable] = useState<string[]>([]);
  const [deploys, setDeploys] = useState<Record<string, DeployState | null>>({});
  const [targetsOpen, setTargetsOpen] = useState(false);

  const loadDeploys = useCallback(async () => {
    try {
      const r = await fetch("/api/deploy", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        setDeployable(d.deployable ?? []);
        setDeploys(d.deploys ?? {});
      }
    } catch { /* */ }
  }, []);
  useEffect(() => { loadDeploys(); }, [loadDeploys]);

  const anyDeploying = useMemo(
    () => Object.values(deploys).some((d) => d && (d.state === "resolving" || d.state === "building")),
    [deploys]
  );
  useEffect(() => {
    if (!anyDeploying) return;
    const t = setInterval(loadDeploys, 4000);
    return () => clearInterval(t);
  }, [anyDeploying, loadDeploys]);

  const triggerDeploy = useCallback(async (name: string) => {
    setDeploys((prev) => ({
      ...prev,
      [name]: { jobId: "", client: name, startedBy: "", state: "resolving", phase: "queued" },
    }));
    try {
      await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client: name }),
      });
    } finally {
      loadDeploys();
    }
  }, [loadDeploys]);

  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState("");
  const [asc, setAsc] = useState(true);
  const sbdmRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) setProjects(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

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

  useEffect(() => { setPage(0); }, [filter]);

  const filteredProjects = useMemo(
    () => projects.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase())),
    [projects, filter]
  );

  const panelList = useMemo(() => {
    const list = projects
      .filter((p) => p.name.toLowerCase().includes(inner.toLowerCase()))
      .slice()
      .sort((a, b) => asc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
    return list;
  }, [projects, inner, asc]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageProjects = filteredProjects.slice(safePage * pageSize, (safePage + 1) * pageSize);

  return (
    <>
      <TopNav />
      <PageMain>
        {/* Header */}
        <HeaderRow>
          <div>
            <PageSubtitle>
              {projects.length} projects — click any tile to preview the live deployment
            </PageSubtitle>
          </div>
          <HeaderActions>
            <EditorLink href="/dashboard/editor">✎ Editor</EditorLink>
            <RefreshBtn onClick={() => setTargetsOpen(true)}>⚙ Build Targets</RefreshBtn>
            <RefreshBtn onClick={load}>↺ Refresh</RefreshBtn>
          </HeaderActions>
        </HeaderRow>

        <ReleasePanel />
        <BenchPanel />

        {/* DDM */}
        <DdmWrap ref={sbdmRef}>
          <DdmTrigger
            $open={open}
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <DdmLabel>{filter ? filter : "All Projects"}</DdmLabel>
            <DdmTriangle $open={open} />
          </DdmTrigger>

          {open && (
            <DdmMenu role="menu">
              <DdmHeader>
                <DdmSearchInput
                  value={inner}
                  onChange={(e) => setInner(e.target.value)}
                  placeholder="Search projects…"
                  autoFocus
                />
                <DdmSortBtn onClick={() => setAsc((v) => !v)}>
                  {asc ? "Z-A" : "A-Z"}
                </DdmSortBtn>
              </DdmHeader>
              <DdmList>
                {filter && (
                  <DdmItem
                    $dotColor="#6b7280"
                    onClick={() => { setFilter(""); setInner(""); setOpen(false); }}
                  >
                    <em style={{ fontStyle: "normal", opacity: 0.75 }}>Clear filter · All Projects</em>
                  </DdmItem>
                )}
                {panelList.length === 0 ? (
                  <DdmEmpty>No matches</DdmEmpty>
                ) : panelList.map((p) => {
                  const dot = p.pm2Status ? (STATUS_COLOR[p.pm2Status] ?? "#6b7280") : "#6b7280";
                  return (
                    <DdmItem
                      key={p.name}
                      $dotColor={dot}
                      $active={filter === p.name}
                      role="menuitem"
                      onClick={() => { setFilter(p.name); setInner(""); setOpen(false); }}
                    >
                      {p.name}
                    </DdmItem>
                  );
                })}
              </DdmList>
            </DdmMenu>
          )}
        </DdmWrap>

        {/* Grid */}
        {loading ? (
          <TileGrid>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonTile key={i} />)}
          </TileGrid>
        ) : pageProjects.length === 0 ? (
          <EmptyMessage>No projects match &ldquo;{filter}&rdquo;</EmptyMessage>
        ) : (
          <TileGrid>
            {pageProjects.map((proj) => (
              <ProjectTile
                key={proj.name}
                project={proj}
                onClick={() => openPreview(proj.name)}
                deployable={deployable.includes(proj.name)}
                deploy={deploys[proj.name] ?? null}
                onDeploy={() => triggerDeploy(proj.name)}
              />
            ))}
          </TileGrid>
        )}

        {/* TPG — Table Pagination Group (info · page-size DDM · reset · prev/next) */}
        {!loading && filteredProjects.length > 0 && (
          <TPG
            total={filteredProjects.length}
            page={safePage + 1}
            pageSize={pageSize}
            defaultPageSize={DEFAULT_PAGE_SIZE}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            itemNoun="project"
            onPageChange={(p) => setPage(p - 1)}
            onPageSizeChange={(n) => { setPageSize(n); setPage(0); }}
          />
        )}
      </PageMain>
      {targetsOpen && <DeployTargetsControlModal onClose={() => setTargetsOpen(false)} />}
    </>
  );
}

function ProjectTile({ project: p, onClick, deployable, deploy, onDeploy }: {
  project: Project;
  onClick: () => void;
  deployable: boolean;
  deploy: DeployState | null;
  onDeploy: () => void;
}) {
  const statusColor = p.pm2Status ? (STATUS_COLOR[p.pm2Status] ?? "#6b7280") : "#6b7280";
  const isOnline = p.pm2Status === "online";

  const dst = deploy?.state;
  const deployActive = dst === "resolving" || dst === "building";
  const deployLabel = deployActive ? "⟳ …" : dst === "done" ? "✓ Deployed" : dst === "failed" ? "✗ Retry" : "⟳ Deploy";
  const deployTone = dst === "failed"
    ? { bg: "rgba(255,90,90,0.12)", border: "rgba(255,90,90,0.35)", color: colors.red }
    : dst === "done"
    ? { bg: "rgba(0,220,100,0.12)", border: "rgba(0,220,100,0.35)", color: "#00dc64" }
    : { bg: "rgba(255,78,203,0.12)", border: "rgba(255,78,203,0.35)", color: colors.pink };

  return (
    <TileButton $isOnline={isOnline} onClick={onClick}>
      <TileTopRow>
        <TileName $isOnline={isOnline}>{p.name}</TileName>
        <TileStatusDot $color={statusColor} $isOnline={isOnline} />
      </TileTopRow>

      <TileMetaRow>
        {p.port && <TilePort>:{p.port}</TilePort>}
        {p.pm2Status && <TileStatus $color={statusColor}>{p.pm2Status}</TileStatus>}
        {p.pm2Restarts > 0 && <TileRestarts>↺ {p.pm2Restarts}</TileRestarts>}
      </TileMetaRow>

      {p.lastCommit ? (
        <TileCommitInfo>
          <TileCommitTime>{p.lastCommit.timeAgo}</TileCommitTime>
          {" · "}
          <span>{p.lastCommit.subject}</span>
        </TileCommitInfo>
      ) : (
        <TileNoCommits>No commits</TileNoCommits>
      )}

      <TileBottom>
        <TilePreviewLabel>🌐 Open Preview →</TilePreviewLabel>
        <TileActions>
          <TileActionLink
            href={`/dashboard/editor?project=${encodeURIComponent(p.name)}`}
            onClick={(e) => e.stopPropagation()}
            title={`Open ${p.name} in editor`}
            $bg={`rgba(${rgb.gold}, 0.1)`}
            $border={`rgba(${rgb.gold}, 0.3)`}
            $color={colors.gold}
          >
            ✎ Editor
          </TileActionLink>
          <TileActionLink
            href={`/dashboard/storage?project=${encodeURIComponent(p.name)}`}
            onClick={(e) => e.stopPropagation()}
            title={`Upload files to ${p.name} CDN bucket`}
            $bg={`rgba(${rgb.cyan}, 0.1)`}
            $border={`rgba(${rgb.cyan}, 0.3)`}
            $color={colors.cyan}
          >
            📁 Upload
          </TileActionLink>
          {deployable && (
            <TileActionButton
              type="button"
              disabled={deployActive}
              onClick={(e) => { e.stopPropagation(); onDeploy(); }}
              title={deploy?.phase ? `${deploy.state}: ${deploy.phase}` : `Build ${p.name} on Mac → ship to RCS`}
              $bg={deployTone.bg}
              $border={deployTone.border}
              $color={deployTone.color}
            >
              {deployLabel}
            </TileActionButton>
          )}
        </TileActions>
      </TileBottom>
    </TileButton>
  );
}
