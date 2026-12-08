"use client";

import { useState, useEffect, useCallback, useRef, DragEvent, Suspense, KeyboardEvent, ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { colors, rgb } from "../../theme";
import TopNav from "../../components/TopNav";
import { CloudIcon, AvatarIcon, EditIcon, CopyIcon, DownloadIcon, CheckIcon } from "../../components/icons";
import { askPrompt, showNotice } from "../../components/dialogService";
import StorageMeteringPanel from "./StorageMeteringPanel";
import DashboardStorageConfigModal from "../../components/villagers/DashboardStorageConfigModal";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import InfoBubble from "@tgv/module-component-library/components/ui/InfoBubble";
import { PageMain, HeaderRow, TitleWrap, PageTitle, ConfigBtn, UploadWrap, ControlRow, ControlCell, DestLabel, StoreBadge, DropZone, DropIcon, Spinner, DropLabel, DropHint, UploadingName, UploadedBar, UploadedLabel, UploadedUrl, CopyBtn, CardWrap, CardPreview, CardImg, CardVideo, CardIconBig, CardInfo, CardName, CardMeta, CardActions, CardActionBtn, CardCopyBtn, CardDeleteBtn, DDMContainer, DDMTrigger, DDMTriggerLeft, DDMBucketLabel, DDMValue, DDMFileCount, DDMArrow, DDMPanel, DDMSearchRow, DDMSearchIcon, DDMSearchInput, DDMClearBtn, DDMList, DDMEmpty, DDMItem, DDMItemName, DDMItemRight, DDMItemCount, DDMItemCheck, FilterRow, FilterInput, FilterCount, FileGrid, SkeletonCard, EmptyState, EmptyIcon, EmptyLabel, EmptyHint, EmptyBucket, PaginationRow, PaginationBtn, PaginationLabel } from "./StorageSurface.styles";

const CDN_BASE = "https://office.tinyglobalvillage.com/media";

type CdnFile = {
  name: string;
  url: string;
  size: number;
  type: string;
  project: string;
  modifiedAt: number;
  /** Which store this file is actually in. Chosen per upload; the listing reads both. */
  store: CdnStore;
};

type CdnStore = "disk" | "cloud";

type ProjectMeta = { name: string; count: number; bytes: number };

/* ── Helpers ───────────────────────────────────────────────────── */

function fmtBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

function fmtDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short", day: "numeric", year: "numeric",
  });
}

function isImage(type: string) { return type.startsWith("image/"); }
function isVideo(type: string) { return type.startsWith("video/"); }

function fileIcon(type: string): ReactNode {
  if (isImage(type)) return "🖼";
  if (isVideo(type)) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  if (type === "application/pdf") return "📄";
  if (type.startsWith("font/")) return "🔤";
  return <AvatarIcon size={44} style={{ color: colors.pink }} />;
}

/* ── Upload zone component ─────────────────────────────────────── */

function UploadZone({
  project,
  onUploaded,
  store,
}: {
  project: string;
  onUploaded: (f: CdnFile) => void;
  /** Where this upload lands. The control lives in the row above — see ControlRow. */
  store: CdnStore;
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState<string[]>([]);
  const [lastUrl, setLastUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      setUploading(list.map((f) => f.name));

      for (const file of list) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("project", project);
        fd.append("store", store);
        try {
          const res = await fetch("/api/cdn/upload", { method: "POST", body: fd });
          if (res.ok) {
            const data: CdnFile = await res.json();
            onUploaded(data);
            setLastUrl(data.url);
          }
        } catch { /* skip */ }
      }
      setUploading([]);
    },
    [project, store, onUploaded]
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files);
  };

  const copy = () => {
    if (!lastUrl) return;
    navigator.clipboard.writeText(lastUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <UploadWrap>
      <DropZone
        $dragging={dragging}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <DropIcon>
          {uploading.length ? (
            <Spinner />
          ) : (
            <CloudIcon size={36} style={{ color: colors.pink }} />
          )}
        </DropIcon>
        {uploading.length ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem" }}>
            <DropLabel>Uploading…</DropLabel>
            {uploading.map((n) => <UploadingName key={n}>{n}</UploadingName>)}
          </div>
        ) : (
          <>
            <DropLabel>Drop files here or click to browse</DropLabel>
            <DropHint>
              Images, videos, PDFs, fonts — up to 100 MB each ·{" "}
              {store === "cloud" ? "saving to the cloud bucket" : "saving to the RCS disk"}
            </DropHint>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          style={{ display: "none" }}
          onChange={(e) => { if (e.target.files) uploadFiles(e.target.files); e.target.value = ""; }}
        />
      </DropZone>

      {lastUrl && (
        <UploadedBar>
          <UploadedLabel>✓ Uploaded</UploadedLabel>
          <UploadedUrl>{lastUrl}</UploadedUrl>
          <CopyBtn $copied={copied} onClick={copy} title="Copy link" aria-label="Copy link">
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
          </CopyBtn>
        </UploadedBar>
      )}
    </UploadWrap>
  );
}

/* ── File card component ───────────────────────────────────────── */

function FileCard({ file, onDelete, onRename }: { file: CdnFile; onDelete: () => void; onRename: () => void }) {
  const [copied, setCopied] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(file.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      // Blob round-trip so the tap always saves (a bare download attr is
      // ignored cross-origin, e.g. on localhost against the prod CDN).
      const res = await fetch(file.url);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(href);
    } catch {
      await showNotice({ message: "Download failed", intent: "danger" });
    } finally {
      setDownloading(false);
    }
  };

  const rename = async () => {
    const dot = file.name.lastIndexOf(".");
    const currentBase = dot > 0 ? file.name.slice(0, dot) : file.name;
    const input = await askPrompt({
      title: "Rename file",
      message: "Rename file (the extension is kept):",
      initialValue: currentBase,
      confirmLabel: "Rename",
    });
    if (input === null) return;
    const trimmed = input.trim();
    if (!trimmed || trimmed === currentBase) return;
    const res = await fetch("/api/cdn/files", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ project: file.project, name: file.name, newName: trimmed, store: file.store }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      await showNotice({ message: d.error || "Rename failed", intent: "danger" });
      return;
    }
    onRename();
  };

  const del = async () => {
    setDeleting(true);
    await fetch(
      `/api/cdn/files?project=${file.project}&name=${encodeURIComponent(file.name)}&store=${file.store}`,
      { method: "DELETE" },
    );
    onDelete();
  };

  return (
    <CardWrap>
      <CardPreview>
        {isImage(file.type) ? (
          <CardImg src={file.url} alt={file.name} loading="lazy" />
        ) : isVideo(file.type) ? (
          <CardVideo src={file.url} muted />
        ) : (
          <CardIconBig>{fileIcon(file.type)}</CardIconBig>
        )}
      </CardPreview>

      <CardInfo>
        <CardName title={file.name}>{file.name}</CardName>
        <StoreBadge $cloud={file.store === "cloud"} title={file.store === "cloud" ? "In Cloudflare R2" : "On the RCS disk"}>
          {file.store === "cloud" ? "Cloud" : "Disk"}
        </StoreBadge>
        <CardMeta>{fmtBytes(file.size)} · {fmtDate(file.modifiedAt)}</CardMeta>
      </CardInfo>

      <CardActions>
        <CardCopyBtn $copied={copied} onClick={copy} title="Copy CDN link" aria-label="Copy CDN link">
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
        </CardCopyBtn>
        <CardActionBtn onClick={download} disabled={downloading} title="Download" aria-label="Download">
          {downloading ? "…" : <DownloadIcon size={12} />}
        </CardActionBtn>
        <CardActionBtn onClick={rename} title="Rename file" aria-label="Rename file">
          <EditIcon size={12} />
        </CardActionBtn>
        <CardActionBtn as="a" href={file.url} target="_blank" rel="noopener noreferrer" title="Open in new tab">
          ↗
        </CardActionBtn>
        {confirmDel ? (
          <CardDeleteBtn $confirm onClick={del} disabled={deleting} title="Confirm delete">
            {deleting ? "…" : "Sure?"}
          </CardDeleteBtn>
        ) : (
          <CardDeleteBtn onClick={() => setConfirmDel(true)} title="Delete file">
            ✕
          </CardDeleteBtn>
        )}
      </CardActions>
    </CardWrap>
  );
}

/* ── Project dropdown component ────────────────────────────────── */

function ProjectDropdown({
  projects,
  cdnCounts,
  value,
  onChange,
}: {
  projects: string[];
  cdnCounts: ProjectMeta[];
  value: string;
  onChange: (p: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  const filtered = projects.filter((p) =>
    p.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
      setTimeout(() => activeRef.current?.scrollIntoView({ block: "nearest" }), 60);
    }
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") { setOpen(false); setSearch(""); }
    if (e.key === "Enter" && filtered.length === 1) {
      onChange(filtered[0]);
      setOpen(false);
      setSearch("");
    }
  };

  const select = (p: string) => {
    onChange(p);
    setOpen(false);
    setSearch("");
  };

  const meta = (p: string) => cdnCounts.find((m) => m.name === p);
  const count = (p: string) => meta(p)?.count;

  return (
    <DDMContainer ref={containerRef}>
      <DDMTrigger $open={open} onClick={() => setOpen((x) => !x)}>
        <DDMTriggerLeft>
          <DDMBucketLabel>Bucket</DDMBucketLabel>
          <DDMValue>{value}</DDMValue>
          <DDMFileCount>
            {count(value) ?? 0} files · {fmtBytes(meta(value)?.bytes ?? 0)}
          </DDMFileCount>
        </DDMTriggerLeft>
        <DDMArrow $open={open}>▼</DDMArrow>
      </DDMTrigger>

      {open && (
        <DDMPanel>
          <DDMSearchRow>
            <DDMSearchIcon>⌕</DDMSearchIcon>
            <DDMSearchInput
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search projects…"
            />
            {search && (
              <DDMClearBtn onClick={() => setSearch("")}>×</DDMClearBtn>
            )}
          </DDMSearchRow>

          <DDMList>
            {filtered.length === 0 ? (
              <DDMEmpty>No projects match</DDMEmpty>
            ) : (
              filtered.map((p) => {
                const isActive = p === value;
                const n = count(p);
                return (
                  <DDMItem
                    key={p}
                    ref={isActive ? activeRef : undefined}
                    $active={isActive}
                    onClick={() => select(p)}
                  >
                    <DDMItemName>{p}</DDMItemName>
                    <DDMItemCount>{meta(p)?.count ?? 0} files</DDMItemCount>
                    <DDMItemCount>{fmtBytes(meta(p)?.bytes ?? 0)}</DDMItemCount>
                    <DDMItemRight>{isActive && <DDMItemCheck>✓</DDMItemCheck>}</DDMItemRight>
                  </DDMItem>
                );
              })
            )}
          </DDMList>
        </DDMPanel>
      )}
    </DDMContainer>
  );
}

/* ── The surface ───────────────────────────────────────────────── */

/** The whole surface, mountable somewhere other than its own route. `embedded` drops the app chrome:
 *  no TopNav and no page header, because whatever is hosting it already has both. */
export function StorageSurface({ embedded = true }: { embedded?: boolean }) {
  return (
    <Suspense fallback={null}>
      <StoragePageInner forceEmbedded={embedded} />
    </Suspense>
  );
}

function StoragePageInner({ forceEmbedded = false }: { forceEmbedded?: boolean }) {
  const searchParams = useSearchParams();
  // Two ways in: the DashboardPageModal iframes this route with ?embedded=1, and StorageSurface mounts
  // the component directly inside a modal. Either way the host owns the chrome.
  const embedded = forceEmbedded || searchParams.get("embedded") === "1";
  const [cdnProjects, setCdnProjects] = useState<ProjectMeta[]>([]);
  const [deployedProjectNames, setDeployedProjectNames] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState(searchParams.get("project") ?? "office");
  const [files, setFiles] = useState<CdnFile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  // Where the NEXT upload goes. Disk is the default because it is where every existing file is.
  const [uploadStore, setUploadStore] = useState<CdnStore>("disk");
  const [cloudAvailable, setCloudAvailable] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);

  useEffect(() => {
    fetch("/api/cdn/files")
      .then((r) => r.json())
      .then((d: { projects: ProjectMeta[]; cloudAvailable?: boolean }) => {
        setCdnProjects(d.projects ?? []);
        setCloudAvailable(d.cloudAvailable === true);
      })
      .catch(() => {});
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d: { name: string }[]) => setDeployedProjectNames(d.map((p) => p.name)))
      .catch(() => {});
  }, []);

  const loadFiles = useCallback(async (proj: string, p: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/cdn/files?project=${proj}&page=${p}`);
      if (res.ok) {
        const d = await res.json();
        setFiles(d.files ?? []);
        setTotal(d.total ?? 0);
        setPage(d.page ?? 1);
        setTotalPages(d.totalPages ?? 1);
        if (typeof d.cloudAvailable === "boolean") setCloudAvailable(d.cloudAvailable);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles(activeProject, 1);
  }, [activeProject, loadFiles]);

  const handleUploaded = (f: CdnFile) => {
    setFiles((prev) => [f, ...prev]);
    setTotal((t) => t + 1);
    // Keep the bucket's count AND weight honest without a refetch — the DDM shows both.
    setCdnProjects((prev) => {
      const idx = prev.findIndex((p) => p.name === f.project);
      if (idx === -1) return [...prev, { name: f.project, count: 1, bytes: f.size }];
      const next = [...prev];
      next[idx] = { ...next[idx], count: next[idx].count + 1, bytes: next[idx].bytes + f.size };
      return next;
    });
  };

  // Keyed on store AND name: the same filename can exist on disk and in the bucket, and deleting one
  // must not blank the other out of the grid.
  const handleDelete = (store: CdnStore, name: string) => {
    setFiles((prev) => prev.filter((f) => !(f.name === name && f.store === store)));
    setTotal((t) => Math.max(0, t - 1));
  };

  const filteredFiles = filter
    ? files.filter((f) => f.name.toLowerCase().includes(filter.toLowerCase()))
    : files;

  const allProjects = Array.from(
    new Set(["office", ...deployedProjectNames, ...cdnProjects.map((p) => p.name)])
  );

  const projects = cdnProjects;

  return (
    <>
      {/* Embedded, the host already has a nav — rendering ours produced a second Office navbar inside
          the modal, which is what this guard is for. */}
      {!embedded && <TopNav />}
      {/* A DIV when embedded, not a MAIN. globals.css gives every `main` the fixed-nav top padding —
          136px of it — which is right for a route and absurd inside a modal that has its own header;
          and the host page already owns the one `main` landmark this document should have. */}
      <PageMain as={embedded ? "div" : "main"} $embedded={embedded}>
        {!embedded && (
          <HeaderRow>
            <TitleWrap>
              <PageTitle>Dashboard Storage</PageTitle>
            </TitleWrap>
          </HeaderRow>
        )}

        {configOpen && <DashboardStorageConfigModal onClose={() => setConfigOpen(false)} />}

        {/* Row 1 — what the fleet is using, and the settings that govern it. */}
        <ControlRow>
          <ControlCell style={{ flex: "1 1 auto", minWidth: 0 }}>
            <StorageMeteringPanel />
          </ControlCell>
          <ControlCell style={{ flex: "0 0 auto" }}>
            {/* Where the files actually live is reference material, not a subtitle — it was three lines
                of URL shapes above the fold. A QMBM keeps it one click away. */}
            <InfoBubble
              title="Where these files live"
              theme="neutral"
              placement="popover"
              body={
                <>
                  <p>
                    Every file here sits in one of two stores, chosen when it was uploaded. Nothing records
                    which — this page reads both and labels each file.
                  </p>
                  <p>
                    <strong>RCS disk</strong> — written to <em>/srv/refusion-core/cdn/&#123;project&#125;/</em>
                    {" "}on the box and served by office&apos;s own alias:
                    <br />
                    <code>{CDN_BASE}/&#123;project&#125;/&#123;file&#125;</code>
                  </p>
                  <p>
                    <strong>Cloud</strong> — written to Cloudflare R2 beneath the <em>public/</em> prefix, the
                    one prefix the CDN domain is bound to:
                    <br />
                    <code>https://cdn.tinyglobalvillage.com/public/&#123;project&#125;/&#123;file&#125;</code>
                  </p>
                  <p>
                    Both are publicly readable with an immutable cache, so neither is a place for anything
                    private — member galleries and site documents use the authenticated route instead.
                  </p>
                </>
              }
            />
            <ConfigBtn
              onClick={() => setConfigOpen(true)}
              title="Fleet caps, dormant pricing, lifecycle timings and the reaper switch"
            >
              ⚙ Config
            </ConfigBtn>
          </ControlCell>
        </ControlRow>

        {/* Row 2 — which bucket you are looking at, and where the next upload goes. */}
        <ControlRow>
          <ControlCell style={{ flex: "1 1 auto", minWidth: 0 }}>
            <ProjectDropdown
              projects={allProjects}
              cdnCounts={projects}
              value={activeProject}
              onChange={(p) => { setActiveProject(p); setPage(1); }}
            />
          </ControlCell>
          <ControlCell style={{ flex: "0 0 auto" }}>
            <DestLabel>Save to</DestLabel>
            <PillBar
              ariaLabel="Upload destination"
              accent={rgb.pink}
              segments={[
                { key: "disk", label: "RCS disk" },
                ...(cloudAvailable ? [{ key: "cloud", label: "Cloud" }] : []),
              ]}
              active={uploadStore}
              onChange={(k) => setUploadStore(k as CdnStore)}
            />
          </ControlCell>
        </ControlRow>

        <UploadZone project={activeProject} onUploaded={handleUploaded} store={uploadStore} />

        {total > 0 && (
          <FilterRow>
            <FilterInput
              type="text"
              placeholder="Filter files…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <FilterCount>
              {filteredFiles.length} of {total} file{total !== 1 ? "s" : ""}
            </FilterCount>
          </FilterRow>
        )}

        {loading ? (
          <FileGrid>
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </FileGrid>
        ) : filteredFiles.length === 0 ? (
          <EmptyState>
            <EmptyIcon>
              <CloudIcon size={44} style={{ color: colors.pink }} />
            </EmptyIcon>
            <EmptyLabel>No files yet</EmptyLabel>
            <EmptyHint>
              Drop files above to upload to the <EmptyBucket>{activeProject}</EmptyBucket> bucket
            </EmptyHint>
          </EmptyState>
        ) : (
          <FileGrid>
            {filteredFiles.map((f) => (
              <FileCard key={`${f.store}:${f.name}`} file={f} onDelete={() => handleDelete(f.store, f.name)} onRename={() => loadFiles(activeProject, page)} />
            ))}
          </FileGrid>
        )}

        {totalPages > 1 && (
          <PaginationRow>
            <PaginationBtn
              onClick={() => loadFiles(activeProject, page - 1)}
              disabled={page <= 1}
            >
              ← Prev
            </PaginationBtn>
            <PaginationLabel>{page} / {totalPages}</PaginationLabel>
            <PaginationBtn
              onClick={() => loadFiles(activeProject, page + 1)}
              disabled={page >= totalPages}
            >
              Next →
            </PaginationBtn>
          </PaginationRow>
        )}
      </PageMain>
    </>
  );
}
