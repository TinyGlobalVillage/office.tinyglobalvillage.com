"use client";

// TicketsTab — the Front Desk "Tickets" tab (Pass 2, staff surface #2). An INLINE view of the same
// support queue the dashboard chat-bubble drives, over the Office→tgv.com proxy (/api/frontdesk/support).
// Claim / reply (emails the villager) / mark-complete are the SAME atomic ops on the SAME support_tickets
// rows, so a ticket claimed here OR in the dashboard 409s the other. Self-shows "off" when the desk flag
// is OFF (queue route 403s).
//
// Punch-in gate (Gio 2026-07-09): the queue is gated behind the staff time clock (migration 0092,
// /api/frontdesk/timeclock → tgv.com /api/staff/timeclock — the SAME clock the TIM dashboard-bubble
// tab drives). Off the clock = a Punch In prompt; on the clock = queue + [Time-Clock] punch-out
// (re-gates) + [Take Break] (pauses the paid clock WITHOUT gating the queue).

import { useCallback, useEffect, useRef, useState } from "react";
import { askConfirm } from "../dialogService";
import { SelBtn, GateBox, PunchInBtn, ClockBar, ClockInfo, ClockBtns, Wrap, Note, List, Item, ItemTop, ItemWho, ItemSub, StatusTag, Bar, Back, BarWho, Scroll, MsgRow, MsgWho, MsgBubble, Actions, ActBtn, Composer, Field, SendBtn } from "./TicketsTab.styles";

const API = "/api/frontdesk/support";
const CLOCK_API = "/api/frontdesk/timeclock";
const POLL = 6000;

type TimeclockState = {
  status: "off" | "on" | "break";
  entryId: string | null;
  clockInAt: string | null;
  breakStartedAt: string | null;
  workedMs: number;
  todayMs: number;
};
type Clock = TimeclockState & { fetchedAt: number };

function fmtDuration(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

type QueueTicket = {
  id: string;
  requesterName: string | null;
  requesterEmail: string;
  subject: string | null;
  status: "open" | "claimed";
  lastMessageAt: string;
  messageCount: number;
};
type StaffMessage = {
  id: string;
  authorKind: "villager" | "staff" | "bot";
  authorName: string | null;
  body: string;
  createdAt: string;
};
type StaffTicket = QueueTicket & { closedAt: string | null };

export default function TicketsTab() {
  const [disabled, setDisabled] = useState(false);
  const [clock, setClock] = useState<Clock | null>(null);
  const [clockLoaded, setClockLoaded] = useState(false);
  const [clockBusy, setClockBusy] = useState(false);
  const [tickets, setTickets] = useState<QueueTicket[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [active, setActive] = useState<{ ticket: StaffTicket; messages: StaffMessage[] } | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const toggleSel = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  // ── time clock ──────────────────────────────────────────────────────────
  const onClock = clock?.status === "on" || clock?.status === "break";

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch(CLOCK_API, { cache: "no-store" });
        if (!alive) return;
        if (res.ok) setClock({ ...(await res.json()), fetchedAt: Date.now() });
        setClockLoaded(true);
      } catch {
        /* transient */
      }
    };
    void load();
    const t = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const clockAction = useCallback(
    async (action: "punch_in" | "punch_out" | "break_start" | "break_end") => {
      if (clockBusy) return;
      setClockBusy(true);
      try {
        const res = await fetch(CLOCK_API, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (res.ok) setClock({ ...(await res.json()), fetchedAt: Date.now() });
      } catch {
        /* transient */
      } finally {
        setClockBusy(false);
      }
    },
    [clockBusy],
  );

  // Live worked-time readout — advances locally while ON (frozen on break), 1s tick.
  const [, setClockTick] = useState(0);
  useEffect(() => {
    if (clock?.status !== "on") return;
    const t = setInterval(() => setClockTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [clock?.status]);
  const workedNowMs = clock ? clock.workedMs + (clock.status === "on" ? Date.now() - clock.fetchedAt : 0) : 0;

  const loadQueue = useCallback(async () => {
    try {
      const res = await fetch(`${API}/queue`, { cache: "no-store" });
      if (res.status === 403) {
        setDisabled(true);
        return;
      }
      if (!res.ok) return;
      setDisabled(false);
      const j = await res.json().catch(() => ({}));
      setTickets(Array.isArray(j.tickets) ? j.tickets : []);
    } catch {
      /* transient */
    }
  }, []);

  useEffect(() => {
    if (!onClock) return;
    void loadQueue();
    const t = setInterval(loadQueue, POLL);
    return () => clearInterval(t);
  }, [onClock, loadQueue]);

  const loadActive = useCallback(async (id: string) => {
    try {
      const res = await fetch(`${API}/queue/${id}`, { cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json().catch(() => ({}));
      if (j.ticket) setActive({ ticket: j.ticket, messages: j.messages ?? [] });
    } catch {
      /* transient */
    }
  }, []);

  useEffect(() => {
    if (!activeId) return;
    void loadActive(activeId);
    const t = setInterval(() => void loadActive(activeId), POLL);
    return () => clearInterval(t);
  }, [activeId, loadActive]);

  const msgCount = active?.messages.length ?? 0;
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgCount]);

  const act = useCallback(
    async (path: string, body?: unknown) => {
      if (!activeId || busy) return;
      setBusy(true);
      try {
        await fetch(`${API}/queue/${activeId}/${path}`, {
          method: "POST",
          headers: body ? { "content-type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        });
        await Promise.all([loadActive(activeId), loadQueue()]);
      } finally {
        setBusy(false);
      }
    },
    [activeId, busy, loadActive, loadQueue],
  );

  const reply = useCallback(async () => {
    const body = draft.trim();
    if (!body) return;
    await act("reply", { body });
    setDraft("");
  }, [draft, act]);

  const complete = useCallback(async () => {
    await act("complete");
    setActiveId(null);
    setActive(null);
  }, [act]);

  if (disabled) {
    return (
      <Wrap>
        <Note>
          The support desk is currently OFF. Turn it on (or stage it admin-only) from Utils → Dashboard
          Config → <strong>Staff Support</strong>.
        </Note>
      </Wrap>
    );
  }

  // ── punch-in gate — no queue until on the clock ───────────────────────────
  if (!onClock) {
    return (
      <Wrap>
        {!clockLoaded ? (
          <Note>Checking the time clock…</Note>
        ) : (
          <GateBox>
            <Note style={{ padding: "0.5rem 0.75rem" }}>
              You&rsquo;re off the clock. Punch in to open the support-ticket queue — your time is
              tracked on the staff time clock (same clock as the dashboard chat-bubble).
              {clock && clock.todayMs > 0 && <> Worked today: {fmtDuration(clock.todayMs)}.</>}
            </Note>
            <PunchInBtn type="button" disabled={clockBusy} onClick={() => void clockAction("punch_in")}>
              Punch In
            </PunchInBtn>
          </GateBox>
        )}
      </Wrap>
    );
  }

  const onBreak = clock?.status === "break";
  const clockBar = (
    <ClockBar $break={onBreak}>
      <ClockInfo>
        {onBreak ? "On break — clock paused" : "On the clock"} · {fmtDuration(workedNowMs)}
      </ClockInfo>
      <ClockBtns>
        <ActBtn
          type="button"
          disabled={clockBusy}
          onClick={() => void clockAction(onBreak ? "break_end" : "break_start")}
        >
          {onBreak ? "End Break" : "Take Break"}
        </ActBtn>
        <ActBtn
          type="button"
          $danger
          disabled={clockBusy}
          onClick={() => {
            setActiveId(null);
            setActive(null);
            void clockAction("punch_out");
          }}
        >
          Time-Clock
        </ActBtn>
      </ClockBtns>
    </ClockBar>
  );

  if (active) {
    const t = active.ticket;
    return (
      <Wrap>
        {clockBar}
        <Bar>
          <Back type="button" onClick={() => { setActiveId(null); setActive(null); }}>← Queue</Back>
          <BarWho>
            {t.requesterName || t.requesterEmail} <StatusTag $open={t.status === "open"}>{t.status}</StatusTag>
          </BarWho>
        </Bar>
        <Scroll ref={scrollRef}>
          {active.messages.map((m) => {
            const staff = m.authorKind === "staff";
            return (
              <MsgRow key={m.id} $staff={staff}>
                <MsgWho>
                  {m.authorKind === "villager" ? t.requesterName || "Villager" : staff ? m.authorName || "Staff" : "Auto"}
                </MsgWho>
                <MsgBubble $staff={staff}>{m.body}</MsgBubble>
              </MsgRow>
            );
          })}
        </Scroll>
        <Actions>
          {t.status === "open" && (
            <ActBtn type="button" disabled={busy} onClick={() => void act("claim")}>Claim</ActBtn>
          )}
          <ActBtn type="button" $danger disabled={busy} onClick={() => void complete()}>Mark complete</ActBtn>
        </Actions>
        <Composer>
          <Field
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void reply();
              }
            }}
            placeholder="Reply as TGV Staff Member…"
            rows={2}
          />
          <SendBtn type="button" disabled={!draft.trim() || busy} onClick={() => void reply()}>Send</SendBtn>
        </Composer>
      </Wrap>
    );
  }

  const batchComplete = async () => {
    const ids = [...selected];
    if (ids.length === 0) return;
    if (!(await askConfirm({
      title: "Complete tickets?",
      message: `Mark ${ids.length} ticket${ids.length === 1 ? "" : "s"} complete?`,
      detail: "Support tickets live in the shared database — completing closes them out of the queue (they aren't hard-deleted).",
      confirmLabel: `Complete ${ids.length}`,
      intent: "primary",
    }))) return;
    for (const id of ids) {
      await fetch(`${API}/queue/${id}/complete`, { method: "POST" });
    }
    setSelected(new Set());
    setSelectMode(false);
    void loadQueue();
  };

  return (
    <Wrap>
      {clockBar}
      {tickets.length > 0 && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.4rem", padding: "0 0 0.5rem" }}>
          {selectMode ? (
            <>
              <SelBtn onClick={() => setSelected(new Set(tickets.map((t) => t.id)))}>All</SelBtn>
              <SelBtn onClick={() => { setSelectMode(false); setSelected(new Set()); }}>Cancel</SelBtn>
              <SelBtn disabled={selected.size === 0} onClick={batchComplete}>Complete ({selected.size})</SelBtn>
            </>
          ) : (
            <SelBtn onClick={() => setSelectMode(true)}>Select</SelBtn>
          )}
        </div>
      )}
      {tickets.length === 0 ? (
        <Note>Queue is empty.</Note>
      ) : (
        <List>
          {tickets.map((t) => (
            <Item key={t.id} type="button" onClick={() => (selectMode ? toggleSel(t.id) : setActiveId(t.id))}>
              <ItemTop>
                <ItemWho>
                  {selectMode && (
                    <input type="checkbox" checked={selected.has(t.id)} readOnly style={{ accentColor: "#f7b700", marginRight: "0.5rem" }} />
                  )}
                  {t.requesterName || t.requesterEmail}
                </ItemWho>
                <StatusTag $open={t.status === "open"}>{t.status}</StatusTag>
              </ItemTop>
              <ItemSub>{t.messageCount} message{t.messageCount === 1 ? "" : "s"}</ItemSub>
            </Item>
          ))}
        </List>
      )}
    </Wrap>
  );
}
