"use client";
// Call record — part of the Dev Server Pool modal (Gio 2026-12-14: "build the call record"). rcs-gov adds
// one block a minute to its record: calls and people on the call server, what the call programs used, and
// the box's network. This shows the peaks and what one person on a call costs, so room for clients' calls
// can be sized from measurements. Read-only.
import { useCallback, useEffect, useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import { StripChart } from "@/app/components/cockpit/instruments";
import { HISTORY_RANGES, type HistoryRange } from "@/lib/rcs-gov/history";
import type { CallsReply } from "@/lib/rcs-gov/calls";
import { Body, Field, Grid, Label, Muted, Pill, Rowline, Spacer, Warn } from "./parts";

const when = (t?: number | null) => (t ? new Date(t * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const dur = (min: number) => (min < 90 ? `${min} min` : `${(min / 60).toFixed(1)} h`);
const num = (v: number | null | undefined, digits = 1) => (typeof v === "number" ? v.toFixed(digits) : "—");
const RANGES = Object.keys(HISTORY_RANGES) as HistoryRange[];

export default function CallRecordSection() {
  const [range, setRange] = useState<HistoryRange>("24h");
  const [data, setData] = useState<CallsReply | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/rcs-gov/calls?range=${range}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setData(j);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [range]);

  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), 60000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const s = data?.summary;
  const pts = data?.points ?? [];

  return (
    <Body>
      <Rowline>
        <Pill $tone={data?.recording ? "ok" : "warn"}>{data?.recording ? "Recording, one line a minute" : s?.lines ? "No new line for 3 minutes" : "Nothing recorded yet"}</Pill>
        <Spacer />
        {RANGES.map((r) => (
          <Tooltip key={r} label={`Last ${HISTORY_RANGES[r].label}`}>
            <NeonButton strong={range === r} onClick={() => setRange(r)}>{r}</NeonButton>
          </Tooltip>
        ))}
      </Rowline>
      {error && <Warn>Could not load the call record: {error}</Warn>}
      {!data && !error && <Muted>Loading…</Muted>}
      {data && s && s.lines > 0 && (
        <>
          <Muted>{s.lines.toLocaleString()} {s.lines === 1 ? "line" : "lines"} · from {when(s.firstAt)} · last {when(s.lastAt)}</Muted>
          <Grid>
            <Field><Label>Most people on calls</Label><strong>{s.peakPeople}</strong><Muted>{s.peakPeople ? `${when(s.peakPeopleAt)} · up to ${s.peakCalls} ${s.peakCalls === 1 ? "call" : "calls"} at once` : "no call in this range"}</Muted></Field>
            <Field><Label>Time with a call open</Label><strong>{dur(s.callMinutes)}</strong><Muted>pages that only show who is present are not counted</Muted></Field>
            <Field><Label>Processor per person</Label><strong>{s.cpuPctPerPerson == null ? "—" : `${num(s.cpuPctPerPerson)}%`}</strong><Muted>{s.cpuPctPerPerson == null ? "needs a recorded call" : "of one core, call server only, average while calls were open"}</Muted></Field>
            <Field><Label>Network out per person</Label><strong>{s.outMbpsPerPerson == null ? "—" : `${num(s.outMbpsPerPerson, 2)} Mbit/s`}</strong><Muted>{s.outMbpsPerPerson == null ? "needs a recorded call" : `above the usual ${num(s.idleOutMbps, 2)} Mbit/s with no call`}</Muted></Field>
            <Field><Label>Call server at its highest</Label><strong>{num(s.peakLkCpuPct)}% · {s.peakLkMb} MB</strong><Muted>processor (100% = one core) and memory</Muted></Field>
            <Field><Label>Sound and video lost</Label><strong>{s.udpDropped.toLocaleString()}</strong><Muted>packets the box dropped on arrival (all programs)</Muted></Field>
          </Grid>
          <StripChart label="People on calls" unit="" height={70} series={[{ name: "people", values: pts.map((p) => p.people), accent: "cyan" }]} />
          <StripChart label="Call server processor (100% = one core)" unit="%" height={70} series={[{ name: "call server", values: pts.map((p) => p.lkCpuPct), accent: "pink" }, { name: "whole box", values: pts.map((p) => p.boxCpuPct), accent: "gold" }]} />
          <StripChart label="Network, whole box" unit=" Mbit/s" height={70} series={[{ name: "out", values: pts.map((p) => p.outMbps), accent: "green" }, { name: "in", values: pts.map((p) => p.inMbps), accent: "cyan" }]} />
          <Muted>Per-person figures are measured, not promised: they come from the calls in this range, and the network figure includes everything else the box sent. One point above two people is still needed before sizing room for larger calls.</Muted>
        </>
      )}
      {data && s && s.lines === 0 && <Muted>The call record starts with the governor&apos;s next line.</Muted>}
    </Body>
  );
}
