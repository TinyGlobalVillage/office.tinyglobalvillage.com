"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback, type ReactNode } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors, rgb } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { CopyIcon, EditIcon, EyeIcon, LinkIcon } from "../icons";
import { cleanLinkName, isValidLinkName } from "@/lib/template-link-name";
import { replaceTileUrl } from "@/app/lib/tileUrl";
import { QmbmTrigger, QmbmPopover, MenuBar, Pill, Search, NewBtn, DayList, AddmOuter, AddmOuterHeader, Caret, DayLabel, CountChip, AddmOuterBody, AddmInner, Star, FeaturedBadge, AddmInnerHeader, TimeSpan, TypeChip, SummaryText, EntryBody, MenuBox, MenuLabel, MenuItem, MenuItemLink, MenuSep, DialogScrim, Dialog, DialogTitle, LinkRow, LinkPrefix, LinkInput, Hint, ErrLine, DialogRow, Toast, Empty, FormCard, FormRow, FormLabel, FormInput, FormSelect, FormTextarea, FormActions, SaveBtn, CancelBtn } from "./RcsDiaryModal.styles";

export type EntryType = "log" | "decision" | "observation" | "learning" | "incident";
type FilterValue = "all" | EntryType;

interface DayHeadline {
  nn: string;
  slug: string;
  time: string;
  type: EntryType;
  title: string;
  summary: string;
  featured?: boolean;
  subtitle?: string;
  /** Featured-card accent (a theme colour name); default gold. */
  glow?: string;
  /** Share-link name: /diary/<link> opens this entry. */
  link?: string;
}

interface Day {
  date: string;
  count: number;
  headlines: DayHeadline[];
}

interface FullEntry {
  meta: { date?: string; time?: string; slug?: string; title?: string; type?: string; tags?: string[] };
  summary: string;
  body: string;
}

const TYPE_LABEL: Record<EntryType, string> = {
  log: "log",
  decision: "decision",
  observation: "observation",
  learning: "learning",
  incident: "incident",
};

function Qmbm({ content }: { content: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: "relative" }}>
      <QmbmTrigger
        type="button"
        aria-label="Diary entry scaffolding reference"
        onClick={() => setOpen((s) => !s)}
      >
        ?
      </QmbmTrigger>
      {open && (
        <QmbmPopover onClick={(e) => e.stopPropagation()}>
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(content || "Loading template…") }} />
        </QmbmPopover>
      )}
    </span>
  );
}

/* ── Markdown rendering (lightweight; mirrors Read Me's modal) ─────── */

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function renderMarkdown(md: string): string {
  const heading =
    (tag: string) =>
    (_m: string, t: string, id?: string) =>
      `<${tag} id="${id || slugify(t)}">${t}</${tag}>`;
  return md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    // Solution callout: :::fix ... ::: (no blank line inside the block)
    .replace(
      /^:::fix[ \t]*\n([\s\S]*?)\n:::[ \t]*$/gm,
      (_m, inner) =>
        `<div class="fix"><span class="fix-label">✔ Fix</span>${String(inner).replace(/\n/g, " ")}</div>`,
    )
    // Headings carry an id (explicit {#id} or auto-slug) so a TOC can anchor to them
    .replace(/^### (.*?)(?:[ \t]*\{#([\w-]+)\})?$/gm, heading("h3"))
    .replace(/^## (.*?)(?:[ \t]*\{#([\w-]+)\})?$/gm, heading("h2"))
    .replace(/^# (.*?)(?:[ \t]*\{#([\w-]+)\})?$/gm, heading("h1"))
    .replace(/^&gt; (.*)$/gm, "<blockquote>$1</blockquote>")
    .replace(/^- \[ \] (.*)$/gm, '<div class="task">☐ $1</div>')
    .replace(/^- \[x\] (.*)$/gm, '<div class="task done">☑ $1</div>')
    .replace(/^- (.*)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
    // Links (incl. in-page #anchors for the clickable outline)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^/, "<p>")
    .replace(/$/, "</p>");
}

const ENTRY_BOILERPLATE = `> One-sentence headline that the index card can quote verbatim.

## What happened

Two paragraphs at most. Be specific — file paths, commit hashes, decisions made.

## Why

The motivation. The "why" tends to fade from memory faster than the "what".

## Actionables

- [ ] First concrete follow-up
- [ ] Second concrete follow-up
`;

/* ── Modal ───────────────────────────────────────────────────────── */

interface Props {
  onClose: () => void;
  /** "<date>/<slug>" — open the diary on this entry (from /diary/<link> or ?tile=Diary&view=…). */
  initialEntry?: string;
}

const diaryUrl = (link: string) => `${window.location.origin}/diary/${link}`;
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const FILTER_OPTIONS: FilterValue[] = ["all", "log", "decision", "observation", "learning", "incident"];

export default function RcsDiaryModal({ onClose, initialEntry }: Props) {
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDates, setOpenDates] = useState<Set<string>>(new Set());
  const [openEntries, setOpenEntries] = useState<Map<string, FullEntry>>(new Map());
  const [filter, setFilter] = useState<FilterValue>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [template, setTemplate] = useState<string>("");
  const [ctx, setCtx] = useState<{ x: number; y: number; date: string; h: DayHeadline } | null>(null);
  const [renaming, setRenaming] = useState<{ date: string; h: DayHeadline } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const deepLinked = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/diary/index").then((x) => x.json());
      const ds = (r.days ?? []) as Day[];
      setDays(ds);
      if (ds[0] && openDates.size === 0) {
        setOpenDates(new Set([ds[0].date]));
      }
    } finally {
      setLoading(false);
    }
  }, [openDates.size]);

  useEffect(() => {
    refresh();
    fetch("/api/diary/template")
      .then((r) => r.json())
      .then((d) => setTemplate(d.content ?? ""));
  }, [refresh]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.toLowerCase().trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEscapeToClose({ open: true, onClose });

  const toggleDate = (date: string) => {
    setOpenDates((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  const toggleEntry = async (date: string, slug: string) => {
    const key = `${date}/${slug}`;
    const closing = openEntries.has(key);
    // The address bar names the entry you opened, so it can be copied and shared as is.
    replaceTileUrl("Diary", closing ? null : key);
    setOpenEntries((prev) => {
      const next = new Map(prev);
      if (next.has(key)) {
        next.delete(key);
        return next;
      }
      // Defer fetch; mark as loading by inserting placeholder; replaced when fetch completes.
      next.set(key, { meta: {}, summary: "", body: "Loading…" });
      return next;
    });
    const r = await fetch(`/api/diary/${date}/${slug}`).then((x) => x.json());
    setOpenEntries((prev) => {
      const next = new Map(prev);
      if (!next.has(key)) return prev;
      next.set(key, { meta: r.meta ?? {}, summary: r.summary ?? "", body: r.body ?? "" });
      return next;
    });
  };

  // Arriving from a link: open that day + entry once, and bring it into view.
  useEffect(() => {
    if (deepLinked.current || !initialEntry || days.length === 0) return;
    const [date, slug] = initialEntry.split("/");
    if (!days.some((d) => d.date === date && d.headlines.some((h) => h.slug === slug))) return;
    deepLinked.current = true;
    setOpenDates((prev) => new Set(prev).add(date));
    if (!openEntries.has(initialEntry)) void toggleEntry(date, slug);
    setTimeout(() => document.getElementById(`diary-${date}-${slug}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEntry, days]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const copy = async (text: string, what: string) => setToast((await copyText(text)) ? `${what} copied` : "Copy failed");

  const visibleDays = useMemo(() => {
    return days
      .map((d) => {
        const headlines = d.headlines.filter((h) => {
          if (filter !== "all" && h.type !== filter) return false;
          if (debouncedSearch) {
            const hay = `${h.title} ${h.summary} ${h.slug}`.toLowerCase();
            if (!hay.includes(debouncedSearch)) return false;
          }
          return true;
        });
        return { ...d, headlines, count: headlines.length };
      })
      .filter((d) => d.count > 0 || (filter === "all" && !debouncedSearch));
  }, [days, filter, debouncedSearch]);

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer
        $accent="cyan"
        $maxWidth="60rem"
        onClick={(e) => e.stopPropagation()}
      >
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.cyan}>RCS Diary</ModalTitle>
            <Qmbm content={template} />
          </ModalHeaderLeft>
          <NeonX onClick={onClose} accent="cyan" />
        </ModalHeader>

        <MenuBar>
          <NewBtn onClick={() => setShowForm((s) => !s)}>
            {showForm ? "× Cancel" : "+ New entry"}
          </NewBtn>
          <span style={{ fontSize: "0.72rem", color: "var(--t-textFaint)" }}>Filter:</span>
          {FILTER_OPTIONS.map((f) => (
            <Pill key={f} $active={filter === f} onClick={() => setFilter(f)}>
              {f}
            </Pill>
          ))}
          <Search
            value={search}
            placeholder="Search title / summary / slug…"
            onChange={(e) => setSearch(e.target.value)}
          />
        </MenuBar>

        <ModalBody $padding="1rem">
          {showForm && <NewEntryForm onClose={() => setShowForm(false)} onCreated={refresh} />}
          {loading && <Empty>Loading…</Empty>}
          {!loading && visibleDays.length === 0 && (
            <Empty>
              No entries match. Type a different search or filter, or click <strong>+ New entry</strong> to write one.
            </Empty>
          )}
          {!loading && (
            <DayList>
              {visibleDays.map((d) => (
                <AddmOuter key={d.date}>
                  <AddmOuterHeader $open={openDates.has(d.date)} onClick={() => toggleDate(d.date)}>
                    <Caret $open={openDates.has(d.date)}>▶</Caret>
                    <DayLabel>{d.date}</DayLabel>
                    <CountChip>
                      {d.count} {d.count === 1 ? "entry" : "entries"}
                    </CountChip>
                    <AddmToggle open={openDates.has(d.date)} />
                  </AddmOuterHeader>
                  {openDates.has(d.date) && (
                    <AddmOuterBody>
                      {d.headlines.map((h) => {
                        const key = `${d.date}/${h.slug}`;
                        const isOpen = openEntries.has(key);
                        const full = isOpen ? openEntries.get(key) : null;
                        return (
                          <AddmInner key={key} id={`diary-${d.date}-${h.slug}`} $type={h.type} $featured={h.featured} $glow={h.glow}>
                            <AddmInnerHeader
                              $open={isOpen}
                              $type={h.type}
                              onClick={() => toggleEntry(d.date, h.slug)}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setCtx({ x: e.clientX, y: e.clientY, date: d.date, h });
                              }}
                            >
                              <Caret $open={isOpen}>▶</Caret>
                              {h.featured && <Star $glow={h.glow}>⭐</Star>}
                              <TimeSpan>{h.time || "--:--"}</TimeSpan>
                              {h.featured && h.subtitle ? (
                                <FeaturedBadge $glow={h.glow}>{h.subtitle}</FeaturedBadge>
                              ) : (
                                <TypeChip $type={h.type}>{TYPE_LABEL[h.type]}</TypeChip>
                              )}
                              <SummaryText title={h.title}>
                                {h.summary || h.title}
                              </SummaryText>
                            </AddmInnerHeader>
                            {isOpen && full && (
                              <EntryBody
                                dangerouslySetInnerHTML={{ __html: renderMarkdown(full.body) }}
                              />
                            )}
                          </AddmInner>
                        );
                      })}
                    </AddmOuterBody>
                  )}
                </AddmOuter>
              ))}
            </DayList>
          )}
        </ModalBody>
        {ctx && (
          <EntryMenu
            x={ctx.x}
            y={ctx.y}
            onClose={() => setCtx(null)}
          >
            <MenuLabel>{ctx.h.title}</MenuLabel>
            <MenuItem role="menuitem" type="button" onClick={() => { setCtx(null); void toggleEntry(ctx.date, ctx.h.slug); }}>
              <EyeIcon size={13} /> {openEntries.has(`${ctx.date}/${ctx.h.slug}`) ? "Close entry" : "Open entry"}
            </MenuItem>
            <MenuItemLink role="menuitem" href={`/diary/${ctx.h.link ?? ctx.h.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setCtx(null)}>
              <LinkIcon size={13} /> Open in new tab
            </MenuItemLink>
            <MenuSep />
            <MenuItem role="menuitem" type="button" onClick={() => { setCtx(null); void copy(diaryUrl(ctx.h.link ?? ctx.h.slug), "Link"); }}>
              <CopyIcon size={13} /> Copy link
            </MenuItem>
            <MenuItem role="menuitem" type="button" onClick={() => { setRenaming({ date: ctx.date, h: ctx.h }); setCtx(null); }}>
              <EditIcon size={13} /> Rename link…
            </MenuItem>
            <MenuSep />
            <MenuItem role="menuitem" type="button" onClick={() => { setCtx(null); void copy(ctx.h.title, "Title"); }}>
              <CopyIcon size={13} /> Copy title
            </MenuItem>
            <MenuItem role="menuitem" type="button" onClick={() => {
              const c = ctx; setCtx(null);
              void fetch(`/api/diary/${c.date}/${c.h.slug}`).then((r) => r.json()).then((j) => copy(String(j.raw ?? ""), "Markdown"));
            }}>
              <CopyIcon size={13} /> Copy markdown
            </MenuItem>
          </EntryMenu>
        )}
        {renaming && (
          <RenameLinkDialog
            date={renaming.date}
            h={renaming.h}
            onClose={() => setRenaming(null)}
            onSaved={(name) => {
              setDays((ds) => ds.map((d) => d.date !== renaming.date ? d : {
                ...d, headlines: d.headlines.map((x) => (x.slug === renaming.h.slug ? { ...x, link: name } : x)),
              }));
              setRenaming((r) => (r ? { ...r, h: { ...r.h, link: name } } : r));
              setToast("Link renamed — the old one still works");
            }}
            onCopy={(url) => void copy(url, "Link")}
          />
        )}
        {toast && <Toast role="status">{toast}</Toast>}
      </ModalContainer>
    </ModalBackdrop>
  );
}

/* ── Right-click menu (the template gallery's menu skin) ─────────── */

/** Opens at the pointer; nudges itself back on screen near the right/bottom edge.
 *  Closes on Escape (top of the escape stack) or a press anywhere outside it. */
function EntryMenu({ x, y, onClose, children }: { x: number; y: number; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEscapeToClose({ open: true, onClose });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const r = el.getBoundingClientRect();
    const overX = r.right - (window.innerWidth - 8);
    const overY = r.bottom - (window.innerHeight - 8);
    if (overX > 0) el.style.left = `${Math.max(8, x - overX)}px`;
    if (overY > 0) el.style.top = `${Math.max(8, y - r.height)}px`;
  }, [x, y]);
  useEffect(() => {
    // mousedown, not click: the menu must survive its own presses (see TemplateGalleryPanel's note).
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-diary-menu]")) return;
      onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [onClose]);
  return (
    <MenuBox ref={ref} role="menu" data-diary-menu="" onClick={(e) => e.stopPropagation()}>
      {children}
    </MenuBox>
  );
}

/* ── Rename link ─────────────────────────────────────────────────── */

/** Only the name after /diary/ is editable; it cleans as you type. The old name keeps redirecting. */
function RenameLinkDialog({ date, h, onClose, onSaved, onCopy }: {
  date: string;
  h: DayHeadline;
  onClose: () => void;
  onSaved: (name: string) => void;
  onCopy: (url: string) => void;
}) {
  const saved = h.link ?? h.slug;
  const [name, setName] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [olds, setOlds] = useState<string[]>([]);
  useEscapeToClose({ open: true, onClose });
  const trimmed = name.replace(/-+$/, "");
  const valid = isValidLinkName(trimmed);
  const dirty = trimmed !== saved;

  useEffect(() => {
    fetch(`/api/diary/${date}/${h.slug}/link`).then((r) => r.json()).then((j) => setOlds(j.redirects ?? [])).catch(() => {});
  }, [date, h.slug]);

  const save = async () => {
    if (!valid || !dirty || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(`/api/diary/${date}/${h.slug}/link`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setName(j.name);
      setOlds(j.redirects ?? []);
      onSaved(j.name);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogScrim onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} onClick={(e) => e.stopPropagation()}>
      <Dialog role="dialog" aria-label="Rename link">
        <DialogTitle>Rename link</DialogTitle>
        <MenuLabel as="div" style={{ padding: 0 }}>{h.title}</MenuLabel>
        <LinkRow>
          <LinkPrefix>{typeof window !== "undefined" ? window.location.host : ""}/diary/</LinkPrefix>
          <LinkInput
            value={name}
            autoFocus
            spellCheck={false}
            autoComplete="off"
            aria-label="Link name"
            onChange={(e) => { setErr(null); setName(cleanLinkName(e.target.value)); }}
            onKeyDown={(e) => { if (e.key === "Enter") void save(); }}
          />
        </LinkRow>
        <Hint>Lowercase letters, numbers and dashes. The old link keeps working — it redirects here.</Hint>
        {olds.length > 0 && <Hint>Also opens from: {olds.map((o) => `/diary/${o}`).join(" · ")}</Hint>}
        {err && <ErrLine role="alert">{err}</ErrLine>}
        <DialogRow>
          <NewBtn type="button" disabled={!valid || !dirty || busy} onClick={() => void save()}>{busy ? "Saving…" : "Save"}</NewBtn>
          <Pill type="button" $active={false} disabled={dirty} onClick={() => onCopy(diaryUrl(saved))}>Copy link</Pill>
          <Pill type="button" $active={false} onClick={onClose}>Done</Pill>
        </DialogRow>
      </Dialog>
    </DialogScrim>
  );
}

/* ── New entry form ──────────────────────────────────────────────── */

function NewEntryForm({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<EntryType>("log");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState(ENTRY_BOILERPLATE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const slugFromTitle = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60);

  useEffect(() => {
    if (!slug && title) setSlug(slugFromTitle(title));
  }, [title, slug]);

  const submit = async () => {
    setError(null);
    if (!title.trim()) return setError("title required");
    if (!slug.trim()) return setError("slug required");
    if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return setError("slug must be kebab-case ([a-z0-9-]+)");
    setBusy(true);
    const r = await fetch(`/api/diary/${today}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        title: title.trim(),
        type,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        content,
      }),
    }).then((x) => x.json());
    setBusy(false);
    if (r.error) {
      setError(r.error);
      return;
    }
    onCreated();
    onClose();
  };

  return (
    <FormCard style={{ marginBottom: "1rem" }}>
      <FormRow>
        <FormLabel>Title</FormLabel>
        <FormInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sentence-case, no trailing period" />
      </FormRow>
      <FormRow>
        <FormLabel>Slug</FormLabel>
        <FormInput value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="kebab-case-verb-led" />
      </FormRow>
      <FormRow>
        <FormLabel>Type</FormLabel>
        <FormSelect value={type} onChange={(e) => setType(e.target.value as EntryType)}>
          <option value="log">log — routine "we did X"</option>
          <option value="decision">decision — chose A over B because…</option>
          <option value="observation">observation — pattern, drift, hunch</option>
          <option value="learning">learning — this stuck</option>
          <option value="incident">incident — system broke, fixed by…</option>
        </FormSelect>
      </FormRow>
      <FormRow>
        <FormLabel>Tags</FormLabel>
        <FormInput value={tags} onChange={(e) => setTags(e.target.value)} placeholder="comma, separated, optional" />
      </FormRow>
      <FormRow>
        <FormLabel>Body</FormLabel>
        <FormTextarea value={content} onChange={(e) => setContent(e.target.value)} />
      </FormRow>
      {error && <div style={{ color: `rgb(${rgb.red})`, fontSize: "0.78rem" }}>{error}</div>}
      <FormActions>
        <CancelBtn onClick={onClose}>Cancel</CancelBtn>
        <SaveBtn $disabled={busy} onClick={submit}>
          {busy ? "Saving…" : "Save entry"}
        </SaveBtn>
      </FormActions>
    </FormCard>
  );
}
