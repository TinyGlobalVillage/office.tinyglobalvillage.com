"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import styled from "styled-components";
import { getAvPrimed, primeAvPermission } from "@tgv/module-video-calls/meetings/av/avPermission";
import useCallToken from "./useCallToken";

// One call engine everywhere (Gio 2026-12-07): Office calls run on the shared call package —
// the same stage, bar, device menus, noise filter, background and line watch as TIM calls and
// Meetings. Office keeps its own rooms, tokens, rings and drawer layout around it.
const SharedCall = dynamic(() => import("@tgv/module-video-calls/tim/TimCallSurface"), { ssr: false });

export type CallSurfaceProps = {
  room: string;
  mode?: "active" | "observer";
  layout?: "full" | "strip";
  /** Initial camera publish state. Defaults to false when mode="observer", true otherwise. */
  video?: boolean;
  onLeave?: () => void;
  children?: React.ReactNode;
};

const Wrap = styled.div<{ $layout: "full" | "strip" }>`
  overflow: hidden;
  position: relative;
  display: flex;

  ${p => p.$layout === "full"
    ? `flex: 1; min-height: 0;`
    : `flex: 0 0 24rem; min-height: 14rem;`}

  --lk-bg: var(--t-bg);
  --lk-fg: var(--t-text);
`;

const SharedPad = styled.div`
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
`;

const StatusPad = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  font-size: 0.8125rem;
  color: var(--t-textMuted);
  text-align: center;
`;

const ErrorPad = styled(StatusPad)`
  color: #f87171;
`;

const FriendlyError: Record<string, string> = {
  banned:       "You were removed from this room and can't rejoin.",
  full:         "This room is full.",
  forbidden:    "You don't have access to this room.",
  "not-found":  "That room no longer exists.",
  unauthorized: "Sign in to join this call.",
  server:       "Call server unavailable — try again in a moment.",
  unknown:      "Couldn't connect to the call.",
};

export default function CallSurface({
  room,
  mode = "active",
  layout = "full",
  video,
  onLeave,
  children,
}: CallSurfaceProps) {
  const { token, url, error, loading } = useCallToken(room);
  const observer = mode === "observer";
  const initialVideo = video ?? !observer;
  const initialAudio = !observer;

  // Meet's av primer (one getUserMedia({audio,video}) = ONE browser prompt).
  // Hold connect until it settles so LiveKit's per-device acquisition lands on
  // an already-answered permission instead of prompting mic and camera
  // separately. Observers publish nothing at join; priming re-runs on the flip
  // to active so the in-room toggles can't double-prompt later either.
  const [avSettled, setAvSettled] = useState(() => getAvPrimed());
  useEffect(() => {
    if (observer || getAvPrimed()) {
      setAvSettled(true);
      return;
    }
    let alive = true;
    void primeAvPermission().finally(() => { if (alive) setAvSettled(true); });
    return () => { alive = false; };
  }, [observer]);

  const body = useMemo(() => {
    if (error) {
      return <ErrorPad>✕ {FriendlyError[error.code] ?? error.message}</ErrorPad>;
    }
    if (loading || !token || !url) {
      return <StatusPad>Connecting…</StatusPad>;
    }
    if (!avSettled) {
      return <StatusPad>Waiting for camera &amp; microphone permission…</StatusPad>;
    }
    return (
      <SharedPad>
        <SharedCall
          token={token}
          url={url}
          video={initialVideo}
          audio={initialAudio}
          title="Call"
          emptyLabel="Nobody else is here yet."
          leaveButton
          onLeft={onLeave}
          onDropped={onLeave}
        />
        {children}
      </SharedPad>
    );
  }, [token, url, error, loading, avSettled, initialVideo, initialAudio, onLeave, children]);

  return <Wrap $layout={layout} data-call-room={room}>{body}</Wrap>;
}
