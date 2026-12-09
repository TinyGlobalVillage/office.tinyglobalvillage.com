"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { colors } from "../../theme";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { type AccountMeta } from "./AccountSwitcher";
import NeonX from "../NeonX";
import { Backdrop, Container, Chrome, ChromeTitle, ChromeActions, SaveDraftDesktop, ScheduleBtn, ScheduleLabel, SendBtn, FieldsWrap, FieldRowWrap, FieldLabel, FromRow, FromSelect, FromOption, FromStatic, CcToggle, SubjectInput, BodyArea, SchedulerBar, SchedulerLabel, SchedulerInput, SchedulerConfirm, MobileDraftBar, MobileDraftBtn, ErrorBar, AddressWrap, AddressField, SuggestionsDropdown, SuggestionItem, SuggestionName, SuggestionEmail } from "./ComposeModal.styles";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type AddressEntry = { name?: string; email: string };

type Props = {
  fromEmail: string;
  fromLabel: string;
  account: string;
  accounts?: AccountMeta[];
  pinVerified: boolean;
  initialTo?: AddressEntry[];
  initialSubject?: string;
  initialBody?: string;
  initialCc?: AddressEntry[];
  inReplyTo?: string;
  references?: string[];
  onClose: () => void;
  onSent: () => void;
};

/* ------------------------------------------------------------------ */
/*  AddressInput                                                       */
/* ------------------------------------------------------------------ */

type AddressInputProps = {
  value: string;
  onChange: (v: string) => void;
  account: string;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
};

function AddressInput({ value, onChange, account, placeholder, inputRef }: AddressInputProps) {
  const [suggestions, setSuggestions] = useState<{ name?: string; email: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getLastToken = (raw: string) => {
    const parts = raw.split(/[,;]/);
    return parts[parts.length - 1].trim();
  };
  const replaceLastToken = (raw: string, replacement: string) => {
    const parts = raw.split(/[,;]/);
    parts[parts.length - 1] = " " + replacement;
    return parts.join(",").replace(/^,\s*/, "") + ", ";
  };

  const fetchSuggestions = useCallback(
    (q: string) => {
      if (!q || q.length < 1) {
        setSuggestions([]);
        setOpen(false);
        return;
      }
      fetch(`/api/email/contacts?account=${account}&q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d: { contacts?: { name?: string; email: string }[] }) => {
          const results = d.contacts ?? [];
          setSuggestions(results);
          setOpen(results.length > 0);
          setActiveIdx(0);
        })
        .catch(() => {});
    },
    [account],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    const token = getLastToken(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(token), 120);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    }
    if (e.key === "Enter" || e.key === "Tab") {
      if (suggestions[activeIdx]) {
        e.preventDefault();
        pick(suggestions[activeIdx]);
      }
    }
    if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const pick = (contact: { name?: string; email: string }) => {
    const label = contact.name ? `${contact.name} <${contact.email}>` : contact.email;
    onChange(replaceLastToken(value, label));
    setSuggestions([]);
    setOpen(false);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <AddressWrap ref={containerRef}>
      <AddressField
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          const t = getLastToken(value);
          if (t) fetchSuggestions(t);
        }}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
      {open && suggestions.length > 0 && (
        <SuggestionsDropdown>
          {suggestions.map((c, i) => (
            <SuggestionItem
              key={c.email}
              $active={i === activeIdx}
              $last={i === suggestions.length - 1}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c);
              }}
              onMouseEnter={() => setActiveIdx(i)}
            >
              {c.name && <SuggestionName>{c.name}</SuggestionName>}
              <SuggestionEmail>{c.email}</SuggestionEmail>
            </SuggestionItem>
          ))}
        </SuggestionsDropdown>
      )}
    </AddressWrap>
  );
}

/* ------------------------------------------------------------------ */
/*  FieldRow                                                           */
/* ------------------------------------------------------------------ */

function FieldRow({
  label,
  children,
  extra,
}: {
  label: string;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <FieldRowWrap>
      <FieldLabel>{label}</FieldLabel>
      {children}
      {extra}
    </FieldRowWrap>
  );
}

/* ------------------------------------------------------------------ */
/*  ComposeModal                                                       */
/* ------------------------------------------------------------------ */

export default function ComposeModal({
  fromEmail,
  fromLabel,
  account,
  accounts = [],
  pinVerified,
  initialTo = [],
  initialSubject = "",
  initialBody = "",
  initialCc = [],
  inReplyTo,
  references,
  onClose,
  onSent,
}: Props) {
  const [fromKey, setFromKey] = useState(account);
  const currentFrom = accounts.find((a) => a.key === fromKey) ?? {
    key: account,
    email: fromEmail,
    label: fromLabel,
  };

  const [to, setTo] = useState(initialTo.map((a) => a.email).join(", "));
  const [cc, setCc] = useState(initialCc.map((a) => a.email).join(", "));
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [showCc, setShowCc] = useState(initialCc.length > 0);
  const [showBcc, setShowBcc] = useState(false);
  const [sending, setSending] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const toRef = useRef<HTMLInputElement>(null);

  useEscapeToClose({ open: true, onClose });

  useEffect(() => {
    toRef.current?.focus();
  }, []);

  const parseAddresses = (raw: string): AddressEntry[] =>
    raw
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ({ email: s }));

  const send = async () => {
    if (!to.trim()) {
      setError("Recipient required.");
      return;
    }
    if (!subject.trim()) {
      setError("Subject required.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: currentFrom.key,
          to: parseAddresses(to),
          cc: showCc && cc ? parseAddresses(cc) : [],
          bcc: showBcc && bcc ? parseAddresses(bcc) : [],
          subject,
          textBody: body,
          inReplyTo,
          references,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        onSent();
        onClose();
      } else setError(data.error ?? "Failed to send.");
    } catch {
      setError("Network error.");
    } finally {
      setSending(false);
    }
  };

  const saveDraft = async () => {
    if (!subject.trim() && !body.trim() && !to.trim()) {
      onClose();
      return;
    }
    setSavingDraft(true);
    setError(null);
    try {
      const res = await fetch("/api/email/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: currentFrom.key,
          to: to ? parseAddresses(to) : [],
          cc: showCc && cc ? parseAddresses(cc) : [],
          bcc: showBcc && bcc ? parseAddresses(bcc) : [],
          subject,
          textBody: body,
        }),
      });
      const data = await res.json();
      if (data.ok) onClose();
      else setError(data.error ?? "Failed to save draft.");
    } catch {
      setError("Network error.");
    } finally {
      setSavingDraft(false);
    }
  };

  const scheduleEmail = async () => {
    if (!to.trim()) {
      setError("Recipient required.");
      return;
    }
    if (!subject.trim()) {
      setError("Subject required.");
      return;
    }
    if (!scheduleAt) {
      setError("Pick a send time.");
      return;
    }
    setScheduling(true);
    setError(null);
    try {
      const res = await fetch("/api/email/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: currentFrom.key,
          sendAt: new Date(scheduleAt).toISOString(),
          to: parseAddresses(to),
          cc: showCc && cc ? parseAddresses(cc) : [],
          bcc: showBcc && bcc ? parseAddresses(bcc) : [],
          subject,
          textBody: body,
          inReplyTo,
          references,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        onClose();
      } else setError(data.error ?? "Failed to schedule.");
    } catch {
      setError("Network error.");
    } finally {
      setScheduling(false);
    }
  };

  const minSchedule = new Date(Date.now() + 2 * 60 * 1000).toISOString().slice(0, 16);
  const multipleAccounts = accounts.length > 1;

  return (
    <Backdrop onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Container>
        {/* Chrome */}
        <Chrome>
          <ChromeTitle>New Message</ChromeTitle>
          <ChromeActions>
            <SaveDraftDesktop
              onClick={saveDraft}
              disabled={savingDraft || sending || scheduling}
            >
              {savingDraft ? "Saving…" : "Save Draft"}
            </SaveDraftDesktop>
            <ScheduleBtn
              $active={showScheduler}
              onClick={() => setShowScheduler((p) => !p)}
              disabled={sending || savingDraft || scheduling}
              title="Schedule send"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <ScheduleLabel>
                {scheduling ? "Scheduling…" : "Schedule"}
              </ScheduleLabel>
            </ScheduleBtn>
            <SendBtn onClick={send} disabled={sending || savingDraft || scheduling}>
              {sending ? "Sending…" : "Send ↑"}
            </SendBtn>
            <NeonX accent="cyan" onClick={onClose} title="Discard (Esc)" />
          </ChromeActions>
        </Chrome>

        {/* Fields */}
        <FieldsWrap>
          <FromRow>
            <FieldLabel>From</FieldLabel>
            {multipleAccounts ? (
              <FromSelect value={fromKey} onChange={(e) => setFromKey(e.target.value)}>
                {accounts.map((a) => (
                  <FromOption key={a.key} value={a.key}>
                    {a.label} &lt;{a.email}&gt;
                  </FromOption>
                ))}
              </FromSelect>
            ) : (
              <FromStatic>
                {currentFrom.label} &lt;{currentFrom.email}&gt;
              </FromStatic>
            )}
          </FromRow>
          <FieldRow
            label="To"
            extra={
              <div style={{ display: "flex", gap: 8 }}>
                {!showCc && (
                  <CcToggle onClick={() => setShowCc(true)}>+Cc</CcToggle>
                )}
                {!showBcc && (
                  <CcToggle onClick={() => setShowBcc(true)}>+Bcc</CcToggle>
                )}
              </div>
            }
          >
            <AddressInput
              inputRef={toRef}
              value={to}
              onChange={setTo}
              account={currentFrom.key}
              placeholder="recipient@example.com"
            />
          </FieldRow>
          {showCc && (
            <FieldRow label="Cc">
              <AddressInput
                value={cc}
                onChange={setCc}
                account={currentFrom.key}
                placeholder="cc@example.com"
              />
            </FieldRow>
          )}
          {showBcc && (
            <FieldRow label="Bcc">
              <AddressInput
                value={bcc}
                onChange={setBcc}
                account={currentFrom.key}
                placeholder="bcc@example.com"
              />
            </FieldRow>
          )}
          <FieldRow label="Subject">
            <SubjectInput
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
            />
          </FieldRow>
        </FieldsWrap>

        <BodyArea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your message…"
        />

        {showScheduler && (
          <SchedulerBar>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.gold}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <SchedulerLabel>Send at</SchedulerLabel>
            <SchedulerInput
              type="datetime-local"
              value={scheduleAt}
              min={minSchedule}
              onChange={(e) => setScheduleAt(e.target.value)}
            />
            <SchedulerConfirm
              onClick={scheduleEmail}
              disabled={!scheduleAt || scheduling}
            >
              {scheduling ? "Scheduling…" : "Confirm"}
            </SchedulerConfirm>
          </SchedulerBar>
        )}

        <MobileDraftBar>
          <MobileDraftBtn onClick={saveDraft} disabled={savingDraft || sending}>
            {savingDraft ? "Saving…" : "Save Draft"}
          </MobileDraftBtn>
        </MobileDraftBar>

        {error && <ErrorBar>{error}</ErrorBar>}
      </Container>
    </Backdrop>
  );
}
