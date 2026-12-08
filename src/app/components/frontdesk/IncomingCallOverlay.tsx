"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CallRecord, Contact } from "@/lib/frontdesk/types";
import { PhoneIcon } from "../icons";
import { useSoftphone } from "@/lib/frontdesk/useSoftphone";
import { ringAudioReady } from "@/lib/frontdesk/ringTones";
import { Backdrop, Panel, SoundHint, Label, NameLine, NumberLine, MetaLine, RingDot, CountdownBar, ButtonRow, ActionBtn } from "./IncomingCallOverlay.styles";

// ── Component ────────────────────────────────────────────────────

const POLL_INTERVAL_MS = 2500;
const DIRECT_RING_WINDOW_SEC = 30;

type IncomingState = { call: CallRecord; contact: Contact | null } | null;

export default function IncomingCallOverlay() {
  const softphone = useSoftphone();
  const [apiState, setApiState] = useState<IncomingState>(null);
  const [busy, setBusy] = useState(false);
  // Accept → media/ICE setup takes a beat; without feedback users re-click
  // thinking it broke (operator feedback 2026-07-03).
  const [accepting, setAccepting] = useState(false);
  // Re-render after a press so the "click to hear the ring" hint drops once sound is unlocked.
  const [, bumpAudio] = useState(0);
  const lastRingKeyRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/frontdesk/calls/incoming");
      if (!res.ok) return;
      const j = await res.json();
      setApiState(j.call ? { call: j.call, contact: j.contact ?? null } : null);
    } catch { /* offline */ }
  }, []);

  useEffect(() => {
    poll();
    const id = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [poll]);

  const sipRing = softphone.incoming && softphone.callState !== "established" && softphone.callState !== "terminated";
  const showSip = Boolean(sipRing);

  // Fresh ring (or ring cleared) → reset the connecting state so the next
  // incoming call gets a live Accept button.
  useEffect(() => {
    if (!sipRing) setAccepting(false);
  }, [sipRing]);
  const showApi = !showSip && Boolean(apiState);
  const ringing = showSip || showApi;
  const ringKey = showSip ? `sip:${softphone.incoming!.from}` : showApi ? `api:${apiState!.call.id}` : null;

  useEffect(() => {
    if (ringing && ringKey !== lastRingKeyRef.current) {
      lastRingKeyRef.current = ringKey;
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio("/sounds/phone-ring.mp3");
          audioRef.current.loop = true;
          audioRef.current.volume = 0.6;
        }
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      } catch { /* ignore */ }
    }
    if (!ringing && audioRef.current) {
      audioRef.current.pause();
      lastRingKeyRef.current = null;
    }
  }, [ringing, ringKey]);

  const actApi = useCallback(async (action: "accept" | "decline" | "passToTeam") => {
    if (!apiState || busy) return;
    setBusy(true);
    try {
      const endpoint = action === "accept"
        ? "/api/frontdesk/calls/answer"
        : "/api/frontdesk/calls/reject";
      const body = action === "accept"
        ? { callId: apiState.call.id }
        : { callId: apiState.call.id, action: action === "passToTeam" ? "passToTeam" : action };
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (action !== "passToTeam") setApiState(null);
      poll();
    } finally {
      setBusy(false);
    }
  }, [apiState, busy, poll]);

  if (showSip) {
    const peerLabel = softphone.incoming!.displayName;
    const peerNum = softphone.incoming!.from;
    return (
      <Backdrop data-tgv-modal="1" onPointerDownCapture={() => setTimeout(() => bumpAudio((n) => n + 1), 50)}>
        <Panel>
          <Label>Incoming call</Label>
          <RingDot><PhoneIcon size={44} /></RingDot>
          <NameLine>{peerLabel}</NameLine>
          <NumberLine>{peerNum}</NumberLine>
          <MetaLine>{accepting ? "Connecting…" : "Ringing (SIP direct)"}</MetaLine>
          {/* The browser holds sound until this tab has had a click; any press here starts the ring. */}
          {!accepting && !ringAudioReady() && <SoundHint>Click anywhere to hear the ring</SoundHint>}
          <CountdownBar $pct={100} />
          <ButtonRow>
            <ActionBtn $variant="decline" disabled={accepting} onClick={() => softphone.hangup()}>Decline</ActionBtn>
            <ActionBtn $variant="team" disabled>Team</ActionBtn>
            <ActionBtn
              $variant="accept"
              disabled={accepting}
              onClick={async () => {
                setAccepting(true);
                try {
                  await softphone.accept();
                  // Surface the live call: open the Front Desk drawer on the
                  // Phone tab (detail-less prefill event = open only, no dial).
                  window.dispatchEvent(new CustomEvent("frontdesk-dial-prefill"));
                } catch {
                  setAccepting(false);
                }
              }}
            >
              {accepting ? "Connecting…" : "Accept"}
            </ActionBtn>
          </ButtonRow>
        </Panel>
      </Backdrop>
    );
  }

  if (!showApi) return null;

  const { call, contact } = apiState!;
  const peerLabel = contact?.name ?? "Unknown caller";
  const startedAtMs = call.ringStartedAt ? new Date(call.ringStartedAt).getTime() : Date.now();
  const elapsedSec = Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000));
  const countdownPct = call.ringTarget === "*"
    ? 100
    : Math.max(0, 100 - (elapsedSec / DIRECT_RING_WINDOW_SEC) * 100);
  const stageText = call.ringTarget === "*"
    ? "Ringing all available users"
    : `Ringing you (${Math.max(0, DIRECT_RING_WINDOW_SEC - elapsedSec)}s until team)`;

  return (
    <Backdrop data-tgv-modal="1">
      <Panel>
        <Label>Incoming call</Label>
        <RingDot><PhoneIcon size={44} /></RingDot>
        <NameLine>{peerLabel}</NameLine>
        <NumberLine>{call.fromE164}</NumberLine>
        <MetaLine>{stageText}</MetaLine>
        <CountdownBar $pct={countdownPct} />
        <ButtonRow>
          <ActionBtn $variant="decline" onClick={() => actApi("decline")} disabled={busy}>
            Decline
          </ActionBtn>
          <ActionBtn $variant="team" onClick={() => actApi("passToTeam")} disabled={busy || call.ringTarget === "*"}>
            Team
          </ActionBtn>
          <ActionBtn $variant="accept" onClick={() => actApi("accept")} disabled={busy}>
            Accept
          </ActionBtn>
        </ButtonRow>
      </Panel>
    </Backdrop>
  );
}
