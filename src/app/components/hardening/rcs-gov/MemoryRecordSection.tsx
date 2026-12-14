"use client";
// Memory record — part of the Dev Server Pool modal (Gio 2026-12-14: "build the record step first, and
// put that on our cockpit"). rcs-gov writes one line a minute for the lanes' group and the workshop
// group; this shows the highest use against the wall, how long the group stood still, and what the wall
// would need to keep 25% spare. Read-only: it changes no limit.
import { useCallback, useEffect, useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { StripChart } from "@/app/components/cockpit/instruments";
import { HEADROOM, HISTORY_GROUPS, HISTORY_RANGES, type HistoryGroup, type HistoryRange, type HistoryReply } from "@/lib/rcs-gov/history";
import { Body, Field, Grid, Label, Muted, Pill, Rowline, Spacer, Warn } from "./parts";

const gb = (mb?: number | null) => (typeof mb === "number" ? `${(mb / 1024).toFixed(1)} GB` : "—");
const when = (t?: number | null) => (t ? new Date(t * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const dur = (sec: number) => (sec < 90 ? `${Math.round(sec)} s` : sec < 5400 ? `${Math.round(sec / 60)} min` : `${(sec / 3600).toFixed(1)} h`);
const RANGES = Object.keys(HISTORY_RANGES) as HistoryRange[];
const GROUPS = Object.keys(HISTORY_GROUPS) as HistoryGroup[];

export default function MemoryRecordSection() {
  const [group, setGroup] = useState<HistoryGroup>("lanes");
  const [range, setRange] = useState<HistoryRange>("24h");
  const [data, setData] = useState<HistoryReply | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/rcs-gov/history?group=${group}&range=${range}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setData(j);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [group, range]);

  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), 60000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const s = data?.summary;
  const pts = data?.points ?? [];
  const wallGb = s?.wallMb ? s.wallMb / 1024 : undefined;
  const fits = s?.roomMb != null && s.wallMb != null ? s.roomMb <= s.wallMb : null;
  const fresh = data && data.group === group && data.range === range;

  return (
    <Body>
      <Rowline>
        {GROUPS.map((g) => (
          <Tooltip key={g} label={`Show ${HISTORY_GROUPS[g]}`}>
            <NeonButton strong={group === g} onClick={() => setGroup(g)}>{HISTORY_GROUPS[g]}</NeonButton>
          </Tooltip>
        ))}
        <Spacer />
        {RANGES.map((r) => (
          <Tooltip key={r} label={`Last ${HISTORY_RANGES[r].label}`}>
            <NeonButton strong={range === r} onClick={() => setRange(r)}>{r}</NeonButton>
          </Tooltip>
        ))}
      </Rowline>
      {error && <Warn>Could not load the record: {error}</Warn>}
      {!data && !error && <Muted>Loading…</Muted>}
      {data && s && (
        <>
          <Rowline>
            <Pill $tone={data.recording ? "ok" : "warn"}>{data.recording ? "Recording, one line a minute" : s.lines ? "No new line for 3 minutes" : "Nothing recorded yet"}</Pill>
            <Muted>{s.lines ? `${s.lines.toLocaleString()} ${s.lines === 1 ? "line" : "lines"} · from ${when(s.firstAt)} · last ${when(s.lastAt)}` : "The record starts when the governor is next installed."}{fresh ? "" : " · loading…"}</Muted>
          </Rowline>
          {s.lines > 0 && (
            <>
              <Grid>
                <Field><Label>Highest use</Label><strong>{gb(s.peakMb)}</strong><Muted>{when(s.peakAt)}{s.topLane ? ` · largest session: ${s.topLane} (${s.topMb ?? "?"} MB)` : ""}</Muted></Field>
                <Field><Label>Wall now</Label><strong>{gb(s.wallMb)}</strong><Muted>{s.peakMb != null && s.wallMb ? `highest use was ${Math.round((s.peakMb / s.wallMb) * 100)}% of it` : "no wall set"}</Muted></Field>
                <Field><Label>Highest use + {Math.round((HEADROOM - 1) * 100)}%</Label><strong>{gb(s.roomMb)}</strong><Muted>{fits == null ? "—" : fits ? "fits inside the wall with spare room" : "more than the wall: no spare room at the peak"}</Muted></Field>
                <Field><Label>Stood still</Label><strong>{dur(s.stallSec)}</strong><Muted>{s.worstStallPct >= 1 ? `worst minute ${Math.round(s.worstStallPct)}% · ${when(s.worstStallAt)}` : "no minute above 1%"}</Muted></Field>
                <Field><Label>Programs stopped</Label><strong>{s.kills}</strong><Muted>{s.wallTouches.toLocaleString()} touches of the wall</Muted></Field>
                {group === "lanes" && <Field><Label>Most sessions open</Label><strong>{s.sessionsMax ?? "—"}</strong><Muted>{s.peakMb != null && s.sessionsMax ? `about ${Math.round(s.peakMb / s.sessionsMax)} MB each at the peak` : "—"}</Muted></Field>}
              </Grid>
              {fits === false && <Warn>The highest use plus 25% is more than the wall. Close lanes or raise the limit before the group fills.</Warn>}
              <StripChart label="Memory in use (dashed line: the wall)" unit=" GB" max={wallGb ? wallGb * 1.1 : undefined} warn={wallGb} height={110}
                series={[{ name: "total", values: pts.map((p) => p.peakMb / 1024), accent: "cyan" }, { name: "programs", values: pts.map((p) => p.anonMb / 1024), accent: "pink" }]} />
              <StripChart label="Time stood still" unit="%" height={70} series={[{ name: "still", values: pts.map((p) => p.stallPct), accent: "red" }]} />
              <StripChart label="Re-reads from disk" unit="/s" height={70} series={[{ name: "re-reads", values: pts.map((p) => p.rereads), accent: "gold" }]} />
              {group === "lanes" && <StripChart label="Sessions open" unit="" height={60} series={[{ name: "sessions", values: pts.map((p) => p.sessions ?? 0), accent: "green" }]} />}
              <Muted>Total = programs' own memory plus the files they keep ready. A group that stands still while far from its wall is waiting on the box, not on its own limit.</Muted>
            </>
          )}
        </>
      )}
    </Body>
  );
}
