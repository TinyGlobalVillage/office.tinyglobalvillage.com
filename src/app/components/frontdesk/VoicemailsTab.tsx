"use client";

// Voicemails tab — inbox for caller-left messages (drawer tab next to
// Alerts/Tickets, operator request 2026-07-03). Lists every recording the
// voicemail IVR saved (newest first) with inline playback and delete.
// Greeting management stays in System Tools → Voicemail.

import { useCallback, useEffect, useState } from "react";
import { TrashIcon } from "../icons";
import { askConfirm } from "../dialogService";
import { formatPhoneDisplay } from "@/lib/frontdesk/phoneFormat";
import { Wrap, SectionHead, Row, Caller, Meta, Audio, DeleteBtn, Empty, HeadRow, HeadBtns, SmallBtn, SelBox } from "./VoicemailsTab.styles";

type VmMessage = {
  id: string;
  filename: string;
  encrypted: boolean;
  recordedAt: string;
  uuid: string | null;
  bytes: number;
  callerE164: string | null;
};

function fmtWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short", month: "short", day: "numeric",
      hour: "numeric", minute: "2-digit",
    });
  } catch { return iso; }
}

/** 8 kHz mono s16 → ~16000 bytes/sec (only for plaintext WAVs). */
function fmtDuration(m: VmMessage): string {
  if (m.encrypted) return "";
  const sec = Math.max(0, Math.round((m.bytes - 44) / 16000));
  return ` · ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

export default function VoicemailsTab() {
  const [messages, setMessages] = useState<VmMessage[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Batch delete (operator ask 2026-07-03) — one confirm for many rows.
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/frontdesk/voicemail/messages", { cache: "no-store" });
      if (!res.ok) { setMessages([]); return; }
      const j = await res.json();
      setMessages(j.messages ?? []);
    } catch { setMessages([]); }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  const remove = async (m: VmMessage) => {
    const who = m.callerE164 ? formatPhoneDisplay(m.callerE164) || m.callerE164 : "this caller";
    if (!(await askConfirm({
      title: "Delete voicemail?",
      message: `Delete the voicemail from ${who}?`,
      detail: "The audio file is removed from disk. This cannot be undone.",
      confirmLabel: "Delete",
    }))) return;
    setBusyId(m.id);
    try {
      await fetch(`/api/frontdesk/voicemail/messages/${encodeURIComponent(m.id)}`, { method: "DELETE" });
      await load();
    } finally { setBusyId(null); }
  };

  const toggleSel = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const batchDelete = async () => {
    const ids = [...selected];
    if (ids.length === 0) return;
    if (!(await askConfirm({
      title: "Delete voicemails?",
      message: `Delete ${ids.length} voicemail${ids.length === 1 ? "" : "s"}?`,
      detail: "The audio files are removed from disk. This cannot be undone.",
      confirmLabel: `Delete ${ids.length}`,
    }))) return;
    setBusyId("batch");
    try {
      for (const id of ids) {
        await fetch(`/api/frontdesk/voicemail/messages/${encodeURIComponent(id)}`, { method: "DELETE" });
      }
      setSelected(new Set());
      setSelectMode(false);
      await load();
    } finally { setBusyId(null); }
  };

  return (
    <Wrap>
      <HeadRow>
        <SectionHead>Voicemails</SectionHead>
        {(messages?.length ?? 0) > 0 && (
          <HeadBtns>
            {selectMode ? (
              <>
                <SmallBtn onClick={() => setSelected(new Set((messages ?? []).map((m) => m.id)))}>All</SmallBtn>
                <SmallBtn onClick={() => { setSelectMode(false); setSelected(new Set()); }}>Cancel</SmallBtn>
                <SmallBtn $danger disabled={selected.size === 0 || busyId === "batch"} onClick={batchDelete}>
                  Delete ({selected.size})
                </SmallBtn>
              </>
            ) : (
              <SmallBtn onClick={() => setSelectMode(true)}>Select</SmallBtn>
            )}
          </HeadBtns>
        )}
      </HeadRow>
      {messages === null && <Empty>Loading…</Empty>}
      {messages && messages.length === 0 && <Empty>No voicemails.</Empty>}
      {(messages ?? []).map((m) => (
        <Row
          key={m.id}
          onClick={selectMode ? () => toggleSel(m.id) : undefined}
          style={selectMode ? { cursor: "pointer" } : undefined}
        >
          <div style={{ minWidth: 0, display: "flex", gap: "0.6rem" }}>
            {selectMode && (
              <SelBox type="checkbox" checked={selected.has(m.id)} readOnly />
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <Caller>
                {m.callerE164 ? (formatPhoneDisplay(m.callerE164) || m.callerE164) : "Unknown caller"}
              </Caller>
              <Meta>{fmtWhen(m.recordedAt)}{fmtDuration(m)}</Meta>
              {!selectMode && (
                <Audio controls preload="none" src={`/api/frontdesk/voicemail/messages/${encodeURIComponent(m.id)}/audio`} />
              )}
            </div>
          </div>
          {!selectMode && (
            <DeleteBtn
              title="Delete voicemail"
              disabled={busyId === m.id}
              onClick={() => remove(m)}
            >
              <TrashIcon size={12} />
            </DeleteBtn>
          )}
        </Row>
      ))}
    </Wrap>
  );
}
