"use client";

/**
 * Playbook Library — catalogs every RCS utils script (with README) and every
 * user-authored bash alias on RCS (admin + marmar). Mirrors SkillLibraryModal's
 * accordion pattern. Two top-level sections: Aliases (table) and Scripts
 * (accordion rows grouped by directory).
 *
 * Fetches /api/playbooks/index for the catalog and /api/playbooks/readme on
 * demand for each script's README body.
 */

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useCallback, useEffect, useRef, useState } from "react";
import { colors } from "../theme";
import { useModalLifecycle } from "../lib/drawerKnobs";
import { ModalBackdrop, ModalHeader, ModalHeaderLeft, ModalSubtitle, ModalBody, DrawerTitle } from "../styled";
import NeonX from "./NeonX";
import Tooltip from "./ui/Tooltip";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { renderMarkdown } from "@/lib/markdown";
import { FsContainer, CtrlBtn, HeaderRight, SectionTitle, SectionCount, Loading, AliasTable, AliasHeaderCell, AliasCell, AliasUserBadge, ScriptLink, AddmWrap, AddmHeader, AddmLabel, AddmBlurb, AddmBody, Article, GroupHeader } from "./PlaybookLibraryModal.styles";

type ScriptEntry = {
  slug: string;
  name: string;
  group: string;
  readmePath: string;
  readmeRel: string;
  summary: string;
};

type Group = { name: string; items: ScriptEntry[] };

type AliasEntry = {
  user: string;
  name: string;
  expansion: string;
  callsScript: string | null;
};

type CatalogResponse = {
  groups: Group[];
  aliases: AliasEntry[];
  counts: { scripts: number; aliases: number; groups: number };
};

/* ── Component ────────────────────────────────────────────────────── */

export default function PlaybookLibraryModal({ onClose }: { onClose: () => void }) {
  useModalLifecycle();
  const [fullscreen, setFullscreen] = useState(false);
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [readmes, setReadmes] = useState<Record<string, string | "loading" | "error">>({});
  const scriptRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEscapeToClose({ open: true, onClose });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/playbooks/index");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const j = (await res.json()) as CatalogResponse;
        if (!cancelled) setCatalog(j);
      } catch (e) {
        if (!cancelled) setCatalogError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const ensureLoaded = useCallback(async (slug: string, readmeRel: string) => {
    if (readmes[slug] && readmes[slug] !== "error") return;
    setReadmes((prev) => ({ ...prev, [slug]: "loading" }));
    try {
      const res = await fetch(`/api/playbooks/readme?path=${encodeURIComponent(readmeRel)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = (await res.json()) as { body: string };
      setReadmes((prev) => ({ ...prev, [slug]: j.body }));
    } catch {
      setReadmes((prev) => ({ ...prev, [slug]: "error" }));
    }
  }, [readmes]);

  const openScript = useCallback((slug: string, readmeRel: string) => {
    setOpenSlug((prev) => (prev === slug ? null : slug));
    void ensureLoaded(slug, readmeRel);
    requestAnimationFrame(() => {
      scriptRefs.current[slug]?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [ensureLoaded]);

  const jumpToScript = useCallback((slug: string) => {
    if (!catalog) return;
    const found = catalog.groups.flatMap((g) => g.items).find((s) => s.slug === slug);
    if (!found) return;
    openScript(slug, found.readmeRel);
  }, [catalog, openScript]);

  return (
    <ModalBackdrop onClick={onClose}>
      <FsContainer $fs={fullscreen} $accent="violet" $maxWidth="56rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <DrawerTitle $accent="violet">📒 Playbook Library</DrawerTitle>
              <ModalSubtitle>
                Every RCS utils script + bash alias, with cross-links. Source of truth: <code>/srv/refusion-core/utils/</code>
              </ModalSubtitle>
            </div>
          </ModalHeaderLeft>
          <HeaderRight>
            <Tooltip accent={colors.violet} label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
              <CtrlBtn $active={fullscreen} onClick={() => setFullscreen((v) => !v)} aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
                {fullscreen ? "⊡" : "⊞"}
              </CtrlBtn>
            </Tooltip>
            <Tooltip accent={colors.violet} label="Close (Esc)">
              <NeonX accent="violet" onClick={onClose} />
            </Tooltip>
          </HeaderRight>
        </ModalHeader>

        <ModalBody>
          {catalogError ? (
            <Loading>Couldn&apos;t load catalog: {catalogError}</Loading>
          ) : !catalog ? (
            <Loading>Loading catalog…</Loading>
          ) : (
            <>
              {/* Aliases */}
              <SectionTitle>
                Aliases
                <SectionCount>{catalog.counts.aliases}</SectionCount>
              </SectionTitle>
              {catalog.aliases.length === 0 ? (
                <Loading>No user aliases found in admin / marmar bashrcs.</Loading>
              ) : (
                <AliasTable>
                  <AliasHeaderCell>User</AliasHeaderCell>
                  <AliasHeaderCell>Alias</AliasHeaderCell>
                  <AliasHeaderCell>Expands to</AliasHeaderCell>
                  <AliasHeaderCell>Script</AliasHeaderCell>
                  {catalog.aliases.map((a) => (
                    <Row key={`${a.user}:${a.name}`}>
                      <AliasCell><AliasUserBadge $user={a.user}>{a.user}</AliasUserBadge></AliasCell>
                      <AliasCell $mono>{a.name}</AliasCell>
                      <AliasCell $mono>{a.expansion}</AliasCell>
                      <AliasCell>
                        {a.callsScript ? (
                          <ScriptLink onClick={() => jumpToScript(a.callsScript!)}>
                            ↳ {a.callsScript}
                          </ScriptLink>
                        ) : (
                          <span style={{ color: "var(--t-textFaint)", fontSize: "0.65rem" }}>—</span>
                        )}
                      </AliasCell>
                    </Row>
                  ))}
                </AliasTable>
              )}

              {/* Scripts */}
              <SectionTitle>
                Scripts
                <SectionCount>{catalog.counts.scripts} across {catalog.counts.groups} groups</SectionCount>
              </SectionTitle>
              {catalog.groups.map((group) => (
                <div key={group.name}>
                  <GroupHeader>{group.name}/</GroupHeader>
                  {group.items.map((s) => {
                    const isOpen = openSlug === s.slug;
                    const body = readmes[s.slug];
                    return (
                      <div
                        key={s.slug}
                        ref={(el) => { scriptRefs.current[s.slug] = el; }}
                      >
                        <AddmWrap>
                          <AddmHeader $open={isOpen} onClick={() => openScript(s.slug, s.readmeRel)} aria-expanded={isOpen}>
                            <AddmLabel>
                              <span>{s.name}</span>
                              <AddmBlurb>{s.summary || "—"}</AddmBlurb>
                            </AddmLabel>
                            <AddmToggle open={isOpen} />
                          </AddmHeader>
                          <AddmBody $open={isOpen}>
                            {isOpen && (
                              body === "loading" || body === undefined ? (
                                <Loading>Loading…</Loading>
                              ) : body === "error" ? (
                                <Loading>Couldn&apos;t load <code>{s.readmePath}</code></Loading>
                              ) : (
                                <Article dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
                              )
                            )}
                          </AddmBody>
                        </AddmWrap>
                      </div>
                    );
                  })}
                </div>
              ))}
            </>
          )}
        </ModalBody>
      </FsContainer>
    </ModalBackdrop>
  );
}

/** Inline fragment helper — keeps the alias-row 4 cells together as a logical row */
function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
