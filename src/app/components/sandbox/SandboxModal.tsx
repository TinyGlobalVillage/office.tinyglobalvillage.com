"use client";

import { usePaneUrl } from "@/app/lib/tileUrl";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import dynamic from "next/dynamic";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useModalLifecycle } from "../../lib/drawerKnobs";
import { PanelActionBtn, Spacer } from "../../styled";
import SandboxIcon from "./SandboxIcon";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import {
  REGISTRY,
  COMPONENT_REGISTRY,
  COMPONENT_CATEGORIES,
  type SandboxEntry,
} from "./registry";
import CatalogBlockEditor from "./CatalogBlockEditor";
import ComponentPicker from "./ComponentPicker";
import TemplateDrawer from "./TemplateDrawer";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import AtomLabView from "./atom-lab/AtomLabView";
import { ATOMS, ATOM_BY_KEY } from "./atom-lab/atomRegistry";
import { clampSpec } from "./atom-lab/atomSpec";
import type { ComponentDoc } from "./atom-lab/componentDoc";
// The composer only mounts when a component is being built — keep it out of
// the initial Sandbox bundle.
const ComponentComposer = dynamic(() => import("./atom-lab/ComponentComposer"), { ssr: false });
// SVG Lab is client-only (DOMParser/XMLSerializer) and heavy — load it only
// when its pill is picked.
const SvgLabEmbedded = dynamic(() => import("../svg-lab/SvgLabModal"), { ssr: false });

// Wire-shape for /api/editor/shared-templates list response. Mirrors
// SharedTemplateSummary in src/lib/db-shared-templates.ts but kept inline
// here so this client module doesn't import a `server-only` file.
type PageTemplateSummary = {
  id: string;
  templateId: string;
  label: string;
  description: string;
  category: string;
  thumbnail: string | null;
  suggestedSlug: string;
  suggestedTitle: string;
  status: "sandbox" | "published";
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};
import { useDraftStore } from "./useDraftStore";
import SandboxEditToolbar from "./SandboxEditToolbar";
import SandboxClaudeDrawer from "./SandboxClaudeDrawer";
import { createPortal } from "react-dom";
import Tooltip from "../ui/Tooltip";
import { DeployIcon, EditIcon } from "../icons";
import { askPrompt } from "../dialogService";
import { PINK, PINK_RGB, GOLD, GOLD_RGB, Backdrop, SandboxCtrlBtn, Modal, Header, HeaderLeft, TitleCluster, PillGroup, PillBarWrap, AtomDdmSlot, Rsd, HeaderRight, Title, HeaderTotal, CollapseAllBtn, CollapseAllThumb, ToggleBtn, BtnLabel, WideControls, NarrowControls, MenuDdmWrap, MenuDdmPanel, MenuDdmItem, DraftTrigger, DraftPanel, DraftSearchBar, DraftSearchInput, DraftSortBtn, DraftList, DraftItem, DraftItemBtn, DraftItemDel, LiveBtn, LiveDot, Body, Blackout, BlackoutMsg, BlackoutSub, BlackoutCloseBtn, FileSidebar, ResizeHandle, DrawerTab, FilesRail, FilesRailGlyph, FilesRailLabel, FileGroup, AddmHeader, AddmLabel, AddmCount, AddmBody, FileItem, FileItemLabel, NewComponentBtn, NewTag, FileItemSub, CenterPane, CatalogEditorMount, SummaryBar, SummaryToggle, SummaryTopRow, SummaryKeyRow, SummaryLabel, SummaryKey, SummaryKeyAcronym, SummaryBody, SummaryText, UsageLabel, UsageText, Viewport, PreviewSection, SectionHeaderBtn, SectionIcon, SectionLabel, DemoArea, DemoWrap, ClaudeWrap, EmptyCenter, TemplatePreviewWrap, TemplatePreviewHeader, TemplatePreviewLabel, TemplatePreviewId, TemplateMetaRow, TemplateMetaKey, TemplateMetaVal, TemplateDescription, TemplateStatusPill, TemplateHeaderRow, DeployTemplateBtn, TemplateDeployError, EditTemplateBtn, SaveTemplateBtn, CancelTemplateBtn, TemplateDeploySuccess, TemplateDeploySuccessRow, TemplateDeploySuccessLabel, TemplateDeploySuccessPath, TemplateDeploySuccessSha, TemplateDeploySuccessTag, RevertTemplateBtn, TemplateLivePreviewFrame, TemplateLivePreviewLabel, TemplateLivePreviewIframe, TemplateLivePreviewNote, TemplateSectionsList, TemplateSectionsListHeader, TemplateSectionRow, TemplateSectionIdx, TemplateSectionType, TemplateSectionPreview, TemplateSectionBtnGroup, TemplateSectionBtn, TemplateSectionBtnDanger, TemplateAddSectionRow, TemplateSectionsHint, TemplateEditTextarea, CodePane, CodeHeader, CodeLabel, CodeTag, CodeEditorWrap, CodeEditor, SearchBar, SearchInput, SearchCount, SearchNavBtn, SearchCloseBtn, SearchCaseBtn, CodeTabBar, CodeTabBtn, CodeFooter, DraftSbdmWrap, DraftArrow, DraftNumber, DraftDate, FileItemsWrap, FileItemRow, StyleFooterRow, AutoSavedFlash } from "./SandboxModal.styles";

const TT_ACCENT = "#ff4ecb";

function ReturnToMainGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="8" y="5" width="10" height="10" rx="1" />
      <path d="M2 10 L11 10" />
      <path d="M6 6 L2 10 L6 14" />
    </svg>
  );
}

// DTog grip — 3 stacked horizontal bars bracketed by up/down neon triangles.
// SVG uses currentColor so the parent (ResizeHandle) drives hue + mode.
// Folder (Files toggle). Outline style — stroke uses currentColor so parent
// styled-component drives hue in both dark and light modes.
function FolderIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 7.5A1.5 1.5 0 014.5 6H9l2 2h8.5A1.5 1.5 0 0121 9.5V17a2 2 0 01-2 2H5a2 2 0 01-2-2V7.5z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Code brackets (Code toggle) — `</>` in outline SVG form.
function CodeBracketsIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 7l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 5l-4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// Summary icon — document with lines (matches the SummaryBar/SummaryText
// content shown above the Demo area).
function SummaryIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3h9l4 4v14a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M15 3v4h4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 12h8M8 16h8M8 8h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Eye icon for the Preview toggle.
function PreviewIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

// Hamburger/menu icon for the narrow-screen DDM trigger.
function MenuIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="3" y="11" width="18" height="2" rx="1" fill="currentColor" />
      <rect x="3" y="17" width="18" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

// Pencil (Edit toggle).
function PencilIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 20l4-1L20 7l-3-3L5 16l-1 4z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14 6l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function DTogGrip() {
  return (
    <svg width="14" height="30" viewBox="0 0 14 30" fill="currentColor" aria-hidden="true">
      <polygon points="7,0.5 2.5,5 11.5,5" />
      <rect x="1" y="8.5" width="12" height="2" rx="1" />
      <rect x="1" y="13" width="12" height="2" rx="1" />
      <rect x="1" y="17.5" width="12" height="2" rx="1" />
      <polygon points="7,29.5 2.5,25 11.5,25" />
    </svg>
  );
}

// Expand icon for a collapsed panel tab — 3 bars (top/short/short/bottom)
// plus a neon arrow pointing INTO the panel that would re-open.
function ExpandIcon({ side }: { side: "left" | "right" }) {
  const pts = side === "left" ? "17,8 17,18 22,13" : "7,8 7,18 2,13";
  const barX = side === "left" ? 2 : 11;
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="2" y="4" width="20" height="2" rx="1" />
      <rect x={barX} y="10" width="11" height="2" rx="1" />
      <rect x={barX} y="14" width="11" height="2" rx="1" />
      <rect x="2" y="20" width="20" height="2" rx="1" />
      <polygon points={pts} />
    </svg>
  );
}

// ── New-entry tracking ───────────────────────────────────────────────
// Persist the set of sandbox entry keys the user has scrolled past at
// least once. On first ever visit (no value in localStorage), seed the
// set with every current REGISTRY key so NO entries flash "NEW" — the
// baseline is "you've already seen everything that exists today." On
// subsequent visits, any key in REGISTRY that isn't in the seen set is
// "new" and shows a NewTag next to its file-list row. The IntersectionObserver
// in FileEntry marks a key seen the first time its row becomes ≥50%
// visible inside the sidebar scroll viewport.

const SANDBOX_SEEN_STORAGE = "sandbox-seen-keys-v1";

function loadSeenKeys(): Set<string> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SANDBOX_SEEN_STORAGE);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function persistSeenKeys(seen: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SANDBOX_SEEN_STORAGE, JSON.stringify([...seen]));
  } catch {
    /* ignore quota / disabled storage */
  }
}

function useNewKeys() {
  const [newKeys, setNewKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const currentKeys = REGISTRY.map((e) => e.key);
    const seen = loadSeenKeys();
    if (seen === null) {
      // First visit — seed seen-set with every existing key so nothing
      // flashes "NEW" for brand-new users.
      persistSeenKeys(new Set(currentKeys));
      setNewKeys(new Set());
      return;
    }
    const news = new Set<string>();
    for (const k of currentKeys) if (!seen.has(k)) news.add(k);
    setNewKeys(news);
  }, []);

  const markSeen = useCallback((key: string) => {
    setNewKeys((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      const seen = loadSeenKeys() ?? new Set<string>();
      seen.add(key);
      persistSeenKeys(seen);
      return next;
    });
  }, []);

  return { newKeys, markSeen };
}

// One row in the Files sidebar. The NEW tag behaves like a read-receipt:
// it disappears permanently the first time the user clicks the row to
// open that sandbox entry. No scroll / intersection tracking — seeing
// the tag isn't enough, the user has to actually engage with the entry.
function FileEntry({
  entry,
  active,
  isNew,
  onClick,
  onSeen,
}: {
  entry: SandboxEntry;
  active: boolean;
  isNew: boolean;
  onClick: () => void;
  onSeen: (key: string) => void;
}) {
  const isAbbrev = entry.key.length <= 5;
  const subText = entry.name
    .replace(`${entry.key} — `, "")
    .replace(entry.key, "")
    .trim();

  const handleClick = () => {
    if (isNew) onSeen(entry.key);
    onClick();
  };

  return (
    <FileItem $active={active} onClick={handleClick}>
      <FileItemRow>
        <FileItemLabel>{isAbbrev ? entry.key : entry.name}</FileItemLabel>
        {isAbbrev && subText && (
          <FileItemSub $active={active}>{subText}</FileItemSub>
        )}
        {isNew && <NewTag aria-label="New sandbox entry">NEW</NewTag>}
      </FileItemRow>
    </FileItem>
  );
}

// Preview for a DB-backed page template selected in the sidebar. Read-only
// in the Library surface; workshop surface shows Deploy (status → published)
// plus an Edit affordance that swaps the metadata view for a JSON textarea
// over model_json. v1 of the editor — a structured per-section editor will
// replace this once the page-editor component is composable here.
function TemplatePreview({
  template,
  onDeploy,
  deploying,
  deployError,
  onSave,
  saving,
  saveError,
  onSaved,
  deployResult,
  onRevert,
  reverting,
  revertError,
}: {
  template: PageTemplateSummary;
  onDeploy?: (templateId: string) => void;
  deploying?: boolean;
  deployError?: string | null;
  onSave?: (templateId: string, model: unknown) => Promise<void>;
  saving?: boolean;
  saveError?: string | null;
  onSaved?: () => void;
  deployResult?: { sha: string | null; path: string; promotedTo: "published" | null };
  onRevert?: (templateId: string, sha: string) => void;
  reverting?: boolean;
  revertError?: string | null;
}) {
  const [full, setFull] = useState<{
    thumbnail: string | null;
    model: unknown;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftJson, setDraftJson] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  // Live parse of draftJson into a model object so the sections-list view
  // can reflect edits made in the textarea (and vice versa). Returns null
  // when the JSON is not parseable, but does NOT surface an error there —
  // parseError is only set on Save attempts. This keeps the sections list
  // helpful while the user is mid-edit.
  const draftModel = useMemo(() => {
    try {
      const parsed = JSON.parse(draftJson);
      if (parsed && typeof parsed === "object") return parsed as {
        chrome?: { navEnabled?: boolean; footerEnabled?: boolean; footerHeight?: number };
        sections?: Array<{
          id?: string;
          type?: string;
          enabled?: boolean;
          config?: { props?: Record<string, unknown> };
        }>;
        [k: string]: unknown;
      };
    } catch {
      // ignore — sections list will hide while JSON is invalid mid-edit
    }
    return null;
  }, [draftJson]);

  // Helper: mutate the draftModel via callback, re-serialize to JSON,
  // push into draftJson. Used by reorder/delete/add buttons.
  const updateDraft = useCallback(
    (mutate: (m: NonNullable<typeof draftModel>) => void) => {
      if (!draftModel) return;
      const next = JSON.parse(JSON.stringify(draftModel)) as NonNullable<typeof draftModel>;
      mutate(next);
      setDraftJson(JSON.stringify(next, null, 2));
    },
    [draftModel],
  );

  const sectionsView = draftModel?.sections;

  useEffect(() => {
    let cancelled = false;
    setFull(null);
    setLoading(true);
    setEditing(false);
    setParseError(null);
    fetch(
      `/api/editor/shared-templates/${encodeURIComponent(template.templateId)}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d?.template) return;
        setFull({
          thumbnail: d.template.thumbnail ?? null,
          model: d.template.model,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [template.templateId]);

  const thumb = full?.thumbnail ?? template.thumbnail;
  // Deploy serializes DB row → .ts file + commit. Available for both
  // sandbox and published rows (sandbox also gets the status flip side
  // effect server-side).
  const canDeploy = !!onDeploy;
  const canEdit = !!onSave;

  const startEdit = () => {
    if (!full) return;
    setDraftJson(JSON.stringify(full.model, null, 2));
    setParseError(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setDraftJson("");
    setParseError(null);
  };

  const handleSave = async () => {
    if (!onSave) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(draftJson);
    } catch (e) {
      setParseError(
        e instanceof Error ? `Invalid JSON: ${e.message}` : "Invalid JSON",
      );
      return;
    }
    setParseError(null);
    try {
      await onSave(template.templateId, parsed);
      setFull((prev) => (prev ? { ...prev, model: parsed } : prev));
      setEditing(false);
      onSaved?.();
    } catch {
      // saveError surfaced by parent; leave editing open so the user can retry
    }
  };

  return (
    <TemplatePreviewWrap>
      <TemplatePreviewHeader>
        <TemplatePreviewLabel>{template.label}</TemplatePreviewLabel>
        <TemplatePreviewId>{template.templateId}</TemplatePreviewId>
        <TemplateHeaderRow>
          <TemplateStatusPill $published={template.status === "published"}>
            {template.status}
          </TemplateStatusPill>
          {canEdit && !editing && (
            <EditTemplateBtn
              onClick={startEdit}
              disabled={loading || !full}
              title={!full ? "Loading template…" : "Edit model JSON"}
            >
              Edit
            </EditTemplateBtn>
          )}
          {canEdit && editing && (
            <>
              <SaveTemplateBtn onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </SaveTemplateBtn>
              <CancelTemplateBtn onClick={cancelEdit} disabled={saving}>
                Cancel
              </CancelTemplateBtn>
            </>
          )}
          {canDeploy && !editing && (
            <DeployTemplateBtn
              onClick={() => onDeploy?.(template.templateId)}
              disabled={deploying}
              title="Serialize the DB row back to its .ts source file + auto-commit the monorepo"
            >
              {deploying ? "Deploying…" : "Deploy to code"}
            </DeployTemplateBtn>
          )}
        </TemplateHeaderRow>
        {deployError && <TemplateDeployError>{deployError}</TemplateDeployError>}
        {parseError && <TemplateDeployError>{parseError}</TemplateDeployError>}
        {saveError && <TemplateDeployError>{saveError}</TemplateDeployError>}
        {revertError && <TemplateDeployError>{revertError}</TemplateDeployError>}
        {deployResult && !editing && (
          <TemplateDeploySuccess>
            <TemplateDeploySuccessRow>
              <TemplateDeploySuccessLabel>Deployed →</TemplateDeploySuccessLabel>
              <TemplateDeploySuccessPath>{deployResult.path}</TemplateDeploySuccessPath>
              {deployResult.sha && (
                <TemplateDeploySuccessSha
                  title={`Commit ${deployResult.sha}`}
                >
                  {deployResult.sha.slice(0, 7)}
                </TemplateDeploySuccessSha>
              )}
              {deployResult.promotedTo && (
                <TemplateDeploySuccessTag>
                  → {deployResult.promotedTo}
                </TemplateDeploySuccessTag>
              )}
              {deployResult.sha && onRevert && (
                <RevertTemplateBtn
                  onClick={() => onRevert(template.templateId, deployResult.sha!)}
                  disabled={reverting}
                  title="Create a new revert commit for the deploy above"
                >
                  {reverting ? "Reverting…" : "Undo"}
                </RevertTemplateBtn>
              )}
            </TemplateDeploySuccessRow>
          </TemplateDeploySuccess>
        )}
      </TemplatePreviewHeader>
      {template.description && (
        <TemplateDescription>{template.description}</TemplateDescription>
      )}
      {editing ? (
        <>
          {sectionsView && sectionsView.length > 0 && (
            <TemplateSectionsList>
              <TemplateSectionsListHeader>
                Sections ({sectionsView.length}) — JSON below stays canonical
              </TemplateSectionsListHeader>
              {sectionsView.map((s, i) => {
                const props = s.config?.props ?? {};
                const keyProps = Object.entries(props)
                  .filter(([, v]) => typeof v !== "object" || v === null)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}=${typeof v === "string" ? v : JSON.stringify(v)}`)
                  .join(" · ");
                return (
                  <TemplateSectionRow key={s.id ?? `idx-${i}`}>
                    <TemplateSectionIdx>{i + 1}</TemplateSectionIdx>
                    <TemplateSectionType>{String(s.type ?? "?")}</TemplateSectionType>
                    <TemplateSectionPreview title={JSON.stringify(props, null, 2)}>
                      {keyProps || "(no key props)"}
                    </TemplateSectionPreview>
                    <TemplateSectionBtnGroup>
                      <TemplateSectionBtn
                        disabled={i === 0}
                        onClick={() =>
                          updateDraft((m) => {
                            const arr = m.sections!;
                            [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                          })
                        }
                        aria-label="Move section up"
                        title="Move up"
                      >
                        ↑
                      </TemplateSectionBtn>
                      <TemplateSectionBtn
                        disabled={i === sectionsView.length - 1}
                        onClick={() =>
                          updateDraft((m) => {
                            const arr = m.sections!;
                            [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
                          })
                        }
                        aria-label="Move section down"
                        title="Move down"
                      >
                        ↓
                      </TemplateSectionBtn>
                      <TemplateSectionBtnDanger
                        onClick={() =>
                          updateDraft((m) => {
                            m.sections!.splice(i, 1);
                          })
                        }
                        aria-label="Delete section"
                        title="Delete"
                      >
                        ✕
                      </TemplateSectionBtnDanger>
                    </TemplateSectionBtnGroup>
                  </TemplateSectionRow>
                );
              })}
              <TemplateAddSectionRow>
                <TemplateSectionBtn
                  onClick={async () => {
                    const type = await askPrompt({
                      title: "New section",
                      message: "New section type (catalog entry id, e.g. 'text-rich-text'):",
                      placeholder: "text-rich-text",
                    });
                    if (!type) return;
                    updateDraft((m) => {
                      if (!m.sections) m.sections = [];
                      m.sections.push({
                        id: crypto.randomUUID(),
                        type,
                        enabled: true,
                        config: { props: {} },
                      });
                    });
                  }}
                >
                  + Add section
                </TemplateSectionBtn>
              </TemplateAddSectionRow>
            </TemplateSectionsList>
          )}
          {!sectionsView && draftJson.trim() && (
            <TemplateSectionsHint>
              JSON not parseable yet — sections list hidden. Edit below to fix.
            </TemplateSectionsHint>
          )}
          <TemplateEditTextarea
            value={draftJson}
            onChange={(e) => setDraftJson(e.target.value)}
            spellCheck={false}
            aria-label="Template model JSON"
          />
        </>
      ) : (
        <>
          <TemplateMetaRow>
            <TemplateMetaKey>Category</TemplateMetaKey>
            <TemplateMetaVal>{template.category}</TemplateMetaVal>
            <TemplateMetaKey>Suggested slug</TemplateMetaKey>
            <TemplateMetaVal>{template.suggestedSlug}</TemplateMetaVal>
            <TemplateMetaKey>Suggested title</TemplateMetaKey>
            <TemplateMetaVal>{template.suggestedTitle}</TemplateMetaVal>
            <TemplateMetaKey>Updated</TemplateMetaKey>
            <TemplateMetaVal>
              {new Date(template.updatedAt).toLocaleString()}
            </TemplateMetaVal>
            {template.publishedAt && (
              <>
                <TemplateMetaKey>Published</TemplateMetaKey>
                <TemplateMetaVal>
                  {new Date(template.publishedAt).toLocaleString()}
                </TemplateMetaVal>
              </>
            )}
          </TemplateMetaRow>
          <TemplateLivePreviewFrame>
            <TemplateLivePreviewLabel>
              Live preview · iframe → tgv.com
            </TemplateLivePreviewLabel>
            <TemplateLivePreviewIframe
              src={`${
                process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com"
              }/preview/template/${encodeURIComponent(template.templateId)}`}
              title={`Live preview of ${template.label}`}
              sandbox="allow-same-origin allow-scripts"
              loading="lazy"
            />
            {thumb && (
              <TemplateLivePreviewNote>
                Static thumbnail also available: {thumb}
              </TemplateLivePreviewNote>
            )}
          </TemplateLivePreviewFrame>
        </>
      )}
    </TemplatePreviewWrap>
  );
}

// ── Component ────────────────────────────────────────────────────

// (Snap threshold = each panel's own MIN — see useResizePanel: below minW the drag collapses.)
// Wide enough that file names + subpaths never clip — users can still drag
// the DTog to shrink; the default must not require horizontal scroll.
const SIDEBAR_DEFAULT = 340;
const CODE_DEFAULT = 420;
// Floor = the narrowest width where "Sandbox" + the stacked draft/picker pills stay fully
// viewable. Dragging below this snaps the panel fully collapsed (never squeezes the heading).
const SIDEBAR_MIN = 280;
const CODE_MIN = 200;

// DTog click-vs-drag threshold: if the pointer moves less than this many pixels
// before release, the gesture is treated as a plain click and collapses the
// panel (snap). Anything beyond it is a drag and resizes normally.
const DTOG_CLICK_SLOP = 4;

function useResizePanel(
  defaultW: number,
  minW: number,
  side: "left" | "right",
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [width, setWidth] = useState(defaultW);
  const [snapped, setSnapped] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const startW = useRef(0);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    startX.current = e.clientX;
    startW.current = width || defaultW;
    setDragging(true);
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX.current;
      if (!moved && Math.abs(dx) < DTOG_CLICK_SLOP) return;
      moved = true;
      const raw = side === "left" ? startW.current + dx : startW.current - dx;
      // Below the panel's minimum the drag snaps it fully collapsed — never squeeze the
      // content narrower than its viewable floor (minW is the hard floor, not a clamp).
      if (raw < minW) {
        setWidth(0);
        setSnapped(true);
      } else {
        setWidth(raw);
        setSnapped(false);
      }
    };
    const onUp = () => {
      setDragging(false);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      if (!moved) {
        // Plain click on the DTog grip → collapse (snap) the panel. A second
        // click on the restore tab brings it back; no drag required to close.
        setWidth(0);
        setSnapped(true);
      }
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  }, [width, defaultW, minW, side]);

  const restore = useCallback(() => {
    setWidth(defaultW);
    setSnapped(false);
  }, [defaultW]);

  const snap = useCallback(() => {
    setWidth(0);
    setSnapped(true);
  }, []);

  return { width: snapped ? 0 : width, snapped, dragging, onPointerDown, restore, snap };
}

type SandboxMode = "main" | "popout";
const BC_NAME = "sandbox";
const POPOUT_STALE_MS = 3000;
const POPOUT_HEARTBEAT_MS = 1200;

export default function SandboxModal({
  onClose,
  mode = "main",
  title = "Sandbox",
  surface = "workshop",
  initialView,
  urlSync = true,
}: {
  onClose: () => void;
  mode?: SandboxMode;
  /**
   * Drawer/header title. Defaults to "Sandbox" (opened from the dashboard
   * Sandbox tile). Pass "Component Library" when opening from the Library
   * modal so the same modal reads as a catalog rather than a workshop.
   */
  title?: string;
  /**
   * 'workshop' (default) = full edit/draft/deploy UI for admins (the
   * Sandbox tile entry point). 'library' = read-only browse mode, hides
   * edit toggle, draft picker, edit toolbar, and admin-only menu items.
   * Same underlying registry; different capabilities. Launched from the
   * LibraryModal's Component Library tile.
   */
  surface?: "library" | "workshop";
  /** Open straight to one column — a search result for a child surface. */
  initialView?: string;
  /** false when a page mounts its own Sandbox (the editor) — only the global one owns the URL. */
  urlSync?: boolean;
}) {
  useModalLifecycle();
  // Start with NO selection (Gio 2026-07-08): the picker SBDM shows its blank
  // "Pick a component…" search bar (type to filter, or open the arrow and
  // scroll) instead of defaulting to the first registry entry (ResetButton).
  // A shared link can name a component entry: ?tile=Sandbox&view=c:<registry key>.
  const [activeKey, setActiveKey] = useState<string>(initialView?.startsWith("c:") ? initialView.slice(2) : "");
  // Sandbox view — "components" (classic registry sandbox) | "atoms" (Atom
  // Library Sandbox). Switched by the header PillBar; the atoms view swaps
  // the entire Body for AtomLabView and hides the components-only chrome.
  const [labView, setLabView] = useState<"templates" | "components" | "atoms" | "svg">(
    initialView === "templates" || initialView === "atoms" || initialView === "svg"
      ? initialView
      : "components",
  );
  // The address bar follows the Sandbox view and, in Components, the open entry.
  usePaneUrl("Sandbox", labView === "components" ? (activeKey ? `c:${activeKey}` : "components") : labView, urlSync && mode === "main");
  // Header slot the Atom Lab portals its atom DDM into when its menu drawer
  // is collapsed (drawer-collapsed → DDM-on-header-row behavior).
  const [atomHeaderSlot, setAtomHeaderSlot] = useState<HTMLDivElement | null>(null);
  // Atom to open the Atom Library on — set when the SVG Lab applies an SVG.
  const [pendingAtomKey, setPendingAtomKey] = useState<string | null>(null);
  // Component Composer: null = closed, "" = a fresh component, id = editing one.
  const [composerId, setComposerId] = useState<string | null>(null);
  const [savedComponents, setSavedComponents] = useState<ComponentDoc[]>([]);
  const [savedOpen, setSavedOpen] = useState(true);

  const loadSavedComponents = useCallback(() => {
    fetch("/api/atom-lab/components")
      .then((r) => (r.ok ? r.json() : { docs: [] }))
      .then((d: { docs?: ComponentDoc[] }) => setSavedComponents(d.docs ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSavedComponents();
  }, [loadSavedComponents]);
  const [popoutActive, setPopoutActive] = useState(false);
  const [fsOpen, setFsOpen] = useState(true);
  const [catOpen, setCatOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(COMPONENT_CATEGORIES.map((c) => [c, true]))
  );
  // ── Page Templates (DB-backed) ──────────────────────────────────────
  // Both surfaces render published shared_templates as an extra sidebar
  // group below the component CATEGORIES (Library = read-only catalog).
  // The workshop surface additionally surfaces sandbox-status templates
  // and exposes a Deploy action in TemplatePreview that flips status →
  // published via PATCH /api/editor/shared-templates/[id]/status.
  const [pageTemplates, setPageTemplates] = useState<PageTemplateSummary[]>([]);
  const [pageTemplatesLoading, setPageTemplatesLoading] = useState(false);
  const [pageTemplatesError, setPageTemplatesError] = useState<string | null>(null);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [pageTemplatesOpen, setPageTemplatesOpen] = useState(true);
  const [templatesReloadKey, setTemplatesReloadKey] = useState(0);

  /**
   * Merge a saved SVG variant onto an atom's stored spec (server-side, so the
   * Atom Library picks it up when it remounts). Reads the atom's current spec
   * first so applying an icon never clobbers styling already on that atom.
   */
  const applyVariantToAtom = useCallback(async (atomKey: string, variantId: string) => {
    const def = ATOM_BY_KEY[atomKey];
    if (!def) return;
    let base = def.defaults;
    try {
      const res = await fetch("/api/atom-lab/specs");
      if (res.ok) {
        const data = (await res.json()) as { specs?: Record<string, unknown> };
        const saved = data.specs?.[atomKey];
        if (saved) base = clampSpec(saved, def.defaults);
      }
    } catch {
      // No saved spec reachable — the registry defaults are a fine base.
    }
    const spec = {
      ...base,
      icon: { ...base.icon, enabled: true, source: `variant:${variantId}` },
    };
    await fetch("/api/atom-lab/specs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: atomKey, spec }),
    }).catch(() => {});
  }, []);

  // Collapse-all covers EVERY sidebar group — the component categories AND the
  // Page Templates section (it has its own open-state, so set both together).
  const allCatsOpen =
    COMPONENT_CATEGORIES.every((c) => catOpen[c] ?? true) && pageTemplatesOpen;
  const toggleAllCats = () => {
    setCatOpen(Object.fromEntries(COMPONENT_CATEGORIES.map((c) => [c, !allCatsOpen])));
    setPageTemplatesOpen(!allCatsOpen);
  };
  const [deployingTemplateId, setDeployingTemplateId] = useState<string | null>(
    null,
  );
  const [deployTemplateError, setDeployTemplateError] = useState<string | null>(
    null,
  );
  const [savingTemplateId, setSavingTemplateId] = useState<string | null>(null);
  const [saveTemplateError, setSaveTemplateError] = useState<string | null>(null);
  // Last successful Deploy-to-code result, keyed by templateId. Surfaces a
  // success banner with the commit SHA + an Undo (revert) button. Cleared
  // when Undo succeeds, when a new Deploy runs, or when the active
  // template changes.
  type TemplateDeployResult = {
    sha: string | null;
    path: string;
    promotedTo: "published" | null;
  };
  const [lastDeployResult, setLastDeployResult] = useState<
    Record<string, TemplateDeployResult | undefined>
  >({});
  const [revertingTemplateId, setRevertingTemplateId] = useState<string | null>(null);
  const [revertTemplateError, setRevertTemplateError] = useState<string | null>(null);
  const showPageTemplates = true;

  useEffect(() => {
    if (!showPageTemplates) return;
    let cancelled = false;
    setPageTemplatesLoading(true);
    setPageTemplatesError(null);

    // Library = published catalog view. Workshop = both statuses so the
    // admin sees sandbox drafts to publish alongside what's already live.
    const fetches =
      surface === "workshop"
        ? ["sandbox", "published"]
        : ["published"];
    Promise.all(
      fetches.map((s) =>
        fetch(`/api/editor/shared-templates?status=${s}`).then(async (r) => {
          if (!r.ok) {
            const text = await r.text().catch(() => "");
            throw new Error(`HTTP ${r.status}${text ? `: ${text}` : ""}`);
          }
          return r.json() as Promise<{ templates: PageTemplateSummary[] }>;
        }),
      ),
    )
      .then((results) => {
        if (cancelled) return;
        const merged = results.flatMap((d) =>
          Array.isArray(d.templates) ? d.templates : [],
        );
        // De-dupe by templateId (a row only has one status, but be safe).
        const byId = new Map<string, PageTemplateSummary>();
        for (const t of merged) byId.set(t.templateId, t);
        setPageTemplates([...byId.values()]);
      })
      .catch((e) => {
        if (cancelled) return;
        setPageTemplatesError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setPageTemplatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPageTemplates, surface, templatesReloadKey]);

  const activeTemplate = useMemo(
    () => pageTemplates.find((t) => t.templateId === activeTemplateId) ?? null,
    [pageTemplates, activeTemplateId],
  );

  // Phase 3: deploy serializes model_json → page-templates/<slug>.ts and
  // auto-commits the monorepo. As a side effect, sandbox rows are promoted
  // to published in the same call so DB + in-code source never diverge.
  // Stashes the result (SHA + path + promotedTo) in lastDeployResult so
  // the TemplatePreview banner can surface it + offer an Undo.
  const handleDeployTemplate = useCallback(
    async (templateId: string) => {
      setDeployingTemplateId(templateId);
      setDeployTemplateError(null);
      setRevertTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}/deploy-to-code`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setLastDeployResult((m) => ({
          ...m,
          [templateId]: {
            sha: data.commit?.sha ?? null,
            path: data.path ?? "",
            promotedTo: data.promotedTo ?? null,
          },
        }));
        setTemplatesReloadKey((k) => k + 1);
      } catch (e) {
        setDeployTemplateError(
          e instanceof Error ? e.message : "Deploy failed",
        );
      } finally {
        setDeployingTemplateId(null);
      }
    },
    [],
  );

  // Undo the most recent Deploy-to-code commit for this templateId via
  // `git revert` (creates a new revert commit; safe across other commits
  // landed after the deploy). Clears the success banner on success.
  const handleRevertTemplate = useCallback(
    async (templateId: string, sha: string) => {
      setRevertingTemplateId(templateId);
      setRevertTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}/deploy-to-code/revert`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sha }),
          },
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setLastDeployResult((m) => {
          const next = { ...m };
          delete next[templateId];
          return next;
        });
      } catch (e) {
        setRevertTemplateError(
          e instanceof Error ? e.message : "Revert failed",
        );
      } finally {
        setRevertingTemplateId(null);
      }
    },
    [],
  );

  // Persist model_json edits from the workshop preview's JSON textarea.
  // Status stays untouched here — promotion to published goes through
  // handleDeployTemplate. On 200 we bump templatesReloadKey so the
  // sidebar list refreshes (updated_at moves the row in the sort).
  const handleSaveTemplate = useCallback(
    async (templateId: string, model: unknown) => {
      setSavingTemplateId(templateId);
      setSaveTemplateError(null);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model }),
          },
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? `HTTP ${res.status}`);
        }
        setTemplatesReloadKey((k) => k + 1);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Save failed";
        setSaveTemplateError(msg);
        throw e;
      } finally {
        setSavingTemplateId(null);
      }
    },
    [],
  );
  // Two-level visibility per section. The header Summary/Preview BUTTONS fully
  // show/hide the whole section (`*Visible`); the in-section LIGHTSWITCHES collapse
  // the content when the section is visible (`*Open`). Independent Summary vs Preview.
  const [summaryOpen, setSummaryOpen] = useState(true); // lightswitch: collapse summary body
  const [previewOpen, setPreviewOpen] = useState(true); // lightswitch: collapse the viewport
  const [summaryVisible, setSummaryVisible] = useState(true); // header button: show/hide summary
  const [previewVisible, setPreviewVisible] = useState(true); // header button: show/hide preview
  // Catalog-editor sections (only meaningful when a catalog block is in edit mode):
  const [scopeVisible, setScopeVisible] = useState(true); // header button: show/hide Scope & Deploy
  const [editPanelVisible, setEditPanelVisible] = useState(true); // header button: show/hide Edit content
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeTab, setCodeTab] = useState<"component" | "style">("component");
  const [liveStyle, setLiveStyle] = useState<string | null>(null);
  const [styleLoading, setStyleLoading] = useState(false);
  const [styleDirty, setStyleDirty] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [codeDraft, setCodeDraft] = useState<string>("");
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const sidebar = useResizePanel(SIDEBAR_DEFAULT, SIDEBAR_MIN, "left", bodyRef);
  const codePanel = useResizePanel(CODE_DEFAULT, CODE_MIN, "right", bodyRef);

  // Below ~1100px the right area stacks (Summary → Code → Preview, see the @container rules) and
  // the Files sidebar auto-collapses to its restore-drawer — the component-picker DDM in the edit
  // toolbar replaces it for selection; the user can re-open Files as an overlay drawer. Acts only
  // on threshold crossings so it never fights a manual open while narrow.
  const wasNarrow = useRef(false);
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const apply = (w: number) => {
      const narrow = w < 1100;
      if (narrow && !wasNarrow.current) sidebar.snap();
      else if (!narrow && wasNarrow.current) sidebar.restore();
      wasNarrow.current = narrow;
    };
    apply(el.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => apply(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [sidebar.snap, sidebar.restore]);

  const { newKeys, markSeen } = useNewKeys();

  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCase, setSearchCase] = useState(false);
  const [searchIdx, setSearchIdx] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const codeEditorRef = useRef<HTMLTextAreaElement | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  // Edit affordances require BOTH admin auth AND workshop surface. The
  // Library surface (launched from LibraryModal) is always read-only,
  // even for admins.
  const canEdit = surface === "workshop" && isAdmin;
  const isCatalogEdit = canEdit && activeKey.startsWith("catalog:");
  const [editMode, setEditMode] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [unsavedCode, setUnsavedCode] = useState<string | null>(null);
  const [projects, setProjects] = useState<{ name: string }[]>([]);
  const [draftPickerOpen, setDraftPickerOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState("");
  const [draftAsc, setDraftAsc] = useState(true);
  const draftSbdmRef = useRef<HTMLDivElement | null>(null);
  const draftPanelRef = useRef<HTMLDivElement | null>(null);
  const [draftMenuPos, setDraftMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [toolbarMenuOpen, setToolbarMenuOpen] = useState(false);
  const toolbarMenuRef = useRef<HTMLDivElement | null>(null);

  const active: SandboxEntry | undefined = useMemo(
    () => REGISTRY.find((e) => e.key === activeKey),
    [activeKey]
  );

  const drafts = useDraftStore(activeKey, active?.code ?? "");

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => setIsAdmin(d?.role === "admin"))
      .catch(() => setIsAdmin(false));
  }, []);

  // Popout ↔ main coordination. See DrawerMenuButton.md cascade step 5.
  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);

    if (mode === "main") {
      let lastSeen = 0;
      const tick = setInterval(() => {
        if (lastSeen && Date.now() - lastSeen > POPOUT_STALE_MS) {
          setPopoutActive(false);
          lastSeen = 0;
        }
      }, 1000);
      bc.onmessage = (e) => {
        const t = e.data?.type;
        if (t === "popout-open") {
          lastSeen = Date.now();
          setPopoutActive(true);
        } else if (t === "popout-close") {
          lastSeen = 0;
          setPopoutActive(false);
        }
      };
      bc.postMessage({ type: "ping" });
      return () => {
        clearInterval(tick);
        bc.close();
      };
    }

    bc.postMessage({ type: "popout-open" });
    bc.onmessage = (e) => {
      const t = e.data?.type;
      if (t === "ping") bc.postMessage({ type: "popout-open" });
      else if (t === "close-request") window.close();
    };
    const beat = setInterval(() => bc.postMessage({ type: "popout-open" }), POPOUT_HEARTBEAT_MS);
    const onUnload = () => bc.postMessage({ type: "popout-close" });
    window.addEventListener("beforeunload", onUnload);
    return () => {
      clearInterval(beat);
      bc.postMessage({ type: "popout-close" });
      window.removeEventListener("beforeunload", onUnload);
      bc.close();
    };
  }, [mode]);

  const requestPopoutClose = useCallback(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);
    bc.postMessage({ type: "close-request" });
    bc.close();
  }, []);

  useEffect(() => {
    if (!editMode) return;
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => setProjects(Array.isArray(d) ? d.map((p: { name: string }) => ({ name: p.name })) : []))
      .catch(() => setProjects([]));
  }, [editMode]);

  useEffect(() => {
    setCodeDraft(active?.code ?? "");
    setUnsavedCode(null);
  }, [active]);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (draftPickerOpen) { setDraftPickerOpen(false); return; }
      if (fullscreen) { setFullscreen(false); return; }
      onClose();
    },
  });

  useEffect(() => {
    if (!draftPickerOpen) return;
    const r = draftSbdmRef.current?.getBoundingClientRect();
    if (r) setDraftMenuPos({ top: r.bottom + 6, left: r.left });
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (draftSbdmRef.current?.contains(t) || draftPanelRef.current?.contains(t)) return;
      setDraftPickerOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [draftPickerOpen]);

  useEffect(() => {
    if (!toolbarMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (toolbarMenuRef.current && !toolbarMenuRef.current.contains(e.target as Node)) setToolbarMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setToolbarMenuOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolbarMenuOpen]);

  const grouped = useMemo(() => {
    const m: Record<string, SandboxEntry[]> = {};
    for (const c of COMPONENT_CATEGORIES) m[c] = [];
    for (const e of COMPONENT_REGISTRY) m[e.category].push(e);
    // Rows sort A-Z inside every group; the groups themselves are already
    // alphabetical (COMPONENT_CATEGORIES).
    for (const c of COMPONENT_CATEGORIES) m[c].sort((a, b) => a.name.localeCompare(b.name));
    return m;
  }, []);

  const Demo = active?.Demo;

  useEffect(() => { setCodeTab("component"); setLiveStyle(null); setStyleDirty(false); }, [activeKey]);

  useEffect(() => {
    if (codeTab !== "style" || !active?.stylePath) return;
    setStyleLoading(true);
    fetch(`/api/sandbox/styles?path=${encodeURIComponent(active.stylePath)}`)
      .then((r) => r.json())
      .then((d: { styles?: string }) => { setLiveStyle(d.styles ?? "// No styled blocks found"); setStyleDirty(false); })
      .catch(() => setLiveStyle("// Failed to load styles"))
      .finally(() => setStyleLoading(false));
  }, [codeTab, active?.stylePath]);

  const [autoSavedFlash, setAutoSavedFlash] = useState(false);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveStyle = useCallback(async () => {
    if (!active?.stylePath || !liveStyle) return;
    const res = await fetch("/api/sandbox/styles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: active.stylePath, styles: liveStyle }),
    });
    const d = await res.json();
    if (d.ok) {
      setStyleDirty(false);
      setAutoSavedFlash(true);
      setTimeout(() => setAutoSavedFlash(false), 1800);
    }
  }, [active?.stylePath, liveStyle]);

  // Debounced auto-save: 1.5s after the user stops typing in the style tab
  useEffect(() => {
    if (codeTab !== "style" || !styleDirty || !liveStyle) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => { saveStyle(); }, 1500);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
  }, [liveStyle, styleDirty, codeTab, saveStyle]);

  // Search: find all match positions in the current editor text
  const currentText = codeTab === "style" ? (liveStyle ?? "") : (editMode && drafts.active ? (unsavedCode ?? drafts.active.code) : codeDraft);

  const searchMatches = useMemo(() => {
    if (!searchQuery || !searchOpen) return [];
    const text = searchCase ? currentText : currentText.toLowerCase();
    const q = searchCase ? searchQuery : searchQuery.toLowerCase();
    const positions: number[] = [];
    let pos = 0;
    while ((pos = text.indexOf(q, pos)) !== -1) {
      positions.push(pos);
      pos += 1;
    }
    return positions;
  }, [currentText, searchQuery, searchCase, searchOpen]);

  const safeSearchIdx = searchMatches.length > 0 ? searchIdx % searchMatches.length : 0;

  const jumpToMatch = useCallback((idx: number) => {
    const ta = codeEditorRef.current;
    if (!ta || searchMatches.length === 0) return;
    const pos = searchMatches[idx % searchMatches.length];
    ta.focus();
    ta.setSelectionRange(pos, pos + searchQuery.length);
    // Scroll to match: estimate line position
    const textBefore = currentText.slice(0, pos);
    const lineNum = textBefore.split("\n").length - 1;
    const lineH = 15.4; // ~0.6875rem * 1.55 line-height ≈ 15.4px
    ta.scrollTop = Math.max(0, lineNum * lineH - ta.clientHeight / 3);
  }, [searchMatches, searchQuery, currentText]);

  // Cmd+F / Ctrl+F to open search, Escape to close, Enter to navigate
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!codeOpen || codePanel.snapped) return;
      const mod = e.metaKey || e.ctrlKey;

      // Cmd+F: open search
      if (mod && e.key === "f") {
        e.preventDefault();
        e.stopPropagation();
        setSearchOpen(true);
        setSearchIdx(0);
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      // Cmd+/ or Cmd+\: toggle comment on current line
      if (mod && (e.key === "/" || e.key === "\\")) {
        e.preventDefault();
        e.stopPropagation();
        const ta = codeEditorRef.current;
        if (!ta) return;
        const val = ta.value;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        // Find line boundaries
        const lineStart = val.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = val.indexOf("\n", end);
        const actualEnd = lineEnd === -1 ? val.length : lineEnd;
        // Get all lines in selection
        const block = val.slice(lineStart, actualEnd);
        const lines = block.split("\n");
        const allCommented = lines.every((l) => l.trimStart().startsWith("// ") || l.trimStart().startsWith("//") && l.trim() === "//");
        const toggled = lines
          .map((l) => {
            if (allCommented) {
              const idx = l.indexOf("// ");
              if (idx !== -1) return l.slice(0, idx) + l.slice(idx + 3);
              const idx2 = l.indexOf("//");
              if (idx2 !== -1) return l.slice(0, idx2) + l.slice(idx2 + 2);
              return l;
            }
            return "// " + l;
          })
          .join("\n");
        const newVal = val.slice(0, lineStart) + toggled + val.slice(actualEnd);
        // Update via the appropriate handler
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
        nativeInputValueSetter?.call(ta, newVal);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        // Restore selection
        const diff = toggled.length - block.length;
        ta.setSelectionRange(start + (allCommented ? -3 : 3), end + diff);
        return;
      }
    };
    document.addEventListener("keydown", handler, { capture: true });
    return () => document.removeEventListener("keydown", handler, { capture: true });
  }, [codeOpen, codePanel.snapped]);

  const editorCode = editMode && drafts.active
    ? (unsavedCode ?? drafts.active.code)
    : codeDraft;

  const handleCodeChange = (next: string) => {
    if (editMode && drafts.active) {
      if (autoSave) {
        drafts.writeCode(next);
        setUnsavedCode(null);
      } else {
        setUnsavedCode(next);
      }
    } else {
      setCodeDraft(next);
    }
  };

  const handleManualSave = () => {
    if (!editMode || !drafts.active || unsavedCode == null) return;
    drafts.writeCode(unsavedCode);
    setUnsavedCode(null);
  };

  const isSaved = editMode && drafts.active ? unsavedCode == null : true;

  const handleEnterEditMode = () => {
    setEditMode(true);
    if (!drafts.active) drafts.startNewDraft();
    setCodeOpen(true);
  };

  const handleDeploy = async ({ targets, preview }: { targets?: string[]; preview?: boolean }) => {
    const res = await fetch("/api/sandbox/deploy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ components: ["@tgv/module-ui"], targets, preview }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error ?? `HTTP ${res.status}`);
    }
  };

  const filteredDrafts = drafts.drafts
    .filter((d) => `Draft #${d.number}`.toLowerCase().includes(draftSearch.toLowerCase()))
    .slice()
    .sort((a, b) => draftAsc ? a.number - b.number : b.number - a.number);

  return (
    <>
      <Backdrop onClick={onClose} />

      <Modal
        $edit={editMode}
        $accent={editMode ? "gold" : "pink"}
        $fs={fullscreen}
      >
        <Header $edit={editMode}>
          {/* Collapsing the files column leaves the header alone (Gio 2026-08-02):
              the title + pills keep their column, the body swaps the panel for a
              rail — same as the Atom Library. */}
          <HeaderLeft $w={sidebar.width || SIDEBAR_DEFAULT} $edit={editMode}>
            <TitleCluster>
              <SandboxIcon size={22} color={editMode ? GOLD : PINK} />
              <Title $edit={editMode}>{title}{editMode ? " · Editing" : ""}</Title>
            </TitleCluster>

            {/* Sandbox view switcher — Templates | Components | Atoms | SVGs (Gio 2026-08-02). */}
            <PillBarWrap>
              <PillBar
                segments={[
                  { key: "templates", label: "Templates" },
                  { key: "components", label: "Components" },
                  { key: "atoms", label: "Atoms" },
                  { key: "svg", label: "SVGs" },
                ]}
                active={labView}
                onChange={(k) => setLabView(k as typeof labView)}
                accent={PINK_RGB}
                ariaLabel="Sandbox view"
                fill
              />
            </PillBarWrap>
            {/* Atom Lab portals its atom DDM here when its menu drawer is collapsed. */}
            {(labView === "atoms" || labView === "templates") && <AtomDdmSlot ref={setAtomHeaderSlot} />}

            {labView === "components" && (<>
            {/* Pills wrap BELOW the heading as ONE group: they share a row with the title
                only when everything fits; if either would clip, both stack under it. */}
            <PillGroup>
            {canEdit && drafts.drafts.length > 0 && (
              <DraftSbdmWrap ref={draftSbdmRef}>
                <Tooltip label="Pick a draft or live" accent={TT_ACCENT}>
                  <DraftTrigger onClick={() => setDraftPickerOpen((v) => !v)}>
                    {drafts.active ? `Draft #${drafts.active.number}` : "Live"}
                    <DraftArrow>▾</DraftArrow>
                  </DraftTrigger>
                </Tooltip>
                {draftPickerOpen && draftMenuPos && createPortal(
                  <DraftPanel ref={draftPanelRef} style={{ top: draftMenuPos.top, left: draftMenuPos.left }}>
                    <DraftSearchBar>
                      <DraftSearchInput
                        autoFocus
                        value={draftSearch}
                        onChange={(e) => setDraftSearch(e.target.value)}
                        placeholder="Search drafts…"
                      />
                      <DraftSortBtn onClick={() => setDraftAsc((v) => !v)}>
                        {draftAsc ? "Z-A" : "A-Z"}
                      </DraftSortBtn>
                    </DraftSearchBar>
                    <DraftList>
                      <LiveBtn onClick={() => { drafts.closeDraft(); setEditMode(false); setDraftPickerOpen(false); }}>
                        <LiveDot />
                        <span>Live (deployed)</span>
                      </LiveBtn>
                      {filteredDrafts.map((d) => (
                        <DraftItem key={d.id}>
                          <DraftItemBtn onClick={() => { drafts.openDraft(d.id); setEditMode(true); setDraftPickerOpen(false); }}>
                            <DraftNumber>Draft #{d.number}</DraftNumber>
                            <DraftDate>{new Date(d.updatedAt).toLocaleString()}</DraftDate>
                          </DraftItemBtn>
                          <Tooltip label="Delete draft" accent="#ef4444">
                            <DraftItemDel onClick={() => drafts.deleteDraft(d.id)}>✕</DraftItemDel>
                          </Tooltip>
                        </DraftItem>
                      ))}
                    </DraftList>
                  </DraftPanel>,
                  document.body,
                )}
              </DraftSbdmWrap>
            )}

            {/* Files SBDM — searchable component picker, always available (both modes),
                styled like the files side menu (pink). */}
            <ComponentPicker
              activeKey={activeKey}
              onSelect={(k) => { setActiveTemplateId(null); setActiveKey(k); }}
              accent="pink"
              minTriggerWidth={0}
            />
            </PillGroup>
            <HeaderTotal $edit={editMode}>{COMPONENT_REGISTRY.length}</HeaderTotal>
            <Tooltip label={allCatsOpen ? "Collapse all groups" : "Expand all groups"} accent={TT_ACCENT}>
              <CollapseAllBtn
                $on={allCatsOpen}
                onClick={toggleAllCats}
                aria-pressed={allCatsOpen}
                aria-label={allCatsOpen ? "Collapse all groups" : "Expand all groups"}
              >
                <CollapseAllThumb $on={allCatsOpen} />
              </CollapseAllBtn>
            </Tooltip>
            </>)}
          </HeaderLeft>

          <Rsd $edit={editMode} />

          <HeaderRight>
            <WideControls>
              {labView === "components" && (<>
              {canEdit && (
                <ToggleBtn
                  $active={editMode}
                  $color={GOLD_RGB}
                  onClick={() => editMode ? (setEditMode(false), drafts.closeDraft()) : handleEnterEditMode()}
                  aria-label={editMode ? "Exit edit mode" : "Enter edit mode"}
                >
                  <PencilIcon />
                  <BtnLabel>{editMode ? "Exit Edit" : "Edit Mode"}</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={fsOpen && !sidebar.snapped}
                onClick={() => { if (sidebar.snapped) { sidebar.restore(); } else { setFsOpen((p) => !p); } }}
                aria-label="Toggle files panel"
              >
                <FolderIcon />
                <BtnLabel>Files</BtnLabel>
              </ToggleBtn>

              <ToggleBtn
                $active={summaryVisible}
                onClick={() => setSummaryVisible((p) => !p)}
                aria-label="Show/hide summary"
              >
                <SummaryIcon />
                <BtnLabel>Summary</BtnLabel>
              </ToggleBtn>

              {isCatalogEdit && editMode && (
                <ToggleBtn
                  $active={scopeVisible}
                  onClick={() => setScopeVisible((p) => !p)}
                  aria-label="Show/hide scope & deploy"
                >
                  <DeployIcon size={14} />
                  <BtnLabel>Scope</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={previewVisible}
                onClick={() => setPreviewVisible((p) => !p)}
                aria-label="Show/hide preview"
              >
                <PreviewIcon />
                <BtnLabel>Preview</BtnLabel>
              </ToggleBtn>

              {isCatalogEdit && editMode && (
                <ToggleBtn
                  $active={editPanelVisible}
                  onClick={() => setEditPanelVisible((p) => !p)}
                  aria-label="Show/hide edit content"
                >
                  <EditIcon size={14} />
                  <BtnLabel>Content</BtnLabel>
                </ToggleBtn>
              )}

              <ToggleBtn
                $active={codeOpen && !codePanel.snapped}
                onClick={() => { if (codePanel.snapped) { codePanel.restore(); } else { setCodeOpen((p) => !p); } }}
                aria-label="Toggle code panel"
              >
                <CodeBracketsIcon />
                <BtnLabel>Code</BtnLabel>
              </ToggleBtn>
              </>)}

              <Spacer />

              {mode === "main" ? (
                <Tooltip label="Open in new window" accent={TT_ACCENT}>
                  <SandboxCtrlBtn
                    onClick={() => {
                      const w = window.screen.width * 0.8;
                      const h = window.screen.height * 0.85;
                      const left = (window.screen.width - w) / 2;
                      const top = (window.screen.height - h) / 2;
                      window.open("/dashboard/sandbox?popout=1", "tgv-sandbox-popout", `width=${w},height=${h},left=${left},top=${top}`);
                    }}
                  >
                    ⧉
                  </SandboxCtrlBtn>
                </Tooltip>
              ) : (
                <Tooltip label="Return to main window" accent={TT_ACCENT}>
                  <SandboxCtrlBtn onClick={() => window.close()}>
                    <ReturnToMainGlyph />
                  </SandboxCtrlBtn>
                </Tooltip>
              )}
              <Tooltip label={fullscreen ? "Exit fullscreen" : "Fullscreen"} accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={() => setFullscreen((p) => !p)}>
                  {fullscreen ? "⊡" : "⊞"}
                </SandboxCtrlBtn>
              </Tooltip>
              <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={onClose}>✕</SandboxCtrlBtn>
              </Tooltip>
            </WideControls>

            <NarrowControls>
              {labView === "components" && (
              <MenuDdmWrap ref={toolbarMenuRef}>
                <Tooltip label="Toolbar menu" accent={TT_ACCENT}>
                  <SandboxCtrlBtn
                    onClick={() => setToolbarMenuOpen((v) => !v)}
                    aria-expanded={toolbarMenuOpen}
                    aria-haspopup="menu"
                  >
                    <MenuIcon />
                  </SandboxCtrlBtn>
                </Tooltip>
                {toolbarMenuOpen && (
                  <MenuDdmPanel role="menu">
                    {canEdit && (
                      <MenuDdmItem
                        $active={editMode}
                        $color={GOLD_RGB}
                        onClick={() => {
                          if (editMode) { setEditMode(false); drafts.closeDraft(); }
                          else { handleEnterEditMode(); }
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <PencilIcon />
                        <span>{editMode ? "Exit Edit" : "Edit Mode"}</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={fsOpen && !sidebar.snapped}
                      onClick={() => {
                        if (sidebar.snapped) { sidebar.restore(); } else { setFsOpen((p) => !p); }
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <FolderIcon />
                      <span>Files</span>
                    </MenuDdmItem>
                    <MenuDdmItem
                      $active={summaryVisible}
                      onClick={() => {
                        setSummaryVisible((p) => !p);
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <SummaryIcon />
                      <span>Summary</span>
                    </MenuDdmItem>
                    {isCatalogEdit && editMode && (
                      <MenuDdmItem
                        $active={scopeVisible}
                        onClick={() => {
                          setScopeVisible((p) => !p);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <DeployIcon size={14} />
                        <span>Scope &amp; Deploy</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={previewVisible}
                      onClick={() => {
                        setPreviewVisible((p) => !p);
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <PreviewIcon />
                      <span>Preview</span>
                    </MenuDdmItem>
                    {isCatalogEdit && editMode && (
                      <MenuDdmItem
                        $active={editPanelVisible}
                        onClick={() => {
                          setEditPanelVisible((p) => !p);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <EditIcon size={14} />
                        <span>Edit content</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={codeOpen && !codePanel.snapped}
                      onClick={() => {
                        if (codePanel.snapped) { codePanel.restore(); } else { setCodeOpen((p) => !p); }
                        setToolbarMenuOpen(false);
                      }}
                    >
                      <CodeBracketsIcon />
                      <span>Code</span>
                    </MenuDdmItem>
                    {mode === "main" ? (
                      <MenuDdmItem
                        onClick={() => {
                          const w = window.screen.width * 0.8;
                          const h = window.screen.height * 0.85;
                          const left = (window.screen.width - w) / 2;
                          const top = (window.screen.height - h) / 2;
                          window.open("/dashboard/sandbox?popout=1", "tgv-sandbox-popout", `width=${w},height=${h},left=${left},top=${top}`);
                          setToolbarMenuOpen(false);
                        }}
                      >
                        <span aria-hidden="true">⧉</span>
                        <span>Open in new window</span>
                      </MenuDdmItem>
                    ) : (
                      <MenuDdmItem onClick={() => { window.close(); setToolbarMenuOpen(false); }}>
                        <ReturnToMainGlyph />
                        <span>Return to main</span>
                      </MenuDdmItem>
                    )}
                    <MenuDdmItem
                      $active={fullscreen}
                      onClick={() => { setFullscreen((p) => !p); setToolbarMenuOpen(false); }}
                    >
                      <span aria-hidden="true">{fullscreen ? "⊡" : "⊞"}</span>
                      <span>{fullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
                    </MenuDdmItem>
                  </MenuDdmPanel>
                )}
              </MenuDdmWrap>
              )}

              <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                <SandboxCtrlBtn onClick={onClose}>✕</SandboxCtrlBtn>
              </Tooltip>
            </NarrowControls>
          </HeaderRight>
        </Header>

        {/* Edit-mode toolbar moved into the center column (below the header, right of
            the files panel, above Summary/Preview) — see CenterPane below. */}

        <Body ref={bodyRef}>
          {labView === "templates" && (
            <TemplateDrawer
              templates={pageTemplates.map((t) => ({
                templateId: t.templateId,
                label: t.label,
                category: t.category,
                status: t.status,
              }))}
              loading={pageTemplatesLoading}
              error={pageTemplatesError}
              activeId={activeTemplateId}
              onSelect={(id) => {
                setActiveKey("");
                setComposerId(null);
                setActiveTemplateId(id);
                setDeployTemplateError(null);
              }}
              onCategoryChanged={() => setTemplatesReloadKey((k) => k + 1)}
              headerSlot={atomHeaderSlot}
            />
          )}
          {labView === "atoms" && (
            <AtomLabView headerSlot={atomHeaderSlot} initialKey={pendingAtomKey} />
          )}
          {/* SVG Lab, embedded: same component as the standalone modal, minus
              its overlay/header chrome (the Sandbox header owns those).
              "Apply to atom" saves the SVG as a variant, writes it onto that
              atom's spec, then flips to the Atom Library on that atom — the
              lab remounts and hydrates the new spec from the server. */}
          {labView === "svg" && (
            <SvgLabEmbedded
              onClose={onClose}
              embedded
              atomTargets={ATOMS.map((a) => ({ key: a.key, label: a.name, group: a.group }))}
              onApplyToAtom={async (atomKey, variantId) => {
                await applyVariantToAtom(atomKey, variantId);
                setPendingAtomKey(atomKey);
                setLabView("atoms");
              }}
            />
          )}
          {labView === "components" && fsOpen && !sidebar.snapped && (
            <FileSidebar $w={sidebar.width}>
              {COMPONENT_CATEGORIES.map((cat) => {
                const open = catOpen[cat] ?? true;
                const items = grouped[cat];
                return (
                  <FileGroup key={cat}>
                    <AddmHeader
                      $open={open}
                      aria-expanded={open}
                      onClick={() => setCatOpen((prev) => ({ ...prev, [cat]: !open }))}
                    >
                      <AddmLabel>{cat}</AddmLabel>
                      <AddmCount>{items.length}</AddmCount>
                      <AddmToggle open={open} />
                    </AddmHeader>
                    <AddmBody $open={open}>
                      <FileItemsWrap>
                        {items.map((e) => (
                          <FileEntry
                            key={e.key}
                            entry={e}
                            active={activeKey === e.key}
                            isNew={newKeys.has(e.key)}
                            onClick={() => {
                              setActiveTemplateId(null);
                              setComposerId(null);
                              setActiveKey(e.key);
                            }}
                            onSeen={markSeen}
                          />
                        ))}
                      </FileItemsWrap>
                    </AddmBody>
                  </FileGroup>
                );
              })}
              {/* Composed components — groups of atoms built in the Composer.
                  The composition law's payoff: components you assemble, not files
                  you write. Canon: ~/.claude/vocabulary/ComponentComposer.md */}
              <FileGroup>
                <AddmHeader
                  $open={savedOpen}
                  aria-expanded={savedOpen}
                  onClick={() => setSavedOpen((v) => !v)}
                >
                  <AddmLabel>Composed</AddmLabel>
                  <AddmCount>{savedComponents.length}</AddmCount>
                  <AddmToggle open={savedOpen} />
                </AddmHeader>
                <AddmBody $open={savedOpen}>
                  <FileItemsWrap>
                    {savedComponents.map((c) => (
                      <FileItem
                        key={c.id}
                        $active={composerId === c.id}
                        onClick={() => {
                          setActiveKey("");
                          setActiveTemplateId(null);
                          setComposerId(c.id);
                        }}
                      >
                        <FileItemRow>
                          <FileItemLabel>{c.name}</FileItemLabel>
                          <FileItemSub $active={composerId === c.id}>
                            {c.nodes.length} atom{c.nodes.length === 1 ? "" : "s"}
                          </FileItemSub>
                        </FileItemRow>
                      </FileItem>
                    ))}
                    <NewComponentBtn
                      onClick={() => {
                        setActiveKey("");
                        setActiveTemplateId(null);
                        setComposerId("");
                      }}
                    >
                      + New component
                    </NewComponentBtn>
                  </FileItemsWrap>
                </AddmBody>
              </FileGroup>
              {/* Page Templates moved OUT of this column (Gio 2026-08-02) — templates
                  are their own pill now, with their own category drawer. */}
            </FileSidebar>
          )}
          {labView === "components" && fsOpen && !sidebar.snapped && (
            <ResizeHandle
              $dragging={sidebar.dragging}
              $edit={editMode}
              $pairedSide="right"
              onPointerDown={sidebar.onPointerDown}
            >
              <DTogGrip />
            </ResizeHandle>
          )}
          {labView === "components" && fsOpen && sidebar.snapped && (
            <Tooltip label="Expand files panel" accent={TT_ACCENT}>
              <FilesRail onClick={sidebar.restore} aria-label="Expand files panel">
                <FilesRailGlyph>›</FilesRailGlyph>
                <FilesRailLabel>Files</FilesRailLabel>
              </FilesRail>
            </Tooltip>
          )}

          {labView === "components" && composerId !== null && (
            <ComponentComposer
              docId={composerId || null}
              onSaved={(d) => {
                loadSavedComponents();
                setComposerId(d.id);
              }}
              onClose={() => setComposerId(null)}
            />
          )}
          {((labView === "components" && composerId === null &&
            (active || activeTemplate || (canEdit && editMode))) ||
            (labView === "templates" && activeTemplate)) && (
          <CenterPane>
            {canEdit && editMode && (
              <SandboxEditToolbar
                active={drafts.active}
                autoSave={autoSave}
                setAutoSave={setAutoSave}
                onSave={handleManualSave}
                onUndo={drafts.undo}
                onRedo={drafts.redo}
                canUndo={drafts.canUndo}
                canRedo={drafts.canRedo}
                onResetToDeployed={drafts.resetToDeployed}
                isSaved={isSaved}
                componentKey={activeKey}
                onSelectKey={(k) => { setActiveTemplateId(null); setActiveKey(k); }}
                projects={projects}
                onDeploy={handleDeploy}
              />
            )}
            {activeTemplate ? (
              <TemplatePreview
                template={activeTemplate}
                onDeploy={surface === "workshop" ? handleDeployTemplate : undefined}
                deploying={deployingTemplateId === activeTemplate.templateId}
                deployError={
                  deployingTemplateId === activeTemplate.templateId
                    ? null
                    : deployTemplateError
                }
                onSave={surface === "workshop" ? handleSaveTemplate : undefined}
                saving={savingTemplateId === activeTemplate.templateId}
                saveError={
                  savingTemplateId === activeTemplate.templateId
                    ? null
                    : saveTemplateError &&
                      activeTemplate.templateId === activeTemplateId
                    ? saveTemplateError
                    : null
                }
                deployResult={lastDeployResult[activeTemplate.templateId]}
                onRevert={surface === "workshop" ? handleRevertTemplate : undefined}
                reverting={revertingTemplateId === activeTemplate.templateId}
                revertError={
                  revertingTemplateId === activeTemplate.templateId
                    ? null
                    : revertTemplateError
                }
              />
            ) : active ? (
              <>
                {summaryVisible && (
                <SummaryBar>
                  <SummaryToggle
                    onClick={() => setSummaryOpen((p) => !p)}
                    aria-pressed={summaryOpen}
                    aria-label={summaryOpen ? "Collapse summary" : "Expand summary"}
                  >
                    <SummaryTopRow>
                      <SectionIcon><SummaryIcon /></SectionIcon>
                      <SummaryLabel>Summary</SummaryLabel>
                      <Spacer />
                      <AddmToggle open={summaryOpen} />
                    </SummaryTopRow>
                    <SummaryKeyRow>
                      <SummaryKey>
                        {active.key.length > 5 ? (
                          active.name
                        ) : (
                          <>
                            <SummaryKeyAcronym>{active.key}</SummaryKeyAcronym>
                            {active.name}
                          </>
                        )}
                      </SummaryKey>
                    </SummaryKeyRow>
                  </SummaryToggle>
                  {summaryOpen && (
                    <SummaryBody>
                      <SummaryText>{active.summary}</SummaryText>
                      <div>
                        <UsageLabel>Usage</UsageLabel>
                        <UsageText>{active.usage}</UsageText>
                      </div>
                    </SummaryBody>
                  )}
                </SummaryBar>
                )}

                {activeKey.startsWith("catalog:") && canEdit && editMode ? (
                  // Catalog block in edit mode → the DATA editor. Mounted FLAT at the
                  // CenterPane level so its sections (Scope & Deploy / Preview / Edit)
                  // are top-level toggleable siblings of Summary — never nested inside
                  // the Preview section. The header Preview button shows/hides the
                  // editor's own Preview section (showPreview).
                  <CatalogEditorMount>
                    <CatalogBlockEditor
                      catalogId={activeKey.slice("catalog:".length)}
                      showPreview={previewVisible}
                      showScope={scopeVisible}
                      showEdit={editPanelVisible}
                    />
                  </CatalogEditorMount>
                ) : (
                previewVisible && (
                <PreviewSection $open={previewOpen}>
                  <SectionHeaderBtn
                    onClick={() => setPreviewOpen((p) => !p)}
                    aria-pressed={previewOpen}
                    aria-label={previewOpen ? "Collapse preview" : "Expand preview"}
                  >
                    <SectionIcon><PreviewIcon /></SectionIcon>
                    <SectionLabel>Preview</SectionLabel>
                    <Spacer />
                    <AddmToggle open={previewOpen} />
                  </SectionHeaderBtn>
                  {previewOpen && (
                    <Viewport>
                      <DemoArea>
                        <DemoWrap>
                          {Demo && <Demo />}
                        </DemoWrap>
                      </DemoArea>
                      {canEdit && editMode && active && (
                        <ClaudeWrap>
                          <SandboxClaudeDrawer
                            componentKey={activeKey}
                            currentCode={editorCode}
                            onCodeUpdate={(code) => handleCodeChange(code)}
                            onDeploy={(targets) => handleDeploy({ targets: targets[0] === "all" ? undefined : targets })}
                          />
                        </ClaudeWrap>
                      )}
                    </Viewport>
                  )}
                </PreviewSection>
                )
                )}
              </>
            ) : (
              <EmptyCenter>Select a component.</EmptyCenter>
            )}
          </CenterPane>
          )}

          {labView === "components" && codeOpen && active && !codePanel.snapped && (
            <ResizeHandle
              $dragging={codePanel.dragging}
              $edit={editMode}
              onPointerDown={codePanel.onPointerDown}
            >
              <DTogGrip />
            </ResizeHandle>
          )}
          {labView === "components" && codeOpen && codePanel.snapped && (
            <Tooltip label="Restore code panel" accent={TT_ACCENT}>
              <DrawerTab $side="right" onClick={codePanel.restore}>
                <ExpandIcon side="right" />
              </DrawerTab>
            </Tooltip>
          )}
          {labView === "components" && codeOpen && active && !codePanel.snapped && (
            <CodePane $w={codePanel.width}>
              <CodeHeader>
                <CodeLabel $edit={editMode}>Code</CodeLabel>
                <CodeTag>{active.key}{codeTab === "style" ? ".styled.ts" : ".tsx"}</CodeTag>
                <Spacer />
                {codeTab === "style" && <AutoSavedFlash $visible={autoSavedFlash}>auto-saved</AutoSavedFlash>}
                <Tooltip label="Restore canonical / deployed code" accent={TT_ACCENT}>
                  <PanelActionBtn
                    $variant="ghost"
                    onClick={() => { if (codeTab === "style") { setLiveStyle(null); setStyleLoading(true); fetch(`/api/sandbox/styles?path=${encodeURIComponent(active.stylePath ?? "")}`).then(r => r.json()).then(d => { setLiveStyle(d.styles ?? ""); setStyleDirty(false); }).finally(() => setStyleLoading(false)); } else if (editMode) { drafts.resetToDeployed(); } else { setCodeDraft(active.code); } }}
                  >
                    Reset
                  </PanelActionBtn>
                </Tooltip>
              </CodeHeader>
              {active.stylePath && (
                <CodeTabBar>
                  <CodeTabBtn $active={codeTab === "component"} onClick={() => setCodeTab("component")}>
                    Component
                  </CodeTabBtn>
                  <CodeTabBtn $active={codeTab === "style"} onClick={() => setCodeTab("style")}>
                    Styles
                  </CodeTabBtn>
                </CodeTabBar>
              )}
              <CodeEditorWrap>
                {searchOpen && (
                  <SearchBar>
                    <SearchInput
                      ref={searchInputRef}
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setSearchIdx(0); }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") { e.stopPropagation(); setSearchOpen(false); setSearchQuery(""); codeEditorRef.current?.focus(); }
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (searchMatches.length === 0) return;
                          const next = e.shiftKey
                            ? (safeSearchIdx - 1 + searchMatches.length) % searchMatches.length
                            : (safeSearchIdx + 1) % searchMatches.length;
                          setSearchIdx(next);
                          jumpToMatch(next);
                        }
                      }}
                      placeholder="Find…"
                      spellCheck={false}
                    />
                    <Tooltip label="Match case" accent={TT_ACCENT}>
                      <SearchCaseBtn
                        $active={searchCase}
                        onClick={() => setSearchCase((v) => !v)}
                      >Aa</SearchCaseBtn>
                    </Tooltip>
                    <SearchCount>
                      {searchMatches.length > 0 ? `${safeSearchIdx + 1}/${searchMatches.length}` : searchQuery ? "0" : ""}
                    </SearchCount>
                    <Tooltip label="Previous (Shift+Enter)" accent={TT_ACCENT}>
                      <SearchNavBtn
                        disabled={searchMatches.length === 0}
                        onClick={() => { const p = (safeSearchIdx - 1 + searchMatches.length) % searchMatches.length; setSearchIdx(p); jumpToMatch(p); }}
                      >▲</SearchNavBtn>
                    </Tooltip>
                    <Tooltip label="Next (Enter)" accent={TT_ACCENT}>
                      <SearchNavBtn
                        disabled={searchMatches.length === 0}
                        onClick={() => { const n = (safeSearchIdx + 1) % searchMatches.length; setSearchIdx(n); jumpToMatch(n); }}
                      >▼</SearchNavBtn>
                    </Tooltip>
                    <Tooltip label="Close (Esc)" accent={TT_ACCENT}>
                      <SearchCloseBtn onClick={() => { setSearchOpen(false); setSearchQuery(""); codeEditorRef.current?.focus(); }}>✕</SearchCloseBtn>
                    </Tooltip>
                  </SearchBar>
                )}
                <CodeEditor
                  ref={codeEditorRef}
                  value={codeTab === "style" ? (liveStyle ?? "// Loading...") : editorCode}
                  onChange={(e) => { if (codeTab === "style") { setLiveStyle(e.target.value); setStyleDirty(true); } else { handleCodeChange(e.target.value); } }}
                  spellCheck={false}
                />
              </CodeEditorWrap>
              <CodeFooter>
                {codeTab === "style" ? (
                  <StyleFooterRow>
                    <span>{active.stylePath}</span>
                    <Spacer />
                    <span>{styleLoading ? "loading…" : "synced"}</span>
                  </StyleFooterRow>
                ) : editMode && drafts.active
                  ? `Draft #${drafts.active.number} · ${isSaved ? "saved" : "unsaved"} · auto-save ${autoSave ? "on" : "off"}`
                  : "Edits reset on file switch · not saved"}
              </CodeFooter>
            </CodePane>
          )}
          {mode === "main" && popoutActive && (
            <Blackout>
              <BlackoutMsg>Currently working in pop-out window</BlackoutMsg>
              <BlackoutSub>
                Your work is live in the other window. Close the pop-out to
                continue here.
              </BlackoutSub>
              <BlackoutCloseBtn type="button" onClick={requestPopoutClose}>
                Close pop-out
              </BlackoutCloseBtn>
            </Blackout>
          )}
        </Body>
      </Modal>
    </>
  );
}
