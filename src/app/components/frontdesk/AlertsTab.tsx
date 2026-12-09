"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { colors } from "../../theme";
import type { Alert } from "@/lib/frontdesk/types";
import type { PersonalAlert } from "@tgv/module-calendar/alerts/types";
import AnnouncementsPanel from "../AnnouncementsPanel";
import { TrashIcon, EventIcon, SettingsIcon } from "../icons";
import { askConfirm } from "../dialogService";
import AlertsCalendarModal from "./AlertsCalendarModal";
import AlertSettingsModal from "./AlertSettingsModal";
import { Wrap, SectionHead, Divider, AlertList, AlertRow, AlertSubject, AlertMeta, AlertBody, AlertFooter, RowBtn, SelectBtn, Empty, SchedRow, SchedTitle, SrcTag, RangeBar, RangeSeg } from "./AlertsTab.styles";

type SchedRange = "today" | "30d" | "12mo";
const RANGES: { key: SchedRange; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "30d", label: "30 Days" },
  { key: "12mo", label: "12 Months" },
];

// Upper bound (ISO) of a range, measured from now. Alerts with trigger_at
// between now and this bound show in that range.
function rangeEndIso(range: SchedRange): string {
  const d = new Date();
  if (range === "today") d.setHours(23, 59, 59, 999);
  else if (range === "30d") d.setDate(d.getDate() + 30);
  else d.setMonth(d.getMonth() + 12);
  return d.toISOString();
}

function fmtWhen(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

// ── Component ────────────────────────────────────────────────────

export default function AlertsTab() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sched, setSched] = useState<PersonalAlert[]>([]);
  const [range, setRange] = useState<SchedRange>("30d");
  const [calOpen, setCalOpen] = useState(false);
  const [calCreate, setCalCreate] = useState(false);
  const [viewAlert, setViewAlert] = useState<PersonalAlert | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const toggleSel = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/frontdesk/alerts");
      if (!res.ok) return;
      const j = await res.json();
      setAlerts(j.alerts ?? []);
    } catch { /* ignore */ }
  }, []);

  // Upcoming team-scheduled alerts (System C) for the inline peek. Keep ALL
  // future non-dismissed alerts; the range pillbar narrows what's shown.
  const loadSched = useCallback(async () => {
    try {
      const res = await fetch("/api/frontdesk/team-alerts");
      if (!res.ok) return;
      const rows: PersonalAlert[] = await res.json();
      const nowIso = new Date().toISOString();
      setSched(
        rows
          .filter((r) => r.status !== "dismissed" && r.trigger_at >= nowIso)
          .sort((a, b) => a.trigger_at.localeCompare(b.trigger_at))
      );
    } catch { /* ignore */ }
  }, []);

  // Narrow the peek to the selected range (Today / 30 days / 12 months). The
  // far-future Hetzner migration alert (2027) only appears under "12 Months".
  const visibleSched = useMemo(() => {
    const endIso = rangeEndIso(range);
    return sched.filter((a) => a.trigger_at <= endIso);
  }, [sched, range]);

  useEffect(() => {
    load();
    loadSched();
    const id = setInterval(() => { load(); loadSched(); }, 20_000);
    return () => clearInterval(id);
  }, [load, loadSched]);

  // Deep link from a scheduled-alert email (…/dashboard?alert=<id>). ClientShell
  // opens this drawer/tab; on mount we resolve the alert (full team list — so a
  // past/triggered one still opens) and pop its detail card, then strip the param.
  useEffect(() => {
    const alertId = new URLSearchParams(window.location.search).get("alert");
    if (!alertId) return;
    window.history.replaceState({}, "", window.location.pathname);
    (async () => {
      try {
        const rows: PersonalAlert[] = await fetch("/api/frontdesk/team-alerts").then((r) => r.json());
        const a = Array.isArray(rows) ? rows.find((x) => x.id === alertId) : undefined;
        if (a) { setViewAlert(a); setCalCreate(false); setCalOpen(true); }
      } catch { /* ignore */ }
    })();
  }, []);

  const archive = async (id: string) => {
    await fetch(`/api/frontdesk/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archive: true }),
    });
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const batchDelete = async () => {
    const ids = [...selected];
    if (ids.length === 0) return;
    if (!(await askConfirm({
      title: "Delete inquiries?",
      message: `Delete ${ids.length} inquir${ids.length === 1 ? "y" : "ies"}?`,
      detail: "This cannot be undone (archive keeps them recoverable instead).",
      confirmLabel: `Delete ${ids.length}`,
    }))) return;
    for (const id of ids) {
      await fetch(`/api/frontdesk/alerts/${id}`, { method: "DELETE" });
    }
    setSelected(new Set());
    setSelectMode(false);
    load();
  };

  return (
    <Wrap>
      <SectionHead style={{ textAlign: "center" }}>Scheduled alerts</SectionHead>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1.5rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
        <RangeBar>
          {RANGES.map((r) => (
            <RangeSeg key={r.key} $active={range === r.key} onClick={() => setRange(r.key)}>
              {r.label}
            </RangeSeg>
          ))}
        </RangeBar>
        <SelectBtn
          onClick={() => { setViewAlert(null); setCalCreate(false); setCalOpen(true); }}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
        >
          <EventIcon size={11} /> Calendar
        </SelectBtn>
        <SelectBtn onClick={() => { setViewAlert(null); setCalCreate(true); setCalOpen(true); }}>＋ Add</SelectBtn>
        <SelectBtn
          onClick={() => setSettingsOpen(true)}
          title="Alert preferences"
          aria-label="Alert preferences"
          style={{ display: "inline-flex", alignItems: "center" }}
        >
          <SettingsIcon size={12} />
        </SelectBtn>
      </div>
      {visibleSched.length === 0 ? (
        <Empty style={{ padding: "0.5rem 0" }}>
          No alerts {range === "today" ? "today" : range === "30d" ? "in the next 30 days" : "in the next 12 months"}.
        </Empty>
      ) : (
        <AlertList style={{ marginTop: "0.5rem" }}>
          {visibleSched.map((a) => (
            <SchedRow
              key={a.id}
              onClick={() => { setViewAlert(a); setCalCreate(false); setCalOpen(true); }}
              title="Open & edit this alert"
            >
              <SchedTitle>
                {a.title}
                {a.source !== "manual" && <SrcTag $manual={false}>{a.source}</SrcTag>}
              </SchedTitle>
              <AlertMeta>{fmtWhen(a.trigger_at)}</AlertMeta>
            </SchedRow>
          ))}
        </AlertList>
      )}

      <Divider />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
        <SectionHead>Inbound inquiries</SectionHead>
        {alerts.length > 0 && (
          <div style={{ display: "flex", gap: "0.4rem" }}>
            {selectMode ? (
              <>
                <SelectBtn onClick={() => setSelected(new Set(alerts.map((a) => a.id)))}>All</SelectBtn>
                <SelectBtn onClick={() => { setSelectMode(false); setSelected(new Set()); }}>Cancel</SelectBtn>
                <SelectBtn $danger disabled={selected.size === 0} onClick={batchDelete}>
                  Delete ({selected.size})
                </SelectBtn>
              </>
            ) : (
              <SelectBtn onClick={() => setSelectMode(true)}>Select</SelectBtn>
            )}
          </div>
        )}
      </div>
      {alerts.length === 0 ? (
        <Empty>No new inquiries.</Empty>
      ) : (
        <AlertList>
          {alerts.map(a => (
            <AlertRow
              key={a.id}
              $unread={a.readBy.length === 0}
              onClick={selectMode ? () => toggleSel(a.id) : undefined}
              style={selectMode ? { cursor: "pointer" } : undefined}
            >
              <AlertSubject>
                {selectMode && (
                  <input type="checkbox" checked={selected.has(a.id)} readOnly style={{ accentColor: colors.pink, marginRight: "0.5rem" }} />
                )}
                {a.subject}
              </AlertSubject>
              <AlertMeta>{new Date(a.createdAt).toLocaleString()}</AlertMeta>
              <AlertBody>{a.body}</AlertBody>
              <AlertFooter>
                <span>
                  {a.fromName && <>From <strong>{a.fromName}</strong> · </>}
                  {a.fromEmail && <>{a.fromEmail} · </>}
                  {a.fromPhone && <>{a.fromPhone}</>}
                </span>
                <RowBtn onClick={() => archive(a.id)} title="Archive">
                  <TrashIcon size={10} /> Archive
                </RowBtn>
              </AlertFooter>
            </AlertRow>
          ))}
        </AlertList>
      )}

      <Divider />

      <SectionHead>System announcements</SectionHead>
      <AnnouncementsPanel />

      <AlertsCalendarModal
        open={calOpen}
        startInCreate={calCreate}
        viewAlert={viewAlert}
        onClose={() => { setCalOpen(false); setViewAlert(null); loadSched(); }}
      />
      <AlertSettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Wrap>
  );
}
