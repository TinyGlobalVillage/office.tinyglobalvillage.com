"use client";

// PaintLooksPanel — Modules → Paint & Looks (t338 P6, the Office surface for Paint Mode).
//
// Four tabs, each addressable as ?tab= (and the tenant as ?site=) so a link names what's on screen:
//   • Tenants — read-only: pick a site, see every painted element in BOTH scopes (instance paint inside its
//     pages, default paint on its block-default overlays) with a live chip, its schema version, and its own
//     saved Looks. Office views villagers' paint; it never edits it (Gio 2026-07-06).
//   • Looks   — the platform Look library: built-ins (code, read-only) + platform Looks. Super-admins create,
//     edit (the real PaintInspector) and delete; every write is validated server-side and audited.
//   • Sync    — the paint schema migration (stale blobs per scope → migrate to the current version) and the
//     component-version snapshot sync the reconcile engine diffs against.
//   • Audit   — the governance trail (Look CRUD, migrations, version syncs) from admin_audit_log.

import { useCallback, useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import PillBar from "@tgv/module-component-library/components/ui/PillBar";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { Painted } from "@tgv/module-page-editor/editor/paint/Painted";
import { PaintInspector } from "@tgv/module-page-editor/editor/paint/PaintInspector";
import { BUILTIN_PRESETS, type PaintPreset } from "@tgv/module-page-editor/editor/paint/presets";
import { DEFAULT_PAINT, type StyleSchema } from "@tgv/module-page-editor/editor/paint/styleSchema";
import ComponentVersionsSyncButton from "../sandbox/ComponentVersionsSyncButton";
import { colors, rgb } from "../../theme";

type Tab = "tenants" | "looks" | "sync" | "audit";
const TABS: Tab[] = ["tenants", "looks", "sync", "audit"];

type Site = { site: string; name: string | null; pages: number; painted: number; looks: number };
type Item = {
  scope: "instance" | "default";
  where: string;
  lang: string;
  mode: string;
  draftOwner: string | null;
  sectionId: string | null;
  sectionType: string | null;
  path: string;
  schemaVersion: number | null;
  needsMigration: boolean;
  paint: StyleSchema;
};
type SyncStatus = {
  currentVersion: number;
  instance: { rows: number; stale: number };
  defaults: { rows: number; stale: number };
  looks: { rows: number; stale: number };
};
type AuditRow = { id: string; at: string; action: string; target: string | null; actor: string | null; note: string | null; after: unknown };

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { cache: "no-store", credentials: "include", ...init });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j || j.ok === false) throw new Error(j?.error || `HTTP ${r.status}`);
  return j as T;
}

function setQuery(patch: Record<string, string | null>) {
  try {
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    }
    window.history.replaceState({}, "", url);
  } catch {
    /* best-effort */
  }
}

/** A painted chip. Pointer events off: a painted link must not navigate away from Office. */
function Chip({ paint, label = "Aa" }: { paint: StyleSchema; label?: string }) {
  return (
    <ChipStage aria-hidden>
      <Painted paint={paint} as="div" style={{ padding: "8px 16px", fontSize: 13, fontWeight: 700, pointerEvents: "none" }}>
        {label}
      </Painted>
    </ChipStage>
  );
}

const slugOf = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export default function PaintLooksPanel() {
  // Mounted client-only (next/dynamic ssr:false), so the address bar is readable at first render.
  const [tab, setTabState] = useState<Tab>(() => {
    const raw = new URLSearchParams(window.location.search).get("tab");
    return raw && (TABS as string[]).includes(raw) ? (raw as Tab) : "tenants";
  });
  const [role, setRole] = useState<"admin" | "superadmin" | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const setTab = useCallback((t: Tab) => {
    setTabState(t);
    setErr(null);
    setQuery({ tab: t === "tenants" ? null : t, site: t === "tenants" ? new URLSearchParams(window.location.search).get("site") : null });
  }, []);

  return (
    <Wrap>
      <PillBar
        accent={rgb.violet}
        ariaLabel="Paint & Looks"
        active={tab}
        onChange={(k: string) => setTab(k as Tab)}
        segments={[
          { key: "tenants", label: "Tenants", tooltip: "Each site's paint" },
          { key: "looks", label: "Looks", tooltip: "Platform Look library" },
          { key: "sync", label: "Sync", tooltip: "Versions & migration" },
          { key: "audit", label: "Audit", tooltip: "Who changed what" },
        ]}
      />
      {err && <ErrorLine role="alert">{err}</ErrorLine>}
      {tab === "tenants" && <TenantsTab onRole={setRole} onError={setErr} />}
      {tab === "looks" && <LooksTab role={role} onRole={setRole} onError={setErr} />}
      {tab === "sync" && <SyncTab role={role} onRole={setRole} onError={setErr} />}
      {tab === "audit" && <AuditTab onError={setErr} />}
    </Wrap>
  );
}

type RoleProps = { onRole: (r: "admin" | "superadmin") => void; onError: (e: string | null) => void };

/** Sites list + role, shared by the tabs that need to know whether the caller is a super-admin. */
function useSites({ onRole, onError }: RoleProps) {
  const [sites, setSites] = useState<Site[] | null>(null);
  useEffect(() => {
    getJson<{ sites: Site[]; me: { role: "admin" | "superadmin" } }>("/api/admin/paint/sites")
      .then((j) => {
        setSites(j.sites);
        onRole(j.me.role);
      })
      .catch((e: Error) => {
        onError(e.message);
        setSites([]);
      });
  }, [onRole, onError]);
  return sites;
}

// ── Tenants ───────────────────────────────────────────────────────────────────

function TenantsTab(props: RoleProps) {
  const sites = useSites(props);
  const [site, setSiteState] = useState<string | null>(() => new URLSearchParams(window.location.search).get("site"));
  const [detail, setDetail] = useState<{ items: Item[]; looks: PaintPreset[]; truncated: boolean } | null>(null);
  const [filter, setFilter] = useState("");
  const { onError } = props;

  const pick = (s: string) => {
    if (s === site) return;
    setDetail(null);
    setSiteState(s);
    setQuery({ site: s });
  };
  useEffect(() => {
    if (!site) return;
    getJson<{ items: Item[]; looks: PaintPreset[]; truncated: boolean }>(`/api/admin/paint/sites?site=${encodeURIComponent(site)}`)
      .then(setDetail)
      .catch((e: Error) => onError(e.message));
  }, [site, onError]);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return (sites ?? []).filter((s) => !q || s.site.toLowerCase().includes(q) || (s.name ?? "").toLowerCase().includes(q));
  }, [sites, filter]);

  const groups = useMemo(() => {
    const m = new Map<string, Item[]>();
    for (const it of detail?.items ?? []) {
      const k = it.scope === "instance" ? `Page · /${it.where} · ${it.mode}${it.draftOwner ? " (a draft)" : ""} · ${it.lang}` : `Default · ${it.where} · ${it.mode}`;
      m.set(k, [...(m.get(k) ?? []), it]);
    }
    return [...m.entries()];
  }, [detail]);

  return (
    <Split>
      <SiteList aria-label="Sites">
        <Search placeholder="Find a site" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Find a site" />
        {sites === null && <Muted>Loading sites…</Muted>}
        {shown.map((s) => (
          <SiteRow key={s.site} type="button" data-active={s.site === site} onClick={() => pick(s.site)}>
            <strong>{s.name || s.site}</strong>
            <small>
              {s.site} · {s.painted} painted / {s.pages} pages{s.looks ? ` · ${s.looks} Looks` : ""}
            </small>
          </SiteRow>
        ))}
      </SiteList>
      <Detail>
        {!site && <Muted>Pick a site to see its paint. This view is read-only — villagers own their paint.</Muted>}
        {site && !detail && <Muted>Loading {site}…</Muted>}
        {site && detail && (
          <>
            <SectionTitle>Painted elements</SectionTitle>
            {groups.length === 0 && <Muted>Nothing painted on {site} yet.</Muted>}
            {groups.map(([label, items]) => (
              <Group key={label}>
                <GroupLabel>{label}</GroupLabel>
                <ItemGrid>
                  {items.map((it, i) => (
                    <ItemCard key={`${it.path}-${i}`} data-stale={it.needsMigration}>
                      <Chip paint={it.paint} />
                      <ItemMeta>
                        <strong>{it.sectionType ?? "element"}</strong>
                        <code title={it.path}>{it.path}</code>
                        <span>
                          {it.scope === "instance" ? "instance" : "default"} · v{it.schemaVersion ?? "?"}
                          {it.needsMigration ? " · needs migration" : ""}
                        </span>
                      </ItemMeta>
                    </ItemCard>
                  ))}
                </ItemGrid>
              </Group>
            ))}
            {detail.truncated && <Muted>Showing the first 400 painted elements.</Muted>}
            <SectionTitle>{site}&apos;s Looks</SectionTitle>
            {detail.looks.length === 0 ? (
              <Muted>No saved Looks.</Muted>
            ) : (
              <ItemGrid>
                {detail.looks.map((l) => (
                  <ItemCard key={l.id}>
                    <Chip paint={l.schema} />
                    <ItemMeta>
                      <strong>{l.name}</strong>
                      <code>{l.id}</code>
                    </ItemMeta>
                  </ItemCard>
                ))}
              </ItemGrid>
            )}
          </>
        )}
      </Detail>
    </Split>
  );
}

// ── Looks ─────────────────────────────────────────────────────────────────────

type Draft = { id: string; name: string; schema: StyleSchema; isNew: boolean };

function LooksTab({ role, ...props }: RoleProps & { role: "admin" | "superadmin" | null }) {
  useSites(props); // resolves the caller's role when this tab is opened first
  const { onError } = props;
  const [looks, setLooks] = useState<PaintPreset[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const canEdit = role === "superadmin";

  const load = useCallback(() => {
    getJson<{ looks: PaintPreset[] }>("/api/admin/paint/looks")
      .then((j) => setLooks(j.looks))
      .catch((e: Error) => onError(e.message));
  }, [onError]);
  useEffect(load, [load]);

  const save = async () => {
    if (!draft) return;
    const id = draft.isNew ? slugOf(draft.id || draft.name) : draft.id;
    if (!id || !draft.name.trim()) return onError("Name the Look first.");
    if (draft.isNew && (looks ?? []).some((l) => l.id === id)) return onError(`A Look called “${id}” already exists.`);
    setBusy(true);
    onError(null);
    try {
      await getJson("/api/admin/paint/looks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name: draft.name.trim(), schema: draft.schema }),
      });
      setDraft(null);
      load();
    } catch (e) {
      onError(e instanceof Error ? e.message : "That didn't save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (l: PaintPreset) => {
    if (!window.confirm(`Delete the platform Look “${l.name}”? Elements already painted with it keep their paint.`)) return;
    setBusy(true);
    onError(null);
    try {
      await getJson(`/api/admin/paint/looks?id=${encodeURIComponent(l.id)}`, { method: "DELETE" });
      if (draft?.id === l.id) setDraft(null);
      load();
    } catch (e) {
      onError(e instanceof Error ? e.message : "That didn't delete.");
    } finally {
      setBusy(false);
    }
  };

  const startFrom = (base: StyleSchema, name: string) =>
    setDraft({ id: "", name, schema: JSON.parse(JSON.stringify(base)) as StyleSchema, isNew: true });

  return (
    <>
      <Hint>
        Built-in Looks ship with the editor. Platform Looks show up in every tenant&apos;s Look Library.
        {canEdit ? " Start from any Look, tune it, and save." : " Only a super-admin can change platform Looks."}
      </Hint>
      {canEdit && !draft && (
        <Row>
          <NeonButton strong onClick={() => startFrom(DEFAULT_PAINT, "New Look")}>New Look</NeonButton>
        </Row>
      )}
      {draft && (
        <Editor>
          <EditorSide>
            <Label>
              Name
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={80} />
            </Label>
            {draft.isNew && (
              <Label>
                Id
                <Input
                  value={draft.id}
                  placeholder={slugOf(draft.name) || "my-look"}
                  onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                  maxLength={80}
                />
              </Label>
            )}
            <Preview>
              <Chip paint={draft.schema} label={draft.name || "Look"} />
            </Preview>
            <Row>
              <NeonButton strong disabled={busy} onClick={() => void save()}>{busy ? "Saving…" : "Save Look"}</NeonButton>
              <NeonButton disabled={busy} onClick={() => setDraft(null)}>Cancel</NeonButton>
            </Row>
          </EditorSide>
          <InspectorBox>
            <PaintInspector value={draft.schema} onChange={(next) => setDraft({ ...draft, schema: next })} label={draft.name} />
          </InspectorBox>
        </Editor>
      )}
      <SectionTitle>Platform Looks</SectionTitle>
      {looks === null && <Muted>Loading…</Muted>}
      {looks?.length === 0 && <Muted>No platform Looks yet.</Muted>}
      <ItemGrid>
        {(looks ?? []).map((l) => (
          <ItemCard key={l.id}>
            <Chip paint={l.schema} />
            <ItemMeta>
              <strong>{l.name}</strong>
              <code>{l.id}</code>
            </ItemMeta>
            {canEdit && (
              <CardActions>
                <NeonButton onClick={() => setDraft({ id: l.id, name: l.name, schema: l.schema, isNew: false })}>Edit</NeonButton>
                <NeonButton tone="danger" disabled={busy} onClick={() => void remove(l)}>Delete</NeonButton>
              </CardActions>
            )}
          </ItemCard>
        ))}
      </ItemGrid>
      <SectionTitle>Built-in</SectionTitle>
      <ItemGrid>
        {BUILTIN_PRESETS.map((l) => (
          <ItemCard key={l.id}>
            <Chip paint={l.schema} />
            <ItemMeta>
              <strong>{l.name}</strong>
              <code>{l.id}</code>
            </ItemMeta>
            {canEdit && (
              <CardActions>
                <NeonButton onClick={() => startFrom(l.schema, `${l.name} copy`)}>Copy</NeonButton>
              </CardActions>
            )}
          </ItemCard>
        ))}
      </ItemGrid>
    </>
  );
}

// ── Sync ──────────────────────────────────────────────────────────────────────

function SyncTab({ role, ...props }: RoleProps & { role: "admin" | "superadmin" | null }) {
  useSites(props);
  const { onError } = props;
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const load = useCallback(() => {
    getJson<{ status: SyncStatus }>("/api/admin/paint/sync")
      .then((j) => setStatus(j.status))
      .catch((e: Error) => onError(e.message));
  }, [onError]);
  useEffect(load, [load]);

  const stale = status ? status.instance.stale + status.defaults.stale + status.looks.stale : 0;
  const run = async () => {
    setBusy(true);
    onError(null);
    try {
      const j = await getJson<{ migrated: { pages: number; defaults: number; looks: number }; status: SyncStatus }>("/api/admin/paint/sync", { method: "POST" });
      setStatus(j.status);
      setDone(`Migrated ${j.migrated.pages} pages, ${j.migrated.defaults} defaults, ${j.migrated.looks} Looks.`);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Migration failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SectionTitle>Paint schema {status ? `· v${status.currentVersion}` : ""}</SectionTitle>
      <Hint>
        When the paint schema changes, every stored blob is migrated forward — paint migrates, it is never wiped.
        Up-to-date rows are left alone.
      </Hint>
      {status && (
        <Stats>
          <Stat><b>{status.instance.stale}</b> stale<small>on {status.instance.rows} painted pages</small></Stat>
          <Stat><b>{status.defaults.stale}</b> stale<small>on {status.defaults.rows} default overlays</small></Stat>
          <Stat><b>{status.looks.stale}</b> stale<small>of {status.looks.rows} saved Looks</small></Stat>
        </Stats>
      )}
      <Row>
        <NeonButton strong disabled={busy || !status || stale === 0 || role !== "superadmin"} onClick={() => void run()}>
          {busy ? "Migrating…" : stale === 0 ? "All up to date" : `Migrate ${stale} to v${status?.currentVersion}`}
        </NeonButton>
        {role !== "superadmin" && stale > 0 && <Muted>A super-admin runs the migration.</Muted>}
        {done && <Muted>{done}</Muted>}
      </Row>
      <SectionTitle>Component versions</SectionTitle>
      <Hint>
        Snapshots every catalog block&apos;s current shape and defaults, so a tenant&apos;s customised block can be
        re-laid onto the next version. Run it before bumping a component&apos;s version.
      </Hint>
      <Row>
        <ComponentVersionsSyncButton />
      </Row>
    </>
  );
}

// ── Audit ─────────────────────────────────────────────────────────────────────

const ACTION_LABEL: Record<string, string> = {
  "paint.look.create": "Created a Look",
  "paint.look.update": "Changed a Look",
  "paint.look.delete": "Deleted a Look",
  "paint.migrate": "Migrated paint",
  "component-versions.sync": "Synced component versions",
};

function AuditTab({ onError }: { onError: (e: string | null) => void }) {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  useEffect(() => {
    getJson<{ rows: AuditRow[] }>("/api/admin/paint/audit")
      .then((j) => setRows(j.rows))
      .catch((e: Error) => {
        onError(e.message);
        setRows([]);
      });
  }, [onError]);
  return (
    <>
      {rows === null && <Muted>Loading…</Muted>}
      {rows?.length === 0 && <Muted>Nothing logged yet.</Muted>}
      <Feed>
        {(rows ?? []).map((r) => (
          <FeedRow key={r.id}>
            <time dateTime={r.at}>{new Date(r.at).toLocaleString()}</time>
            <strong>{ACTION_LABEL[r.action] ?? r.action}</strong>
            {r.target && <code>{r.target}</code>}
            <span>{r.actor ?? "unknown"}</span>
          </FeedRow>
        ))}
      </Feed>
    </>
  );
}

// ── Styled ────────────────────────────────────────────────────────────────────

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;
const ErrorLine = styled.div`
  color: ${colors.red};
  font-size: 0.8rem;
`;
const Muted = styled.div`
  color: var(--t-textFaint);
  font-size: 0.8rem;
`;
const Hint = styled.p`
  margin: 0;
  color: var(--t-textMuted);
  font-size: 0.8rem;
  line-height: 1.5;
`;
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
`;
const SectionTitle = styled.h3`
  margin: 0.5rem 0 0;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${colors.violet};
`;
const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) 1fr;
  gap: 1rem;
  align-items: start;
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
const SiteList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  max-height: 70vh;
  overflow: auto;
`;
const Search = styled.input`
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font: inherit;
  font-size: 0.8rem;
`;
const SiteRow = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  padding: 0.5rem 0.65rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(${rgb.violet}, 0.2);
  background: rgba(${rgb.violet}, 0.03);
  color: var(--t-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  strong {
    font-size: 0.82rem;
  }
  small {
    font-size: 0.68rem;
    color: var(--t-textFaint);
  }
  &[data-active="true"] {
    border-color: rgba(${rgb.violet}, 0.7);
    background: rgba(${rgb.violet}, 0.12);
  }
`;
const Detail = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;
`;
const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;
const GroupLabel = styled.div`
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;
const ItemGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 0.6rem;
`;
const ItemCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.6rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(${rgb.violet}, 0.25);
  background: rgba(${rgb.violet}, 0.04);
  min-width: 0;
  &[data-stale="true"] {
    border-color: rgba(${rgb.gold}, 0.6);
  }
`;
const ChipStage = styled.div`
  display: grid;
  place-items: center;
  min-height: 4.5rem;
  border-radius: 0.45rem;
  background: var(--t-bg);
  overflow: hidden;
`;
const ItemMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  font-size: 0.7rem;
  color: var(--t-textFaint);
  min-width: 0;
  strong {
    font-size: 0.8rem;
    color: var(--t-text);
  }
  code {
    color: rgba(${rgb.violet}, 0.9);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
const CardActions = styled.div`
  display: flex;
  gap: 0.4rem;
`;
const Editor = styled.div`
  display: grid;
  grid-template-columns: minmax(14rem, 18rem) 1fr;
  gap: 1rem;
  padding: 0.85rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(${rgb.violet}, 0.35);
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
const EditorSide = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;
const InspectorBox = styled.div`
  min-width: 0;
  max-height: 70vh;
  overflow: auto;
`;
const Preview = styled.div`
  & > div {
    min-height: 7rem;
  }
`;
const Label = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.72rem;
  color: var(--t-textMuted);
`;
const Input = styled.input`
  padding: 0.45rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid var(--t-border);
  background: var(--t-inputBg);
  color: var(--t-text);
  font: inherit;
  font-size: 0.82rem;
`;
const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  gap: 0.6rem;
`;
const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(${rgb.violet}, 0.25);
  font-size: 0.75rem;
  color: var(--t-textMuted);
  b {
    font-size: 1.3rem;
    color: var(--t-text);
  }
  small {
    color: var(--t-textFaint);
  }
`;
const Feed = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`;
const FeedRow = styled.li`
  display: grid;
  grid-template-columns: 11rem 12rem minmax(0, 1fr) auto;
  gap: 0.6rem;
  align-items: baseline;
  padding: 0.45rem 0.6rem;
  border-radius: 0.45rem;
  background: rgba(${rgb.violet}, 0.04);
  font-size: 0.75rem;
  color: var(--t-textMuted);
  time {
    color: var(--t-textFaint);
  }
  strong {
    color: var(--t-text);
  }
  code {
    color: rgba(${rgb.violet}, 0.9);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;
