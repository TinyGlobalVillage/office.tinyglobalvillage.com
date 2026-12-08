"use client";
// Office TopNav — now a thin host wrapper around the canonical library TgvNav
// (@tgv/module-component-library/domains/navigation/components/TgvNav), which
// was lifted FROM this file (worktree-tgv-nav, 2026-07-08). Office-specific
// concerns stay here: the pink accent, the
// nav/tool menu items, back/forward history arrows, the presence-chip roster,
// LDM, sign-out, and the ProfileModal. Layout, the balloon menu, and the
// "Hide Menu"/"Show Menu" tab are the library's.

import { useState, useEffect, useRef, Suspense, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import TgvNav, {
  type TgvNavSection,
} from "@tgv/module-component-library/domains/navigation/components/TgvNav";
import dynamic from "next/dynamic";
import type { Profile, Memo, Ping } from "./ProfileModal";
import { UserAvatar } from "./UserAvatar";
import { signOut } from "next-auth/react";
import { useNavHistory } from "./useNavHistory";
import { clearAllDrawerState } from "../lib/drawerPersist";
import LDM from "./LDM";
import { colors, rgb } from "@/app/theme";
import { MembersIcon, SettingsIcon } from "./icons";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import SBDM from "@tgv/module-component-library/components/ui/SBDM";
import Tooltip from "./ui/Tooltip";
import { OFFICE_TILES, dispatchTileAction, tileHref } from "./dashboardTiles";
import { useIsStaff } from "../lib/useIsStaff";
import { SignUpBtn, PickRow, SitesRow, PickBox, ArrowBtn, DesktopOnly, ChipBtn, PresenceDot, PingBadge, OverflowBtn, OverflowMenu, OverflowItem, OverflowName, SignOutBtn } from "./TopNav.styles";

const ProfileModal = dynamic(() => import("./ProfileModal"), { ssr: false });

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
];

// The "tools" Menu section is DERIVED from the dashboard tile registry —
// add a tile in dashboardTiles.tsx and it shows up here automatically.
// Alphabetical, Suggest pinned last (mirrors the tile grid's sort).
const menuTools = OFFICE_TILES.filter((t) => t.inMenu !== false)
  .slice()
  .sort((a, b) => {
    if (a.key === "Suggest") return 1;
    if (b.key === "Suggest") return -1;
    return (a.menuLabel ?? a.title).localeCompare(b.menuLabel ?? b.title);
  });

/* ── Component ─────────────────────────────────────────────────── */

function TopNavInner() {
  const searchParams = useSearchParams();
  const embedded = searchParams?.get("embedded") === "1";
  const popout = searchParams?.get("popout") === "1";
  const { canBack, canForward, back, forward } = useNavHistory();

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [memos, setMemos] = useState<Memo[]>([]);
  const [pings, setPings] = useState<Ping[]>([]);
  const [presence, setPresence] = useState<{ sysUser: string; online: boolean; onlineSinceMs: number | null }[]>([]);
  const [currentUser, setCurrentUser] = useState<string>("");
  const [openProfile, setOpenProfile] = useState<Profile | null>(null);
  const [unreadPings, setUnreadPings] = useState(0);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const overflowRef = useRef<HTMLDivElement>(null);

  const loadUserData = async () => {
    try {
      const [profRes, memoRes, pingRes, meRes, presRes] = await Promise.all([
        fetch("/api/users/profile").then((r) => r.json()).catch(() => ({ profiles: [] })),
        fetch("/api/users/memo").then((r) => r.json()).catch(() => ({ memos: [] })),
        fetch("/api/users/ping").then((r) => r.json()).catch(() => ({ pings: [], unread: 0 })),
        fetch("/api/users/me").then((r) => r.json()).catch(() => null),
        fetch("/api/presence").then((r) => r.json()).catch(() => []),
      ]);
      setProfiles(profRes.profiles ?? []);
      setMemos(memoRes.memos ?? []);
      setPings(pingRes.pings ?? []);
      setPresence(Array.isArray(presRes) ? presRes : []);
      setUnreadPings(pingRes.unread ?? 0);
      setCurrentUser(meRes?.username ?? "admin");
    } catch { /* ignore */ }
  };

  useEffect(() => {
    loadUserData();
    const id = setInterval(loadUserData, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) setOverflowOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const myProfile = profiles.find((p) => p.username === currentUser);

  const sorted = [...profiles].sort((a, b) => {
    const pa = presence.find((pr) => pr.sysUser === a.username);
    const pb = presence.find((pr) => pr.sysUser === b.username);
    if (pa?.online && !pb?.online) return -1;
    if (!pa?.online && pb?.online) return 1;
    return (pa?.onlineSinceMs ?? 0) - (pb?.onlineSinceMs ?? 0);
  });

  const onlineProfiles = sorted.filter((p) => {
    const pres = presence.find((pr) => pr.sysUser === p.username);
    return pres?.online ?? false;
  });
  const showOverflow = onlineProfiles.length > 2;
  const visibleChips = showOverflow ? [] : onlineProfiles;
  const overflowUsers = showOverflow ? onlineProfiles : [];

  const renderChip = (p: Profile) => {
    const isMe = p.username === currentUser;
    const myPingCount = isMe ? unreadPings : 0;
    const pres = presence.find((pr) => pr.sysUser === p.username);
    const online = pres?.online ?? false;
    return (
      <ChipBtn
        key={p.username}
        $accent={p.accentColor}
        $isMe={isMe}
        onClick={() => setOpenProfile(p)}
        title={`${p.displayName}${myPingCount > 0 ? ` · ${myPingCount} unread ping${myPingCount !== 1 ? "s" : ""}` : ""}`}
      >
        <span style={{ position: "relative", display: "block", flexShrink: 0 }}>
          <UserAvatar profile={p} size={26} />
          <PresenceDot $online={online} />
        </span>
        {myPingCount > 0 && (
          <PingBadge $accent={p.accentColor}>
            {myPingCount > 9 ? "9+" : myPingCount}
          </PingBadge>
        )}
      </ChipBtn>
    );
  };

  const isStaff = useIsStaff();
  // Which links this user hid from the balloon menu (server-stored per user).
  const [hiddenLinks, setHiddenLinks] = useState<string[]>([]);
  const [pickingLinks, setPickingLinks] = useState(false);
  // Site switcher: TGV Dashboard + the villager sites this user is connected to.
  const [mySites, setMySites] = useState<{ id: string; label: string; href: string; hq?: boolean }[]>([]);
  // App modes (Village / Backend …) this member may switch into — same rows as tgv.com's balloon.
  const [appModes, setAppModes] = useState<string[]>([]);
  const inApp = typeof navigator !== "undefined" && navigator.userAgent.includes("TGVApp/");
  // ★ default site — the same pref the TGV app's Home screen sets (member_app_prefs).
  const [defaultSiteId, setDefaultSiteId] = useState<string | null>(null);
  const setDefaultSite = (siteId: string | null) => {
    const prev = defaultSiteId;
    setDefaultSiteId(siteId);
    fetch("/api/users/my-sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ defaultSiteId: siteId }) })
      .then((r) => { if (!r.ok) setDefaultSiteId(prev); })
      .catch(() => setDefaultSiteId(prev));
  };
  // Office Links accordion (+/−), remembered per browser.
  const [linksOpen, setLinksOpen] = useState(true);
  useEffect(() => {
    try { if (window.localStorage.getItem("tgv-office-menu-links-open") === "0") setLinksOpen(false); } catch { /* */ }
  }, []);
  const toggleLinksOpen = () => setLinksOpen((o) => {
    try { window.localStorage.setItem("tgv-office-menu-links-open", o ? "0" : "1"); } catch { /* */ }
    return !o;
  });
  useEffect(() => {
    fetch("/api/users/my-sites").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (Array.isArray(d?.sites)) setMySites(d.sites);
      setDefaultSiteId(typeof d?.defaultSiteId === "string" ? d.defaultSiteId : null);
      if (Array.isArray(d?.appModes)) setAppModes(d.appModes);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    fetch("/api/users/nav-menu").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (Array.isArray(d?.hidden)) setHiddenLinks(d.hidden);
    }).catch(() => {});
  }, []);
  const toggleLink = (key: string) => {
    const next = hiddenLinks.includes(key) ? hiddenLinks.filter((k) => k !== key) : [...hiddenLinks, key];
    setHiddenLinks(next);
    fetch("/api/users/nav-menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden: next }),
    }).catch(() => {});
  };
  const allLinks = [
    ...navLinks.map((l) => ({ key: l.label, label: l.label })),
    ...menuTools.filter((t) => !t.staffOnly || isStaff).map((t) => ({ key: t.key, label: t.menuLabel ?? t.title })),
  ];
  // Menu content: the Dashboard link, then every office tool straight from
  // the tile registry — drawers/modals dispatch their window events, pages navigate.
  // Every Office link lives INSIDE its tile: one "Office Links" ADDM (gear = pick links, +/− = fold).
  const officeLinkItems = [
    ...navLinks.filter((l) => !hiddenLinks.includes(l.label)).map((l) => ({ label: l.label, href: l.href })),
    // Staff-only tools (Fundraiser) are listed for roster staff alone.
    ...menuTools.filter((t) => (!t.staffOnly || isStaff) && !hiddenLinks.includes(t.key)).map((t) => {
      const href = tileHref(t.action);
      return {
        label: t.menuLabel ?? t.title,
        href,
        accent: colors[t.glow],
        onSelect: href ? undefined : () => dispatchTileAction(t.action),
      };
    }),
  ];
  const HQ = "https://tinyglobalvillage.com";
  const switchItems = inApp
    ? [
        { label: "Home", href: "tgv://home" },
        ...(appModes.includes("village") ? [{ label: "Village", href: "tgv://mode/village" }] : []),
        { label: "Open in new window", href: "tgv://mode/office?new=1" },
      ]
    : []; // Backend lives in the Sites list (web → the download page, the app → its Backend view).
  const sections: TgvNavSection[] = [
    ...(switchItems.length ? [{ key: "switch-app", title: inApp ? "TGV app" : "Switch to", items: switchItems }] : []),
    {
      key: "office-links",
      title: pickingLinks ? "Pick your links" : "Office Links",
      items: pickingLinks ? [] : officeLinkItems,
      addm: {
        open: linksOpen,
        onToggle: toggleLinksOpen,
        actions: (
          <IconButton
            label={pickingLinks ? "Done picking" : "Pick menu links"}
            pressed={pickingLinks}
            onClick={() => { setPickingLinks((p) => !p); if (!linksOpen) toggleLinksOpen(); }}
          >
            <SettingsIcon size={12} />
          </IconButton>
        ),
        extra: pickingLinks
          ? allLinks.map((l) => {
              const on = !hiddenLinks.includes(l.key);
              return (
                <PickRow key={l.key} type="button" role="menuitemcheckbox" aria-checked={on} $on={on} onClick={() => toggleLink(l.key)}>
                  <PickBox $on={on}>{on ? "✓" : ""}</PickBox>
                  {l.label}
                </PickRow>
              );
            })
          : undefined,
      },
    },
  ];

  return (
    <>
      <TgvNav
        context="dashboard"
        sections={sections}
        accent={colors.pink}
        accentRgb={rgb.pink}
        maxWidth="80rem"
        suppress={embedded || popout}
        // Office draws its own arrows (⌘[ / ⌘]) — the bar's built-in pair made two sets.
        historyNav={false}
        // No Hide Menu tab on Office (Gio 2026-11-25).
        hideToggle={false}
        menuHeader={
          <>
            {/* Sites — the same searchable switcher the TGV dashboard bar uses (SBDM). Office
                itself isn't listed: you're already here. Gio 2026-11-25. */}
            {(mySites.some((st) => !st.hq) || appModes.includes("backend")) && (
              <SitesRow style={{ "--ddm-accent": colors.pink, "--ddm-accent-rgb": rgb.pink } as CSSProperties}>
                <SBDM
                  // Gio 2026-11-25: no "TGV / TGV Dashboard" row (redundant) — Backend first, then your sites.
                  items={[
                    ...(appModes.includes("backend") ? [{ key: "__backend__", label: "Backend", noStar: true }] : []),
                    ...mySites.filter((st) => !st.hq).map((st) => ({ key: st.id, label: st.label, group: "Your sites" })),
                  ]}
                  onSelect={(key) => {
                    if (key === "__backend__") { window.location.href = inApp ? "tgv://mode/backend" : `${HQ}/en/download`; return; }
                    const st = mySites.find((x) => x.id === key);
                    if (st) window.location.href = st.href;
                  }}
                  triggerLabel="Sites"
                  placeholder="Sites"
                  ariaLabel="Switch to a site's dashboard"
                  searchPlaceholder="Search dashboards…"
                  align="left"
                  star={{ value: defaultSiteId, onChange: setDefaultSite, caption: "★ opens at sign-in · none = ask each time" }}
                />
              </SitesRow>
            )}
          </>
        }
        leftSlot={
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <ArrowBtn onClick={back} disabled={!canBack} title="Back (⌘[ / Alt+←)">‹</ArrowBtn>
            <ArrowBtn onClick={forward} disabled={!canForward} title="Forward (⌘] / Alt+→)">›</ArrowBtn>
          </div>
        }
        centerSlot={
          <Tooltip label="Sign someone up">
            <SignUpBtn type="button" onClick={() => dispatchTileAction({ event: "open-signup" })}>Sign Up</SignUpBtn>
          </Tooltip>
        }
        rightSlot={
          <>
            {visibleChips.map(renderChip)}
            {showOverflow && (
              <div ref={overflowRef} style={{ position: "relative" }}>
                <OverflowBtn
                  $open={overflowOpen}
                  onClick={() => setOverflowOpen((p) => !p)}
                  title={`${overflowUsers.length} user${overflowUsers.length !== 1 ? "s" : ""} online`}
                >
                  <MembersIcon size={12} />
                  <span>{overflowUsers.length}</span>
                </OverflowBtn>
                {overflowOpen && (
                  <OverflowMenu>
                    {overflowUsers.map((p) => {
                      const isMe = p.username === currentUser;
                      const pres = presence.find((pr) => pr.sysUser === p.username);
                      const online = pres?.online ?? false;
                      return (
                        <OverflowItem
                          key={p.username}
                          $accent={p.accentColor}
                          $isMe={isMe}
                          onClick={() => { setOpenProfile(p); setOverflowOpen(false); }}
                        >
                          <span style={{ position: "relative", display: "block", flexShrink: 0 }}>
                            <UserAvatar profile={p} size={22} />
                            <PresenceDot $online={online} />
                          </span>
                          <OverflowName $accent={p.accentColor}>{p.displayName}</OverflowName>
                        </OverflowItem>
                      );
                    })}
                  </OverflowMenu>
                )}
              </div>
            )}
            <LDM size={32} />
            <SignOutBtn onClick={() => { clearAllDrawerState(); signOut({ callbackUrl: "/login" }); }} title="Sign out of TGV Office">
              <span>⏏</span>
              <DesktopOnly>Sign out</DesktopOnly>
            </SignOutBtn>
          </>
        }
      />

      {openProfile && myProfile && (
        <ProfileModal
          profile={openProfile}
          profiles={profiles}
          memos={memos}
          pings={pings}
          currentUser={currentUser}
          onClose={() => setOpenProfile(null)}
          onRefresh={loadUserData}
        />
      )}
    </>
  );
}

export default function TopNav() {
  return (
    <Suspense fallback={null}>
      <TopNavInner />
    </Suspense>
  );
}
