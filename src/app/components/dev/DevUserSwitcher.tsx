/**
 * DEV MODE — draggable left-edge drawer for switching effective user.
 *
 * Ported from @tgv/module-dashboard DevUserSwitcher and adapted to office's
 * username-keyed user store. Mounted globally from src/app/layout.tsx when
 * (admin + dev-switcher-enabled + user's `dev-drawer-on` localStorage flag).
 *
 * Switching a user POSTs to /api/dev/impersonate which sets a cookie; then
 * we reload so server components and API routes see the new effective user.
 */
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { clearAllDrawerState } from "../../lib/drawerPersist";
import { Root, TabBtn, TabDot, Panel, PanelHeader, PanelTitle, CloseBtn, SectionLabel, CurrentRow, Username, RoleBadge, UserSelect, Divider, RestoreBtn, LogoutBtn } from "./DevUserSwitcher.styles";

type DemoUser = {
  username: string;
  displayName: string;
  email: string;
  role: string;
};

const STORAGE_KEY = "dev-switcher-top";

function readImpersonatedUsername(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)__dev_impersonate_username=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

type Props = {
  /** Real logged-in admin's username (from the JWT) — used to show who the "real you" is. */
  adminUsername: string;
};

export default function DevUserSwitcher({ adminUsername }: Props) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  const [impersonated, setImpersonated] = useState<string | null>(null);

  const [topY, setTopY] = useState(() => {
    if (typeof window === "undefined") return 200;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? Math.min(Number(saved), window.innerHeight - 60) : 200;
  });
  const dragging = useRef(false);
  const dragOffset = useRef(0);

  useEffect(() => {
    setImpersonated(readImpersonatedUsername());
  }, []);

  const loadUsers = useCallback(async () => {
    if (loaded) return;
    try {
      const res = await fetch("/api/dev/demo-users");
      if (!res.ok) return;
      const data = (await res.json()) as { users: DemoUser[] };
      setUsers(data.users ?? []);
      setLoaded(true);
    } catch { /* ignore */ }
  }, [loaded]);

  useEffect(() => { void loadUsers(); }, [loadUsers]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    dragOffset.current = e.clientY - topY;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [topY]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    const next = Math.max(20, Math.min(window.innerHeight - 60, e.clientY - dragOffset.current));
    setTopY(next);
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    const next = Math.max(20, Math.min(window.innerHeight - 60, e.clientY - dragOffset.current));
    setTopY(next);
    localStorage.setItem(STORAGE_KEY, String(next));
  }, []);

  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const handleTabPointerDown = useCallback((e: React.PointerEvent) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
    onPointerDown(e);
  }, [onPointerDown]);

  const handleTabPointerUp = useCallback((e: React.PointerEvent) => {
    const start = pointerStart.current;
    onPointerUp(e);
    if (start) {
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (dx < 5 && dy < 5) {
        setOpen(true);
        void loadUsers();
      }
    }
    pointerStart.current = null;
  }, [onPointerUp, loadUsers]);

  function handleClose() {
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 200);
  }

  async function switchToUsername(username: string) {
    if (switching) return;
    setSwitching(username);
    try {
      if (username === adminUsername) {
        await fetch("/api/dev/impersonate", { method: "DELETE" });
      } else {
        await fetch("/api/dev/impersonate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });
      }
      window.location.reload();
    } catch {
      setSwitching(null);
    }
  }

  const sortedUsers = useMemo(() => {
    const admins = users.filter((u) => u.role === "admin");
    const others = users.filter((u) => u.role !== "admin");
    return [...admins, ...others];
  }, [users]);

  const activeUsername = impersonated ?? adminUsername;
  const activeRecord = users.find((u) => u.username === activeUsername);
  const displayName = activeRecord?.displayName ?? activeUsername;
  const currentRole = activeRecord?.role ?? (impersonated ? "member" : "admin");

  return (
    <Root $top={topY} onPointerMove={onPointerMove}>
      {open ? (
        <Panel $closing={closing}>
          <PanelHeader>
            <PanelTitle>Dev Mode</PanelTitle>
            <CloseBtn type="button" onClick={handleClose}>✕</CloseBtn>
          </PanelHeader>

          <CurrentRow>
            <Username>{displayName}</Username>
            <RoleBadge $role={currentRole}>{currentRole}</RoleBadge>
          </CurrentRow>

          <SectionLabel>Switch User</SectionLabel>
          {loaded ? (
            <UserSelect
              value={activeUsername}
              disabled={switching !== null}
              onChange={(e) => void switchToUsername(e.target.value)}
            >
              {sortedUsers.map((u) => (
                <option key={u.username} value={u.username}>
                  {u.displayName} ({u.role})
                </option>
              ))}
            </UserSelect>
          ) : (
            <UserSelect disabled>
              <option>Loading…</option>
            </UserSelect>
          )}
          {switching && (
            <span style={{ fontSize: 10, color: "rgba(0,228,253,0.5)" }}>Switching…</span>
          )}

          {impersonated && (
            <RestoreBtn
              type="button"
              disabled={switching !== null}
              onClick={() => void switchToUsername(adminUsername)}
            >
              ↺ Restore admin
            </RestoreBtn>
          )}

          <Divider />

          <LogoutBtn type="button" onClick={async () => { clearAllDrawerState(); await fetch("/api/auth/logout", { method: "POST" }).catch(() => {}); signOut({ callbackUrl: "/login" }); }}>
            Sign Out
          </LogoutBtn>
        </Panel>
      ) : (
        <TabBtn
          type="button"
          onPointerDown={handleTabPointerDown}
          onPointerUp={handleTabPointerUp}
          onClick={(e) => e.preventDefault()}
        >
          <TabDot />
          DEV
        </TabBtn>
      )}
    </Root>
  );
}
