"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { colors } from "../theme";
import dynamic from "next/dynamic";
import type { Profile, Memo, Ping } from "./ProfileModal";
import { hexToRgb } from "@/app/lib/hexToRgb";
import { UserAvatar } from "./UserAvatar";
import type { UserPresence } from "./PresenceDots";
import { ArrowRightIcon } from "./icons";
import Tooltip from "./ui/Tooltip";
import TPG from "@tgv/module-component-library/components/ui/TPG";
import { Card, HeaderRow, Title, PingBadge, UserList, UserBtn, AvatarWrap, StatusDot, InfoCol, DisplayName, SubText, UnreadBadge, ArrowHint, MemoDivider, MemoLabel, MemoSearch, MemoList, MemoLine, MemoText, MemoActions, MemoActionBtn, MemoDeleteBtn, MemoEditField, MemoHeaderRow, MemoEclRow, MemoEclLabel, MemoEclSwitch, MemoDate, MemoEmpty } from "./UsersCard.styles";

// Opens on a face click — its own chunk (stack-efficiency P2).
const ProfileModal = dynamic(() => import("./ProfileModal"), { ssr: false });

const TILE_MIN_WIDTH = 200;
const DEFAULT_PAGE_SIZE = 5;
const PAGE_SIZE_OPTIONS = [5, 10, 25, 50] as const;
const PAGE_SIZE_STORAGE_KEY = "tgv_team_page_size";
const MEMO_PAGE_SIZE_STORAGE_KEY = "tgv_team_memo_page_size";
const MEMOS_EXPANDED_KEY = "tgv_team_memos_expanded";

/* ── Component ─────────────────────────────────────────────── */

export default function UsersCard({
  className = "",
  embedded = false,
  onPageSizeChange,
}: {
  className?: string;
  embedded?: boolean;
  onPageSizeChange?: (size: number) => void;
}) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [presence, setPresence] = useState<UserPresence[]>([]);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [memoQuery, setMemoQuery] = useState("");
  const [pings, setPings] = useState<Ping[]>([]);
  const [unreadPings, setUnreadPings] = useState(0);
  const [openProfile, setOpenProfile] = useState<Profile | null>(null);
  const [currentUser, setCurrentUser] = useState<string>("");
  const [cols, setCols] = useState(1);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [customMode, setCustomMode] = useState(false);
  const [memoPage, setMemoPage] = useState(0);
  const [memoPageSize, setMemoPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [memoCustomMode, setMemoCustomMode] = useState(false);
  const [memosExpanded, setMemosExpanded] = useState(true);
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null);
  const [editMemoDraft, setEditMemoDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const [teamDropOpen, setTeamDropOpen] = useState(false);
  const [memoDropOpen, setMemoDropOpen] = useState(false);
  const teamDropRef = useRef<HTMLDivElement>(null);
  const memoDropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!teamDropOpen && !memoDropOpen) return;
    const onDown = (e: MouseEvent) => {
      if (teamDropOpen && teamDropRef.current && !teamDropRef.current.contains(e.target as Node)) setTeamDropOpen(false);
      if (memoDropOpen && memoDropRef.current && !memoDropRef.current.contains(e.target as Node)) setMemoDropOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [teamDropOpen, memoDropOpen]);

  // Hydrate page size from localStorage (client-only)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(PAGE_SIZE_STORAGE_KEY);
    const n = saved ? parseInt(saved, 10) : NaN;
    if (Number.isFinite(n) && n > 0) {
      setPageSize(n);
      setCustomMode(!PAGE_SIZE_OPTIONS.includes(n as (typeof PAGE_SIZE_OPTIONS)[number]));
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(PAGE_SIZE_STORAGE_KEY, String(pageSize));
    onPageSizeChange?.(pageSize);
  }, [pageSize, onPageSizeChange]);

  // Hydrate memo page size from localStorage (client-only)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(MEMO_PAGE_SIZE_STORAGE_KEY);
    const n = saved ? parseInt(saved, 10) : NaN;
    if (Number.isFinite(n) && n > 0) {
      setMemoPageSize(n);
      setMemoCustomMode(!PAGE_SIZE_OPTIONS.includes(n as (typeof PAGE_SIZE_OPTIONS)[number]));
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(MEMO_PAGE_SIZE_STORAGE_KEY, String(memoPageSize));
  }, [memoPageSize]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(MEMOS_EXPANDED_KEY);
    if (saved !== null) setMemosExpanded(saved === "1");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(MEMOS_EXPANDED_KEY, memosExpanded ? "1" : "0");
  }, [memosExpanded]);

  const editMemo = async (id: string) => {
    const draft = editMemoDraft.trim();
    if (!draft) { setEditingMemoId(null); return; }
    await fetch("/api/users/memo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, content: draft }),
    });
    setEditingMemoId(null);
    load();
  };

  const archiveMemo = async (id: string) => {
    await fetch("/api/users/memo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, archive: true }),
    });
    load();
  };

  const deleteMemo = async (id: string) => {
    await fetch(`/api/users/memo?id=${id}`, { method: "DELETE" });
    load();
  };

  const load = async () => {
    const [profRes, presRes, memoRes, pingRes, meRes] = await Promise.all([
      fetch("/api/users/profile").then((r) => r.json()).catch(() => ({ profiles: [] })),
      fetch("/api/presence").then((r) => r.json()).catch(() => []),
      fetch("/api/users/memo").then((r) => r.json()).catch(() => ({ memos: [] })),
      fetch("/api/users/ping").then((r) => r.json()).catch(() => ({ pings: [], unread: 0 })),
      fetch("/api/users/me").then((r) => r.json()).catch(() => null),
    ]);
    setProfiles(profRes.profiles ?? []);
    setPresence(Array.isArray(presRes) ? presRes : []);
    setMemos(memoRes.memos ?? []);
    setPings(pingRes.pings ?? []);
    setUnreadPings(pingRes.unread ?? 0);
    setCurrentUser(meRes?.username ?? "admin");
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (openProfile) {
      const updated = profiles.find((p) => p.username === openProfile.username);
      if (updated) setOpenProfile(updated);
    }
  }, [profiles]); // eslint-disable-line react-hooks/exhaustive-deps

  // Responsive column count: container width / TILE_MIN_WIDTH.
  // On narrow containers falls back to 1 col (mobile default).
  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      const next = Math.max(1, Math.floor(w / TILE_MIN_WIDTH));
      setCols((prev) => (prev !== next ? next : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Page size is user-controlled (TPG). Columns stay responsive via ResizeObserver.
  const totalPages = Math.max(1, Math.ceil(profiles.length / pageSize));
  useEffect(() => {
    if (page > totalPages - 1) setPage(Math.max(0, totalPages - 1));
  }, [page, totalPages]);
  const pageProfiles = profiles.slice(page * pageSize, (page + 1) * pageSize);

  const isDefaultSize = pageSize === DEFAULT_PAGE_SIZE && !customMode;
  const totalResults = profiles.length;

  const filteredMemos = (memoQuery.trim()
    ? memos.filter((m) => {
        const q = memoQuery.toLowerCase();
        const creator = profiles.find((p) => p.username === m.from);
        return (
          m.content.toLowerCase().includes(q) ||
          m.from.toLowerCase().includes(q) ||
          (creator?.displayName.toLowerCase().includes(q) ?? false)
        );
      })
    : memos);

  const memoTotalPages = Math.max(1, Math.ceil(filteredMemos.length / memoPageSize));
  useEffect(() => {
    if (memoPage > memoTotalPages - 1) setMemoPage(Math.max(0, memoTotalPages - 1));
  }, [memoPage, memoTotalPages]);
  const pagedMemos = filteredMemos.slice(memoPage * memoPageSize, (memoPage + 1) * memoPageSize);
  const memoIsDefaultSize = memoPageSize === DEFAULT_PAGE_SIZE && !memoCustomMode;

  return (
    <Card className={className} $embedded={embedded}>
      {(!embedded || unreadPings > 0) && (
        <HeaderRow>
          {!embedded && <Title>Team</Title>}
          {unreadPings > 0 && (
            <PingBadge>
              {unreadPings} ping{unreadPings !== 1 ? "s" : ""}
            </PingBadge>
          )}
        </HeaderRow>
      )}

      <UserList ref={listRef} $cols={cols}>
        {pageProfiles.map((p) => {
          const pres = presence.find((u) => u.sysUser === p.username);
          const online = pres?.online ?? false;
          const accent = p.accentColor;
          const myUnreadPings =
            p.username === currentUser ? pings.filter((pg) => !pg.read) : [];

          return (
            <UserBtn
              key={p.username}
              onClick={() => setOpenProfile(p)}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = `rgba(${hexToRgb(accent)},0.08)`)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.03)")
              }
            >
              <AvatarWrap>
                <UserAvatar profile={p} size={36} />
                <StatusDot $online={online} />
              </AvatarWrap>

              <InfoCol>
                <DisplayName $accent={accent}>{p.displayName}</DisplayName>
                <SubText $accent={accent}>
                  {p.title || p.email}
                  {pres?.lastSeen ? ` - last seen ${pres.lastSeen}` : ""}
                </SubText>
              </InfoCol>

              {myUnreadPings.length > 0 && (
                <UnreadBadge $accent={accent}>
                  {myUnreadPings.length}
                </UnreadBadge>
              )}

              <ArrowHint>
                <ArrowRightIcon size={28} />
              </ArrowHint>
            </UserBtn>
          );
        })}
      </UserList>

      <TPG
        total={totalResults}
        page={page + 1}
        pageSize={pageSize}
        defaultPageSize={DEFAULT_PAGE_SIZE}
        pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
        itemNoun="result"
        onPageChange={(p) => setPage(p - 1)}
        onPageSizeChange={(n) => { setPageSize(n); setPage(0); }}
      />

      <MemoDivider>
        <MemoHeaderRow>
          <MemoLabel>Recent Memos</MemoLabel>
          <MemoEclRow
            role="button"
            tabIndex={0}
            aria-label={memosExpanded ? "Collapse Recent Memos" : "Expand Recent Memos"}
            onClick={() => setMemosExpanded((v) => !v)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setMemosExpanded((v) => !v); } }}
            style={{ cursor: "pointer" }}
          >
            <MemoEclLabel>{memosExpanded ? "Collapse" : "Expand"}</MemoEclLabel>
            <MemoEclSwitch $on={memosExpanded} aria-hidden="true" />
          </MemoEclRow>
        </MemoHeaderRow>
        {memosExpanded && (<>
        <MemoSearch
          placeholder="Search memos…"
          value={memoQuery}
          onChange={(e) => {
            setMemoQuery(e.target.value);
            setMemoPage(0);
          }}
        />
        {filteredMemos.length === 0 ? (
          <MemoEmpty>{memos.length === 0 ? "No memos yet" : "No memos match"}</MemoEmpty>
        ) : (
          <>
            <MemoList $rows={memoPageSize > 5 ? 5 : memoPageSize}>
              {pagedMemos.map((m) => {
                const creator = profiles.find((p) => p.username === m.from);
                const accent = creator?.accentColor ?? colors.violet;
                const isWriter = currentUser === m.from;
                const isReader = currentUser === m.to;
                const isEditing = editingMemoId === m.id;
                return (
                  <MemoLine key={m.id} $accent={accent} title={`From ${creator?.displayName ?? m.from}`}>
                    {isEditing ? (
                      <MemoEditField
                        $accent={accent}
                        autoFocus
                        value={editMemoDraft}
                        onChange={(e) => setEditMemoDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") { e.preventDefault(); editMemo(m.id); }
                          if (e.key === "Escape") setEditingMemoId(null);
                        }}
                        onBlur={() => editMemo(m.id)}
                      />
                    ) : (
                      <MemoText>
                        <MemoDate>{new Date(m.createdAt).toLocaleDateString()}</MemoDate>
                        {" · "}
                        {m.content}
                      </MemoText>
                    )}
                    <MemoActions>
                      {isWriter && !isEditing && (
                        <>
                          <Tooltip label="Edit" accent={accent}>
                            <MemoActionBtn
                              $accent={accent}
                              onClick={() => { setEditingMemoId(m.id); setEditMemoDraft(m.content); }}
                              aria-label="Edit memo"
                            >
                              ✎
                            </MemoActionBtn>
                          </Tooltip>
                          <Tooltip label="Archive" accent={accent}>
                            <MemoActionBtn
                              $accent={accent}
                              onClick={() => archiveMemo(m.id)}
                              aria-label="Archive memo"
                            >
                              ⬇
                            </MemoActionBtn>
                          </Tooltip>
                          <Tooltip label="Delete" accent={accent}>
                            <MemoDeleteBtn
                              $accent={accent}
                              onClick={() => deleteMemo(m.id)}
                              aria-label="Delete memo"
                            >
                              ✕
                            </MemoDeleteBtn>
                          </Tooltip>
                        </>
                      )}
                      {!isWriter && isReader && (
                        <Tooltip label="Archive" accent={accent}>
                          <MemoActionBtn
                            $accent={accent}
                            onClick={() => archiveMemo(m.id)}
                            aria-label="Archive memo"
                          >
                            ⬇
                          </MemoActionBtn>
                        </Tooltip>
                      )}
                    </MemoActions>
                  </MemoLine>
                );
              })}
            </MemoList>
            <TPG
              total={filteredMemos.length}
              page={memoPage + 1}
              pageSize={memoPageSize}
              defaultPageSize={DEFAULT_PAGE_SIZE}
              pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
              itemNoun="memo"
              onPageChange={(p) => setMemoPage(p - 1)}
              onPageSizeChange={(n) => { setMemoPageSize(n); setMemoPage(0); }}
            />
          </>
        )}
        </>)}
      </MemoDivider>

      {openProfile &&
        createPortal(
          <ProfileModal
            profile={openProfile}
            profiles={profiles}
            memos={memos}
            pings={pings}
            currentUser={currentUser}
            onClose={() => setOpenProfile(null)}
            onRefresh={load}
          />,
          document.body
        )}
    </Card>
  );
}
