"use client";

/**
 * Ringtone + browser-notifications section for the Front Desk SystemToolsModal.
 *
 * Settings persist in localStorage:
 *   frontdesk:ringtone-profile        — which RingProfile to play on inbound
 *   frontdesk:notifications-enabled   — "true" | "false"; gates Notification API
 *
 * Browser notifications also need the user to grant Notification.permission;
 * we expose a button to request it.
 */

import { useCallback, useEffect, useState } from "react";
import {
  startInboundRing,
  stopInboundRing,
  RING_PROFILE_LABELS,
  RING_PROFILE_KEY,
  NOTIFICATIONS_ENABLED_KEY,
  type RingProfile,
} from "@/lib/frontdesk/ringTones";
import { Wrap, Row, Label, Hint, Select, Btn, ToggleTrack, ToggleKnob, Status } from "./RingtoneSection.styles";

type NotifPermission = "default" | "granted" | "denied" | "unsupported";

export default function RingtoneSection() {
  const [profile, setProfile] = useState<RingProfile>("classic");
  const [notifsEnabled, setNotifsEnabled] = useState<boolean>(true);
  const [permission, setPermission] = useState<NotifPermission>("default");
  const [status, setStatus] = useState<string>("");
  const [statusTone, setStatusTone] = useState<"ok" | "err" | undefined>();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(RING_PROFILE_KEY) as RingProfile | null;
    if (saved && saved in RING_PROFILE_LABELS) setProfile(saved);
    const notifPref = window.localStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
    setNotifsEnabled(notifPref !== "false");
    if (!("Notification" in window)) setPermission("unsupported");
    else setPermission(Notification.permission as NotifPermission);
  }, []);

  const saveProfile = useCallback((next: RingProfile) => {
    setProfile(next);
    window.localStorage.setItem(RING_PROFILE_KEY, next);
    setStatus(`Ringtone set to ${RING_PROFILE_LABELS[next]}.`);
    setStatusTone("ok");
  }, []);

  const previewRing = useCallback(() => {
    stopInboundRing();
    startInboundRing(profile);
    setTimeout(stopInboundRing, 4000);
  }, [profile]);

  const requestNotifPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      setStatus("Browser does not support notifications.");
      setStatusTone("err");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result as NotifPermission);
      if (result === "granted") {
        setStatus("Browser notifications enabled.");
        setStatusTone("ok");
      } else if (result === "denied") {
        setStatus(
          "Browser blocked notifications. Re-enable in site settings (lock icon in address bar)."
        );
        setStatusTone("err");
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err));
      setStatusTone("err");
    }
  }, []);

  const flipNotifs = useCallback((next: boolean) => {
    setNotifsEnabled(next);
    window.localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, next ? "true" : "false");
  }, []);

  return (
    <Wrap>
      <Row>
        <div>
          <Label>Ringtone</Label>
          <Hint>Played on every inbound call until you accept or decline.</Hint>
        </div>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <Select value={profile} onChange={(e) => saveProfile(e.target.value as RingProfile)}>
            {(Object.keys(RING_PROFILE_LABELS) as RingProfile[]).map((p) => (
              <option key={p} value={p}>{RING_PROFILE_LABELS[p]}</option>
            ))}
          </Select>
          <Btn onClick={previewRing}>▶ Preview</Btn>
        </div>
      </Row>

      <Row>
        <div>
          <Label>Browser notifications</Label>
          <Hint>
            {permission === "unsupported"
              ? "Not supported by this browser."
              : permission === "granted"
                ? "Allowed by browser. Toggle off to silence the alert without losing audio ring."
                : permission === "denied"
                  ? "Blocked by browser — re-enable in site settings."
                  : "Click 'Allow' to enable popup alerts on incoming calls."}
          </Hint>
        </div>
        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
          {permission === "default" && (
            <Btn $variant="primary" onClick={requestNotifPermission}>Allow</Btn>
          )}
          {permission === "granted" && (
            <ToggleTrack
              type="button"
              $on={notifsEnabled}
              aria-pressed={notifsEnabled}
              onClick={() => flipNotifs(!notifsEnabled)}
            >
              <ToggleKnob $on={notifsEnabled} />
            </ToggleTrack>
          )}
        </div>
      </Row>

      {status && <Status $tone={statusTone}>{status}</Status>}
    </Wrap>
  );
}
