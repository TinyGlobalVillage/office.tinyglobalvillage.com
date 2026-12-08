"use client";

import { useEffect, useState } from "react";
import { Wrapper, DotGroup, Dot, NameLabel, Tooltip, TooltipName, TooltipLabel } from "./PresenceDots.styles";

export type UserPresence = {
  sysUser: string;
  displayName: string;
  online: boolean;
  sessions: number;
  lastSeen: string | null;
  via: "ssh" | "web" | "ssh+web" | null;
  onlineSinceMs: number | null;
};

const USER_COLOR: Record<string, string> = {
  admin: "#ff4ecb",
  marmar: "#00bfff",
};

/* ── Component ─────────────────────────────────────────────── */

export default function PresenceDots() {
  const [presence, setPresence] = useState<UserPresence[]>([]);

  const poll = async () => {
    try {
      const res = await fetch("/api/presence");
      if (res.ok) setPresence(await res.json());
    } catch {
      /* stale data stays */
    }
  };

  useEffect(() => {
    poll();
    const id = setInterval(poll, 30_000);
    return () => clearInterval(id);
  }, []);

  if (presence.length === 0) return null;

  return (
    <Wrapper>
      {presence.map((u) => (
        <PresenceDotItem key={u.sysUser} user={u} color={USER_COLOR[u.sysUser] ?? "#fff"} />
      ))}
    </Wrapper>
  );
}

function PresenceDotItem({ user, color }: { user: UserPresence; color: string }) {
  const dotColor = user.online ? color : "#4b5563";
  const label = user.online
    ? user.via === "ssh+web"
      ? `${user.sessions} ssh + browser`
      : user.via === "ssh"
      ? `${user.sessions} ssh session${user.sessions !== 1 ? "s" : ""}`
      : "browser"
    : user.lastSeen
    ? `Last seen ${user.lastSeen}`
    : "Offline";

  return (
    <DotGroup>
      <Dot $color={dotColor} $online={user.online} />
      <NameLabel $online={user.online}>{user.displayName}</NameLabel>

      <Tooltip data-tooltip $dotColor={dotColor}>
        <TooltipName $color={dotColor}>{user.displayName}</TooltipName>
        <TooltipLabel>{label}</TooltipLabel>
      </Tooltip>
    </DotGroup>
  );
}
