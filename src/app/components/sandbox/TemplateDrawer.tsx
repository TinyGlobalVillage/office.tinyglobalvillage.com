"use client";
/**
 * Templates drawer — the Templates view's file column, same harness as the
 * Components column: ADDM accordion groups, a collapse rail, and a header DDM
 * carrying the selection when collapsed.
 *
 * Groups are the template's CATEGORY, nothing else (Gio 2026-08-02). Status —
 * drafts, submissions, publish — deliberately does NOT live here; it belongs to
 * the template editor's switcher DDM. New categories are created right in this
 * drawer as empty groups, and templates are dragged into them (which PATCHes
 * the template's category, the real source of truth).
 *
 * "Dashboard" is its own group at the top: the global villager dashboard,
 * edited in the TGV page editor in a new tab, exactly like Modules launches it.
 */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import DdmSelect from "@tgv/module-component-library/components/ui/DdmSelect";
import Tooltip from "../ui/Tooltip";
import { PINK, PINK_RGB, Drawer, Head, HeadTitle, HeadCount, CollapseBtn, Scroll, Group, GroupHead, GroupLabel, GroupCount, Items, Item, ItemRow, ItemLabel, ItemSub, EmptyGroup, Hint, AddCatBtn, NewCatRow, NewCatInput, NewCatBtn, Rail, RailGlyph, RailLabel, HeaderDdmWrap } from "./TemplateDrawer.styles";

export type TemplateRow = {
  templateId: string;
  label: string;
  category: string;
  status: string;
};

const UNCATEGORIZED = "Uncategorized";

/** The global villager dashboard, edited in the TGV page editor (new tab). */
export function openModuleDashboardEditor() {
  const fallbackBase = process.env.NEXT_PUBLIC_TGV_URL ?? "https://tinyglobalvillage.com";
  let cfg = { lang: "en", base: fallbackBase };
  try {
    const raw = localStorage.getItem("tgv-module-dashboard-cfg");
    if (raw) {
      const c = JSON.parse(raw);
      cfg = {
        lang: typeof c.lang === "string" && c.lang ? c.lang : cfg.lang,
        base: typeof c.base === "string" && c.base ? c.base : cfg.base,
      };
    }
  } catch {
    /* malformed cfg — fall back */
  }
  window.open(
    `${cfg.base}/${encodeURIComponent(cfg.lang)}/editor/module-dashboard?popout=1`,
    "_blank",
  );
}

export default function TemplateDrawer({
  templates,
  loading,
  error,
  activeId,
  onSelect,
  onCategoryChanged,
  headerSlot,
}: {
  templates: TemplateRow[];
  loading: boolean;
  error: string | null;
  activeId: string | null;
  onSelect: (templateId: string) => void;
  /** Fired after a drag re-files a template so the host can refetch. */
  onCategoryChanged: () => void;
  /** Where the collapsed drawer portals its picker DDM. */
  headerSlot?: HTMLElement | null;
}) {
  const [open, setOpen] = useState(true);
  const [groupOpen, setGroupOpen] = useState<Record<string, boolean>>({});
  const [extraCats, setExtraCats] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropCat, setDropCat] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadCats = useCallback(() => {
    fetch("/api/editor/template-categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d: { categories?: string[] }) => setExtraCats(d.categories ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCats();
  }, [loadCats]);

  // Category groups = every category a template actually carries, plus the
  // empty ones a staffer created here that nothing has been dragged into yet.
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of templates) set.add(t.category?.trim() || UNCATEGORIZED);
    for (const c of extraCats) set.add(c);
    return [...set].sort((a, b) =>
      a === UNCATEGORIZED ? 1 : b === UNCATEGORIZED ? -1 : a.localeCompare(b),
    );
  }, [templates, extraCats]);

  const byCategory = useMemo(() => {
    const m: Record<string, TemplateRow[]> = {};
    for (const c of categories) m[c] = [];
    for (const t of templates) (m[t.category?.trim() || UNCATEGORIZED] ??= []).push(t);
    // Rows A-Z inside every group, matching the other sandbox drawers.
    for (const c of Object.keys(m)) m[c].sort((a, b) => a.label.localeCompare(b.label));
    return m;
  }, [categories, templates]);

  const addCategory = useCallback(async () => {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    try {
      const res = await fetch("/api/editor/template-categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const d = (await res.json()) as { categories: string[] };
        setExtraCats(d.categories);
        setGroupOpen((g) => ({ ...g, [name]: true }));
      }
    } finally {
      setBusy(false);
      setNewName("");
      setAdding(false);
    }
  }, [newName]);

  // Dropping a template on a group header re-files it: the DB column is the
  // real category, so this PATCHes the template rather than tracking it here.
  const assign = useCallback(
    async (templateId: string, category: string) => {
      setBusy(true);
      try {
        const res = await fetch(
          `/api/editor/shared-templates/${encodeURIComponent(templateId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category: category === UNCATEGORIZED ? "" : category }),
          },
        );
        if (res.ok) onCategoryChanged();
      } finally {
        setBusy(false);
        setDragId(null);
        setDropCat(null);
      }
    },
    [onCategoryChanged],
  );

  const ddmOptions = useMemo(
    () => [
      { key: "__dashboard", label: "Dashboard (villager)", group: "Dashboard" },
      ...[...templates]
        .sort(
          (a, b) =>
            (a.category?.trim() || UNCATEGORIZED).localeCompare(
              b.category?.trim() || UNCATEGORIZED,
            ) || a.label.localeCompare(b.label),
        )
        .map((t) => ({
          key: t.templateId,
          label: t.label,
          group: t.category?.trim() || UNCATEGORIZED,
        })),
    ],
    [templates],
  );

  if (!open) {
    return (
      <>
        {headerSlot &&
          createPortal(
            <HeaderDdmWrap>
              <DdmSelect
                value={activeId ?? ""}
                onChange={(k) => (k === "__dashboard" ? openModuleDashboardEditor() : onSelect(k))}
                options={ddmOptions}
                ariaLabel="Pick a template"
                accent={PINK}
                accentRgb={PINK_RGB}
              />
            </HeaderDdmWrap>,
            headerSlot,
          )}
        <Tooltip label="Expand templates panel" accent={PINK}>
          <Rail onClick={() => setOpen(true)} aria-label="Expand templates panel">
            <RailGlyph>›</RailGlyph>
            <RailLabel>Templates</RailLabel>
          </Rail>
        </Tooltip>
      </>
    );
  }

  return (
    <Drawer>
      <Head>
        <HeadTitle>Templates</HeadTitle>
        <HeadCount>{loading ? "…" : templates.length}</HeadCount>
        <Tooltip label="Collapse to header menu" accent={PINK}>
          <CollapseBtn onClick={() => setOpen(false)} aria-label="Collapse templates panel">
            ‹
          </CollapseBtn>
        </Tooltip>
      </Head>

      <Scroll>
        {/* Dashboard — its own group, nothing else in it. */}
        <Group>
          <GroupHead
            onClick={() => setGroupOpen((g) => ({ ...g, __dash: !(g.__dash ?? true) }))}
            aria-expanded={groupOpen.__dash ?? true}
          >
            <GroupLabel>Dashboard</GroupLabel>
            <GroupCount>1</GroupCount>
            <AddmToggle open={groupOpen.__dash ?? true} />
          </GroupHead>
          {(groupOpen.__dash ?? true) && (
            <Items>
              <Tooltip label="Opens the TGV page editor in a new tab" accent={PINK}>
                <Item onClick={openModuleDashboardEditor}>
                  <ItemRow>
                    <ItemLabel>Villager Dashboard</ItemLabel>
                    <ItemSub>module-dashboard · opens in a new tab ↗</ItemSub>
                  </ItemRow>
                </Item>
              </Tooltip>
            </Items>
          )}
        </Group>

        {error && <Hint>Failed to load: {error}</Hint>}
        {!error && !loading && templates.length === 0 && <Hint>No templates yet.</Hint>}

        {categories.map((cat) => {
          const items = byCategory[cat] ?? [];
          const isOpen = groupOpen[cat] ?? true;
          return (
            <Group
              key={cat}
              $dropping={dropCat === cat}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                setDropCat(cat);
              }}
              onDragLeave={() => setDropCat((c) => (c === cat ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) assign(dragId, cat);
              }}
            >
              <GroupHead
                onClick={() => setGroupOpen((g) => ({ ...g, [cat]: !isOpen }))}
                aria-expanded={isOpen}
              >
                <GroupLabel>{cat}</GroupLabel>
                <GroupCount>{items.length}</GroupCount>
                <AddmToggle open={isOpen} />
              </GroupHead>
              {isOpen && (
                <Items>
                  {items.length === 0 && <EmptyGroup>Drag a template here</EmptyGroup>}
                  {items.map((t) => (
                    <Item
                      key={t.templateId}
                      $active={activeId === t.templateId}
                      draggable
                      onDragStart={() => setDragId(t.templateId)}
                      onDragEnd={() => {
                        setDragId(null);
                        setDropCat(null);
                      }}
                      onClick={() => onSelect(t.templateId)}
                    >
                      <ItemRow>
                        <ItemLabel>{t.label}</ItemLabel>
                        <ItemSub $active={activeId === t.templateId}>
                          {t.status === "sandbox" ? "draft" : t.status}
                        </ItemSub>
                      </ItemRow>
                    </Item>
                  ))}
                </Items>
              )}
            </Group>
          );
        })}

        {adding ? (
          <NewCatRow>
            <NewCatInput
              autoFocus
              value={newName}
              maxLength={60}
              placeholder="Category name…"
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addCategory();
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setAdding(false);
                  setNewName("");
                }
              }}
            />
            <NewCatBtn onClick={addCategory} disabled={busy || !newName.trim()}>
              Add
            </NewCatBtn>
          </NewCatRow>
        ) : (
          <AddCatBtn onClick={() => setAdding(true)}>+ New category</AddCatBtn>
        )}
      </Scroll>
    </Drawer>
  );
}
