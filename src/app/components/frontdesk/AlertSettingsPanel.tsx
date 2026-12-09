"use client";

/**
 * AlertSettingsPanel — the reusable "alert preferences" content group.
 *
 * One self-contained panel (loads + saves the current user's
 * user_alert_settings via /api/utils/personal-alerts/settings) reused in TWO
 * places: the Front Desk gear modal (AlertSettingsModal) and the Profile
 * ("Alert preferences" section). Email preferences are front-and-centre.
 *
 * Gold labels + white inputs + neon DDMs, matching the alerts calendar.
 */

import { useCallback, useEffect, useState } from "react";
import NeonSelect from "./NeonSelect";
import {
  ALL_CHANNELS,
  ALL_RECURRENCES,
  type AlertChannel,
  type AlertRecurrence,
  type AlertVisibility,
  type EmailFromMode,
} from "@tgv/module-calendar/alerts/types";
import { getSettings, updateSettings } from "@tgv/module-calendar/alerts/client";
import { Wrap, Field, Label, Hint, ChanRow, Chk, Master, EmailBox, Foot, SaveBtn, Saved, TextInput, ResetLink } from "./AlertSettingsPanel.styles";

const TZ_OPTIONS = [
  "America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York",
  "Europe/London", "Europe/Lisbon", "Europe/Paris", "Asia/Tokyo", "Australia/Sydney", "UTC",
];
const EMAIL_FROM_OPTIONS: { value: EmailFromMode; label: string }[] = [
  { value: "own_fastmail", label: "Your Fastmail" },
  { value: "system", label: "TGV system (no-reply@tinyglobalvillage.com)" },
  { value: "pick_at_compose", label: "Ask me each time" },
];

function detectTz(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; }
}

type Props = { onSaved?: () => void };

export default function AlertSettingsPanel({ onSaved }: Props) {
  const [enabled, setEnabled] = useState(true);
  const [channels, setChannels] = useState<AlertChannel[]>(["dashboard"]);
  const [emailFromMode, setEmailFromMode] = useState<EmailFromMode>("own_fastmail");
  const [alertEmail, setAlertEmail] = useState<string>("");
  const [defaultEmail, setDefaultEmail] = useState<string>("");
  const [timezone, setTimezone] = useState<string>(detectTz());
  const [recurrence, setRecurrence] = useState<AlertRecurrence>("none");
  const [visibility, setVisibility] = useState<AlertVisibility>("personal");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    const s = await getSettings().catch(() => null);
    if (s) {
      setEnabled(s.enabled);
      setChannels(s.default_channels as AlertChannel[]);
      setEmailFromMode(s.default_email_from_mode as EmailFromMode);
      setAlertEmail((s as { alert_email?: string | null }).alert_email ?? "");
      setTimezone(s.timezone || detectTz());
      setRecurrence(s.default_recurrence as AlertRecurrence);
      setVisibility(s.default_visibility as AlertVisibility);
    } else {
      setTimezone(detectTz());
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Default the recipient field to the signed-in user's canonical staff email.
  useEffect(() => {
    fetch("/api/frontdesk/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => { if (me?.email) setDefaultEmail(me.email); })
      .catch(() => {});
  }, []);

  const toggleChan = (c: AlertChannel) =>
    setChannels((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  async function save() {
    if (channels.length === 0) return;
    setBusy(true);
    setSaved(false);
    try {
      await updateSettings({
        default_channels: channels,
        default_recurrence: recurrence,
        default_visibility: visibility,
        default_email_from_mode: emailFromMode,
        alert_email: alertEmail.trim() || null,
        timezone,
        enabled,
      });
      setSaved(true);
      onSaved?.();
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setBusy(false);
    }
  }

  const tzOptions = [...new Set([...TZ_OPTIONS, detectTz()])].map((t) => ({ value: t, label: t }));
  const emailOn = channels.includes("email");

  return (
    <Wrap>
      <Field>
        <Master>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Alerts are ON for me
        </Master>
        <Hint>Master switch — turn every one of your alerts off without deleting them.</Hint>
      </Field>

      <Field>
        <Label>Default channels for new alerts</Label>
        <ChanRow>
          {ALL_CHANNELS.map((c) => (
            <Chk key={c}>
              <input type="checkbox" checked={channels.includes(c)} onChange={() => toggleChan(c)} />
              {c}
            </Chk>
          ))}
        </ChanRow>
      </Field>

      <EmailBox>
        <Label>Email preferences</Label>
        <Hint>
          {emailOn
            ? "New alerts include email by default. Emails send from the address below."
            : "Add “email” to your default channels above to get alerts by email. This sets the sender."}
        </Hint>
        <Field>
          <Label>Email sends from</Label>
          <NeonSelect
            value={emailFromMode}
            options={EMAIL_FROM_OPTIONS}
            maxWidth="24rem"
            onChange={(v) => setEmailFromMode(v as EmailFromMode)}
          />
        </Field>
        <Field>
          <Label>Send my alerts to</Label>
          <TextInput
            type="email"
            value={alertEmail}
            placeholder={defaultEmail || "you@tinyglobalvillage.com"}
            onChange={(e) => setAlertEmail(e.target.value)}
          />
          <Hint>
            {alertEmail.trim()
              ? "Alerts assigned to you are delivered to this address."
              : `Defaults to your staff email${defaultEmail ? ` (${defaultEmail})` : ""}.`}
          </Hint>
          {alertEmail.trim() && defaultEmail && (
            <ResetLink type="button" onClick={() => setAlertEmail("")}>
              Use my staff email ({defaultEmail})
            </ResetLink>
          )}
        </Field>
      </EmailBox>

      <Field>
        <Label>Timezone</Label>
        <NeonSelect value={timezone} options={tzOptions} maxWidth="18rem" onChange={setTimezone} />
      </Field>

      <Field>
        <Label>Default repeat</Label>
        <NeonSelect
          value={recurrence}
          options={ALL_RECURRENCES.map((r) => ({ value: r, label: r }))}
          maxWidth="12rem"
          onChange={(v) => setRecurrence(v as AlertRecurrence)}
        />
      </Field>

      <Field>
        <Label>Default visibility</Label>
        <NeonSelect
          value={visibility}
          options={[
            { value: "personal", label: "Personal (only me)" },
            { value: "team", label: "Team (shared calendar)" },
          ]}
          maxWidth="16rem"
          onChange={(v) => setVisibility(v as AlertVisibility)}
        />
      </Field>

      <Foot>
        <SaveBtn onClick={save} disabled={busy || channels.length === 0}>
          {busy ? "Saving…" : "Save preferences"}
        </SaveBtn>
        {saved && <Saved>✓ Saved</Saved>}
      </Foot>
    </Wrap>
  );
}
