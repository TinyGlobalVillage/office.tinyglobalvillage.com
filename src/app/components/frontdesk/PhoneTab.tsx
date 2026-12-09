"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { colors } from "../../theme";
import type { CallRecord, Did } from "@/lib/frontdesk/types";
import NeonLineDDM from "./NeonLineDDM";
import { TrashIcon, PhoneIcon, RecordIcon } from "../icons";
import { FRONTDESK_DATA_CHANGED_EVENT } from "./FrontDeskShiftBar";
import { useSoftphone } from "@/lib/frontdesk/useSoftphone";
import { getCurrentCallId } from "@/lib/frontdesk/softphone";
import { consumePendingDial } from "@/lib/frontdesk/dialBus";
import { playDtmf } from "@/lib/frontdesk/ringTones";
import {
  formatPhoneInput,
  formatPhoneDisplay,
  nextRawFromDisplayEdit,
  stripPhoneFormatting,
} from "@/lib/frontdesk/phoneFormat";
import { askConfirm } from "../dialogService";
import { Wrap, SectionHead, LineCard, LineLabel, LineNum, Display, KeypadGrid, Key, ActionRow, CallBtn, EraseBtn, CallScreen, RingBadge, CallStage, CallWho, CallHint, KeypadToggle, RecStatus, RecBtn, Log, LogRow, AnsweredBy, RowTrash, CallsHeader, ClearAllBtn, Arrow, Peer, Meta, Empty } from "./PhoneTab.styles";

// ── Helpers ──────────────────────────────────────────────────────

const KEYPAD: Array<{ digit: string; letters: string }> = [
  { digit: "1", letters: "" },
  { digit: "2", letters: "ABC" },
  { digit: "3", letters: "DEF" },
  { digit: "4", letters: "GHI" },
  { digit: "5", letters: "JKL" },
  { digit: "6", letters: "MNO" },
  { digit: "7", letters: "PQRS" },
  { digit: "8", letters: "TUV" },
  { digit: "9", letters: "WXYZ" },
  { digit: "*", letters: "" },
  { digit: "0", letters: "+" },
  { digit: "#", letters: "" },
];

function formatDuration(sec: number): string {
  if (!sec) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatPeer(call: CallRecord): string {
  return call.direction === "inbound" ? call.fromE164 : call.toE164;
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/**
 * Normalize what the user typed into E.164. Rules:
 *   - Strip anything that isn't a digit or leading '+'.
 *   - 10 digits → assume US, prefix +1.
 *   - 11 digits starting with 1 → prefix +.
 *   - Already starts with + → keep as-is (strip non-digits after +).
 *   - Everything else → return null (invalid).
 */
function normalizeDial(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("+")) {
    const digits = trimmed.slice(1).replace(/\D/g, "");
    return digits ? `+${digits}` : null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 4 && digits.startsWith("10")) return digits; // internal ext 10xx
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (digits.length >= 7 && digits.length <= 15) return `+${digits}`;
  return null;
}

// ── Component ────────────────────────────────────────────────────

const EXEC_USERNAMES = new Set(["admin", "marmar"]);

export default function PhoneTab() {
  const [input, setInput] = useState("");
  const [dids, setDids] = useState<Did[]>([]);
  const [fromDidId, setFromDidId] = useState<string | null>(null);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState<{ username: string; displayName: string } | null>(null);
  const [profiles, setProfiles] = useState<Array<{
    username: string;
    displayName: string;
    accentColor?: string;
  }>>([]);
  // Outbound recording is OPT-IN (operator decision 2026-07-02, supersedes
  // the Item 4 / B2 opt-out default): the per-call checkbox defaults OFF and
  // the operator can also start recording mid-call via the REC toggle.
  // The flag rides as `X-Record: true|false` into the FreeSWITCH dialplan
  // and recorded-at-any-point is mirrored into CDR consentAcknowledged.
  const [recordCall, setRecordCall] = useState(false);
  // Shared-line occupancy: while ANOTHER staff member is on the TGV line,
  // the dialer is replaced by a "line in use" panel (operator ask 2026-07-03).
  const [lineStatus, setLineStatus] = useState<{
    inUse: boolean;
    direction: "outbound" | "inbound" | null;
    agent: string | null;
    peer: string | null;
  }>({ inUse: false, direction: null, agent: null, peer: null });
  // Mid-call recording toggle. Each ON→OFF stretch is its own segment file
  // (uuid_record via /api/frontdesk/calls/record); segments + toggle events
  // ride into the CDR at hangup. Refs mirror state so the terminated-effect
  // closure reads current values.
  const [recActive, setRecActive] = useState(false);
  const [recBusy, setRecBusy] = useState(false);
  // Drives the "no longer being recorded" status line — only shown when
  // THIS call actually recorded at some point.
  const [everRecorded, setEverRecorded] = useState(false);
  const recActiveRef = useRef(false);
  const dialingRef = useRef(false);
  const recRef = useRef<{
    segments: string[];
    events: Array<{ at: string; action: "start" | "stop" }>;
    activeFile: string | null;
    callId: string | null;
    /** Caller number of an inbound leg — needed to attach segments to its webhook-owned CDR. */
    inboundFrom: string | null;
    /** Set on the first manual toggle — the auto status-GET must not clobber it. */
    userTouched: boolean;
  }>({ segments: [], events: [], activeFile: null, callId: null, inboundFrom: null, userTouched: false });
  const isExec = me ? EXEC_USERNAMES.has(me.username) : false;

  const softphone = useSoftphone();
  const onCall = softphone.callState === "establishing" || softphone.callState === "established";

  const activeDids = useMemo(
    () => dids.filter(d => !d.releasedAt),
    [dids],
  );

  const defaultDid = useMemo(
    () => activeDids.find(d => d.assignment.kind === "frontdesk") ?? activeDids[0] ?? null,
    [activeDids],
  );

  const selectedDid = useMemo(
    () => activeDids.find(d => d.id === fromDidId) ?? defaultDid,
    [activeDids, fromDidId, defaultDid],
  );

  const loadAll = useCallback(async () => {
    try {
      const [didsRes, callsRes, meRes, profilesRes, lineRes] = await Promise.all([
        fetch("/api/frontdesk/dids"),
        fetch("/api/frontdesk/calls/history?limit=50"),
        fetch("/api/users/me"),
        fetch("/api/users/profile"),
        fetch("/api/frontdesk/calls/line-status", { cache: "no-store" }),
      ]);
      if (didsRes.ok) setDids((await didsRes.json()).dids ?? []);
      if (callsRes.ok) setCalls((await callsRes.json()).calls ?? []);
      if (lineRes.ok) {
        const j = await lineRes.json();
        setLineStatus({
          inUse: j.inUse === true,
          direction: j.direction ?? null,
          agent: j.agent ?? null,
          peer: j.peer ?? null,
        });
      }
      if (meRes.ok) {
        const j = await meRes.json();
        setMe({ username: j.username, displayName: j.displayName });
      }
      if (profilesRes.ok) {
        const j = await profilesRes.json();
        setProfiles(j.profiles ?? []);
      }
    } catch {
      // Offline — leave state as-is.
    }
  }, []);

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, 15_000);
    // Listen for shift/DID/profile changes from the lifted ShiftBar so the
    // calls log + outbound DID picker stay in sync without a full re-mount.
    const onChanged = () => void loadAll();
    window.addEventListener(FRONTDESK_DATA_CHANGED_EVENT, onChanged);
    return () => {
      clearInterval(id);
      window.removeEventListener(FRONTDESK_DATA_CHANGED_EVENT, onChanged);
    };
  }, [loadAll]);

  // Cross-tab dial intents. Tabs mount conditionally, so an intent fired
  // from Contacts/SMS lands before this listener exists — the dialBus
  // buffers it for the mount-time consume; the live event covers the
  // already-mounted case (and clears the buffer so it can't double-fire).
  const pendingAutoDialRef = useRef<string | null>(null);
  useEffect(() => {
    const applyIntent = (intent: { to?: string; autoDial?: boolean } | null | undefined) => {
      if (!intent?.to) return;
      const raw = stripPhoneFormatting(intent.to);
      setInput(raw);
      pendingAutoDialRef.current = intent.autoDial ? raw : null;
    };
    applyIntent(consumePendingDial());
    const handler = (e: Event) => {
      consumePendingDial();
      applyIntent((e as CustomEvent).detail as { to?: string; autoDial?: boolean } | undefined);
    };
    window.addEventListener("frontdesk-dial-prefill", handler);
    return () => window.removeEventListener("frontdesk-dial-prefill", handler);
  }, []);

  const pressKey = (digit: string) => {
    playDtmf(digit);
    if (onCall && softphone.callState === "established") {
      softphone.dtmf(digit);
    } else {
      setInput(prev => (prev + digit).slice(0, 24));
    }
  };
  const backspace = () => setInput(prev => prev.slice(0, -1));

  // Track the currently-dialing call so we can log it when it ends.
  const activeCallRef = useRef<{
    toE164: string;
    fromE164: string;
    direction: "inbound" | "outbound";
    startedAt: string;
    answeredAt: string | null;
    recordCall: boolean;
  } | null>(null);
  const prevCallStateRef = useRef(softphone.callState);

  useEffect(() => {
    const prev = prevCallStateRef.current;
    const curr = softphone.callState;
    prevCallStateRef.current = curr;

    if (curr === "established" && activeCallRef.current && !activeCallRef.current.answeredAt) {
      activeCallRef.current.answeredAt = new Date().toISOString();
    }
    if (curr === "established" && prev !== "established") {
      // Fresh live call — ask FreeSWITCH whether the dialplan started a
      // recording (X-Record outbound / consent IVR inbound) and learn its
      // file path so the CDR can link it at hangup.
      recRef.current = {
        segments: [],
        events: [],
        activeFile: null,
        callId: getCurrentCallId(),
        inboundFrom: softphone.callDirection === "inbound" ? (softphone.incoming?.from ?? null) : null,
        userTouched: false,
      };
      recActiveRef.current = false;
      setRecActive(false);
      setEverRecorded(false);
      const cid = recRef.current.callId;
      // Inbound answers have no X-Agent header path — claim the channel so
      // line-status can show WHO answered (and other tabs can say "You").
      if (cid && softphone.callDirection === "inbound") {
        fetch("/api/frontdesk/calls/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ callId: cid }),
        }).catch(() => { /* label stays generic */ });
      }
      if (cid) {
        fetch(`/api/frontdesk/calls/record?callId=${encodeURIComponent(cid)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((j) => {
            // Drop the response if the call changed OR the user already
            // toggled manually — their POST result owns the state now.
            if (!j || recRef.current.callId !== cid || recRef.current.userTouched) return;
            if (j.active) {
              recRef.current.activeFile = j.recordingFile ?? null;
              recRef.current.events.push({ at: new Date().toISOString(), action: "start" });
              recActiveRef.current = true;
              setRecActive(true);
              setEverRecorded(true);
            }
          })
          .catch(() => { /* status stays off; toggle still works */ });
      }
    }
    if (curr === "terminated") {
      setPeerName(null);
      setShowInCallKeypad(false);
      // Refresh line-status promptly so my own just-ended call doesn't show
      // as "line in use" until the next 15s poll.
      setTimeout(() => void loadAll(), 1500);
    }
    if (curr === "terminated" && prev !== "terminated" && !activeCallRef.current) {
      // Inbound leg — the Telnyx webhook owns this CDR and never learns
      // recording paths; attach what the browser observed at answer/toggle.
      const rec = recRef.current;
      if (recActiveRef.current && rec.activeFile) {
        rec.segments.push(rec.activeFile);
        rec.events.push({ at: new Date().toISOString(), action: "stop" });
      }
      recActiveRef.current = false;
      setRecActive(false);
      if (rec.segments.length > 0 && rec.inboundFrom) {
        fetch("/api/frontdesk/calls/record", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "attach", fromE164: rec.inboundFrom, paths: rec.segments }),
        }).then(() => loadAll()).catch(() => { /* best-effort */ });
      }
    }
    if (curr === "terminated" && prev !== "terminated" && activeCallRef.current) {
      const call = activeCallRef.current;
      activeCallRef.current = null;
      const outcome = call.answeredAt ? "answered" : "missed";
      // Fold the still-running segment (hangup ends it FS-side) into the list.
      const rec = recRef.current;
      if (recActiveRef.current && rec.activeFile) {
        rec.segments.push(rec.activeFile);
        rec.events.push({ at: new Date().toISOString(), action: "stop" });
      }
      recActiveRef.current = false;
      setRecActive(false);
      const recorded = rec.segments.length > 0;
      fetch("/api/frontdesk/calls/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          direction: call.direction,
          fromE164: call.fromE164,
          toE164: call.toE164,
          startedAt: call.startedAt,
          answeredAt: call.answeredAt,
          endedAt: new Date().toISOString(),
          outcome,
          // Outbound consent = a recording was active at ANY point in the
          // call (pre-call checkbox or mid-call toggle). Inbound consent
          // comes from the dialplan IVR result (press 1) and is patched in
          // by the FreeSWITCH webhook path, not from here.
          consentAcknowledged: call.direction === "outbound" ? recorded : false,
          recordingPath: rec.segments[0] ?? null,
          recordingPaths: rec.segments,
          recordingEvents: rec.events,
        }),
      }).then(() => loadAll()).catch(() => { /* offline — skip */ });
    }
  }, [softphone.callState, softphone.callDirection, softphone.incoming, loadAll]);

  const toggleRecording = async () => {
    const cid = recRef.current.callId ?? getCurrentCallId();
    if (!cid || recBusy) return;
    recRef.current.userTouched = true;
    setRecBusy(true);
    setError(null);
    try {
      const action = recActiveRef.current ? "stop" : "start";
      const res = await fetch("/api/frontdesk/calls/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callId: cid, action }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? `Recording ${action} failed`);
      const at = new Date().toISOString();
      if (action === "start") {
        recRef.current.activeFile = typeof j.path === "string" && j.path ? j.path : null;
        recRef.current.events.push({ at, action: "start" });
        recActiveRef.current = true;
        setRecActive(true);
        setEverRecorded(true);
      } else {
        if (typeof j.path === "string" && j.path) recRef.current.segments.push(j.path);
        recRef.current.activeFile = null;
        recRef.current.events.push({ at, action: "stop" });
        recActiveRef.current = false;
        setRecActive(false);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRecBusy(false);
    }
  };

  // In-call view: contact name for "Live call with …" + optional DTMF keypad.
  const [peerName, setPeerName] = useState<string | null>(null);
  const [showInCallKeypad, setShowInCallKeypad] = useState(false);

  // Batch delete for recent calls (exec-only; one confirm for many rows).
  const [callSelectMode, setCallSelectMode] = useState(false);
  const [selectedCalls, setSelectedCalls] = useState<Set<string>>(new Set());
  const toggleCallSel = (id: string) => {
    setSelectedCalls((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const batchDeleteCalls = async () => {
    const ids = [...selectedCalls];
    if (ids.length === 0) return;
    if (!(await askConfirm({
      title: "Delete calls?",
      message: `Delete ${ids.length} call${ids.length === 1 ? "" : "s"} from history?`,
      detail: "This cannot be undone.",
      confirmLabel: `Delete ${ids.length}`,
    }))) return;
    for (const id of ids) {
      await fetch(`/api/frontdesk/calls/history?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    }
    setSelectedCalls(new Set());
    setCallSelectMode(false);
    loadAll();
  };

  const dial = async () => {
    // Synchronous re-entry lock: onCall flips only when the SIP stack emits
    // "establishing" (~100-300ms later) — rapid clicks in that window used
    // to place parallel calls (2026-07-03 incident).
    if (onCall || dialingRef.current) return;
    dialingRef.current = true;
    setError(null);
    try {
    if (softphone.status !== "registered") {
      setError(`Softphone ${softphone.status} — cannot dial`);
      return;
    }
    const normalized = normalizeDial(input);
    if (!normalized) {
      setError("Enter a valid phone number (10-digit US or full E.164)");
      return;
    }
    if (!selectedDid) {
      setError("No outbound line selected");
      return;
    }
    try {
      activeCallRef.current = {
        toE164: normalized,
        fromE164: selectedDid.e164,
        direction: "outbound",
        startedAt: new Date().toISOString(),
        answeredAt: null,
        recordCall,
      };
      // Clear any previous call's recording bookkeeping — a call that never
      // establishes must not inherit stale segments into its CDR.
      recRef.current = { segments: [], events: [], activeFile: null, callId: null, inboundFrom: null, userTouched: false };
      recActiveRef.current = false;
      setRecActive(false);
      setEverRecorded(false);
      // Resolve a contact name for the in-call view (best-effort, non-blocking).
      setPeerName(null);
      const last10 = normalized.replace(/\D/g, "").slice(-10);
      fetch(`/api/frontdesk/contacts?search=${encodeURIComponent(last10)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          const hit = (j?.contacts ?? []).find(
            (c: { phone: string | null }) => (c.phone ?? "").replace(/\D/g, "").endsWith(last10),
          );
          if (hit?.name) setPeerName(hit.name);
        })
        .catch(() => { /* name stays null → show the number */ });
      await softphone.dial(normalized.replace(/^\+/, ""), selectedDid.e164, recordCall, me?.username);
      setInput("");
    } catch (err) {
      activeCallRef.current = null;
      setError((err as Error).message);
    }
    } finally {
      // Safe to release here: once the Inviter exists, softphone.invite()'s
      // own currentSession guard blocks any further dial attempts.
      dialingRef.current = false;
    }
  };

  const hangup = () => softphone.hangup();

  // Fire a buffered auto-dial once the softphone is actually ready — on a
  // fresh tab mount the DID list and SIP registration arrive a beat after
  // the prefill, so dialing inline at consume time would fail.
  useEffect(() => {
    const want = pendingAutoDialRef.current;
    if (!want) return;
    if (onCall) {
      // A call is already up — drop the stale intent entirely so it can't
      // ghost-dial the moment this call ends (2026-07-03 incident).
      pendingAutoDialRef.current = null;
      return;
    }
    if (softphone.status !== "registered" || !selectedDid) return;
    if (stripPhoneFormatting(input) !== want) return;
    pendingAutoDialRef.current = null;
    void dial();
  }, [input, softphone.status, selectedDid, onCall]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Wrap>
      <SectionHead>Outbound Line</SectionHead>
      {activeDids.length === 0 ? (
        <Empty>No DID assigned. Admin can provision one in the Admin modal.</Empty>
      ) : activeDids.length === 1 ? (
        <LineCard>
          <LineLabel>{activeDids[0].label}</LineLabel>
          <LineNum>{formatPhoneDisplay(activeDids[0].e164) || activeDids[0].e164}</LineNum>
        </LineCard>
      ) : (
        <NeonLineDDM
          value={selectedDid?.id ?? null}
          onChange={(id) => setFromDidId(id)}
          disabled={onCall}
          title="Outbound caller-ID"
          options={activeDids.map(d => ({
            id: d.id,
            label: d.label,
            sublabel: formatPhoneDisplay(d.e164) || d.e164,
          }))}
        />
      )}

      {!onCall && !softphone.incoming && lineStatus.inUse ? (
        /* Someone ELSE is on the shared line — no dialer, just the status. */
        <CallScreen>
          <RingBadge $live={true}>
            <PhoneIcon size={34} />
          </RingBadge>
          <CallStage>Line in use</CallStage>
          <CallWho>
            {lineStatus.agent === me?.username
              ? "You"
              : lineStatus.agent
                ? (profiles.find((p) => p.username === lineStatus.agent)?.displayName ?? lineStatus.agent)
                : "A staff member"}
          </CallWho>
          <CallHint>
            {lineStatus.agent === me?.username
              ? "are on this call in another tab or window"
              : lineStatus.direction === "outbound" ? "is on an outbound call"
              : lineStatus.direction === "inbound" ? "is on an inbound call"
              : "is on a call"}
            {lineStatus.peer ? ` with ${formatPhoneDisplay(lineStatus.peer) || lineStatus.peer}` : ""}
          </CallHint>
        </CallScreen>
      ) : !onCall ? (
      <>
      <Display
        value={formatPhoneInput(input)}
        onChange={(e) => setInput(nextRawFromDisplayEdit(input, e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (onCall) hangup();
            else dial();
          }
        }}
        placeholder="(555) 555-5555 or +1 (555) 555-5555"
        inputMode="tel"
      />

      <KeypadGrid>
        {KEYPAD.map((k) => (
          <Key key={k.digit} onClick={() => pressKey(k.digit)} type="button">
            <span className="digit">{k.digit}</span>
            <span className="letters">{k.letters || "\u00A0"}</span>
          </Key>
        ))}
      </KeypadGrid>

      <label style={{
        display: "flex", alignItems: "center", gap: "0.5rem",
        fontSize: "0.6875rem", color: "var(--t-textFaint)",
        textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600,
        cursor: onCall ? "default" : "pointer", opacity: onCall ? 0.5 : 1,
      }}>
        <input
          type="checkbox"
          checked={recordCall}
          disabled={onCall}
          onChange={(e) => setRecordCall(e.target.checked)}
        />
        Record this call (off by default — can be switched on anytime during the call)
      </label>

      <ActionRow>
        <EraseBtn onClick={backspace} type="button" title="Backspace" disabled={onCall}>⌫</EraseBtn>
        {onCall ? (
          <CallBtn $variant="hangup" onClick={hangup} type="button">
            {softphone.callState === "establishing" ? "Cancel" : "Hang up"}
          </CallBtn>
        ) : (
          <CallBtn
            $variant="call"
            onClick={dial}
            type="button"
            disabled={!input.trim() || !selectedDid || softphone.status !== "registered"}
          >
            {softphone.status === "registered" ? "Call" : `SIP: ${softphone.status}`}
          </CallBtn>
        )}
      </ActionRow>
      </>
      ) : (
        /* The keypad transforms: ringing view while establishing, live view once answered. */
        <CallScreen>
          <RingBadge $live={softphone.callState === "established"}>
            <PhoneIcon size={34} />
          </RingBadge>
          <CallStage>
            {softphone.callState === "established" ? "Live call with" : "Calling"}
          </CallStage>
          <CallWho>
            {peerName
              ?? (activeCallRef.current?.toE164 ? formatPhoneDisplay(activeCallRef.current.toE164) : "unknown")}
          </CallWho>
          {softphone.callState !== "established" ? (
            <CallHint>ringing…</CallHint>
          ) : (
            <>
              <RecBtn
                type="button"
                $on={recActive}
                disabled={recBusy}
                onClick={toggleRecording}
                title={recActive
                  ? "Stop recording — this segment is kept"
                  : "Record this call from this point on"}
              >
                <RecordIcon size={12} />
                {recActive ? "Stop Recording" : "Record"}
              </RecBtn>
              {(recActive || everRecorded) && (
                <RecStatus $on={recActive}>
                  {recActive
                    ? "This call is now being recorded"
                    : "This call is no longer being recorded"}
                </RecStatus>
              )}
              <KeypadToggle type="button" onClick={() => setShowInCallKeypad((v) => !v)}>
                {showInCallKeypad ? "Hide keypad" : "Keypad"}
              </KeypadToggle>
              {showInCallKeypad && (
                <KeypadGrid style={{ width: "100%", marginTop: "0.375rem" }}>
                  {KEYPAD.map((k) => (
                    <Key key={k.digit} onClick={() => pressKey(k.digit)} type="button">
                      <span className="digit">{k.digit}</span>
                      <span className="letters">{k.letters || " "}</span>
                    </Key>
                  ))}
                </KeypadGrid>
              )}
            </>
          )}
          <ActionRow style={{ width: "100%", marginTop: "0.625rem" }}>
            <CallBtn $variant="hangup" onClick={hangup} type="button">
              {softphone.callState === "establishing" ? "Cancel" : "Hang up"}
            </CallBtn>
          </ActionRow>
        </CallScreen>
      )}
      {error && <Empty style={{ color: colors.pink }}>{error}</Empty>}
      {softphone.lastError && <Empty style={{ color: colors.pink }}>SIP: {softphone.lastError}</Empty>}

      <CallsHeader>
        <SectionHead>Recent calls</SectionHead>
        {isExec && calls.length > 0 && (
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {callSelectMode ? (
              <>
                <ClearAllBtn type="button" onClick={() => setSelectedCalls(new Set(calls.slice(0, 25).map((c) => c.id)))}>
                  All
                </ClearAllBtn>
                <ClearAllBtn type="button" onClick={() => { setCallSelectMode(false); setSelectedCalls(new Set()); }}>
                  Cancel
                </ClearAllBtn>
                <ClearAllBtn type="button" disabled={selectedCalls.size === 0} onClick={batchDeleteCalls}>
                  Delete ({selectedCalls.size})
                </ClearAllBtn>
              </>
            ) : (
              <>
                <ClearAllBtn type="button" onClick={() => setCallSelectMode(true)}>Select</ClearAllBtn>
                <ClearAllBtn
                  type="button"
                  onClick={async () => {
                    if (!(await askConfirm({
                      title: "Clear all recent calls?",
                      message: "This cannot be undone.",
                      confirmLabel: "Clear all",
                    }))) return;
                    await fetch("/api/frontdesk/calls/history", { method: "DELETE" });
                    loadAll();
                  }}
                >
                  Clear all
                </ClearAllBtn>
              </>
            )}
          </div>
        )}
      </CallsHeader>
      {calls.length === 0 ? (
        <Empty>No calls yet.</Empty>
      ) : (
        <Log>
          {calls.slice(0, 25).map(c => {
            const handler = c.answeredBy
              ? profiles.find(p => p.username === c.answeredBy)
              : null;
            const tint = isExec && handler?.accentColor ? handler.accentColor : null;
            return (
            <LogRow
              key={c.id}
              $tint={tint}
              title={`${c.outcome} — click to dial`}
              onClick={() => {
                if (callSelectMode) {
                  toggleCallSel(c.id);
                  return;
                }
                const peer = stripPhoneFormatting(formatPeer(c)).replace(/^\+/, "");
                setInput(peer);
                setError(null);
              }}
            >
              {callSelectMode ? (
                <input
                  type="checkbox"
                  checked={selectedCalls.has(c.id)}
                  readOnly
                  style={{ accentColor: colors.pink, cursor: "pointer", justifySelf: "center" }}
                />
              ) : (
                <Arrow $dir={c.direction}>{c.direction === "inbound" ? "↙" : "↗"}</Arrow>
              )}
              <Peer>
                {formatPhoneDisplay(formatPeer(c)) || formatPeer(c)}
                <Meta style={{ marginLeft: "0.5rem" }}>{formatTimestamp(c.startedAt)}</Meta>
                {isExec && handler && (
                  <AnsweredBy $color={handler.accentColor ?? "#f7b700"}>
                    {handler.displayName}
                  </AnsweredBy>
                )}
              </Peer>
              <Meta>{formatDuration(c.durationSec)}</Meta>
              {isExec ? (
                <RowTrash
                  className="row-trash"
                  type="button"
                  title="Delete from history"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await fetch(`/api/frontdesk/calls/history?id=${encodeURIComponent(c.id)}`, {
                      method: "DELETE",
                    });
                    loadAll();
                  }}
                >
                  <TrashIcon size={12} />
                </RowTrash>
              ) : (
                <span />
              )}
            </LogRow>
            );
          })}
        </Log>
      )}

    </Wrap>
  );
}
