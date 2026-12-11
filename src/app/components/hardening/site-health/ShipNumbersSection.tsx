"use client";
// How changes went — five numbers per app for the last 7 days (Gio 2026-12-09), the same ones the
// Monday note carries: how often it went live, main to live, failures and their top cause, time back
// to live, builds that never went live. Read-only; counted by mono utils/scripts/weekly-note/ship-numbers.mjs.
import { useCallback, useEffect, useState } from "react";
import type { ShipApp, ShipNumbers } from "@/lib/site-health/ship-numbers";
import { Body, Muted, Warn, ScrollX, DataTable, Bad, Good } from "./SiteHealthControlModal.styles";

const dur = (m: number | null) => (m == null ? "not measurable" : m < 90 ? `${m < 10 ? m : Math.round(m)} min` : `${Math.round(m / 6) / 10} h`);

function Row({ a }: { a: ShipApp }) {
  return (
    <tr>
      <td>{a.app}</td>
      <td>{a.shipped}</td>
      <td>{dur(a.toLiveMin)}</td>
      <td>{a.failed ? <Bad>{a.failed}</Bad> : <Good>0</Good>}{a.topCause && <Muted as="span"> · mostly {a.topCause.label} ({a.topCause.count})</Muted>}</td>
      <td>{dur(a.recoverMin)}</td>
      <td>{a.wasted} of {a.staged}</td>
    </tr>
  );
}

const span = (days: number) => (days === 1 ? "last day" : `last ${days} days`);

export default function ShipNumbersSection() {
  const [data, setData] = useState<ShipNumbers | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/site-health/ship-numbers", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setData(j);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), 300000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  if (!data) return <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const side = data.apps.filter((a) => a.refused || a.held);
  return (
    <Body>
      {error && <Warn>{error}</Warn>}
      {data.apps.length === 0 ? <Muted>No builds or deploys in the {span(data.days)}.</Muted> : (
        <ScrollX>
          <DataTable>
            <thead><tr><th>App · {span(data.days)}</th><th>Went live</th><th>Main to live</th><th>Failed</th><th>Back live after a failure</th><th>Builds that never went live</th></tr></thead>
            <tbody>{data.apps.map((a) => <Row key={a.app} a={a} />)}</tbody>
          </DataTable>
        </ScrollX>
      )}
      {side.map((a) => (
        <Muted key={a.app}>
          {a.app}: {a.refused} run{a.refused === 1 ? "" : "s"} refused before building (box busy or short of disk), {a.held} deploy{a.held === 1 ? "" : "s"} held for a package approval. Neither counts as failed.
        </Muted>
      ))}
      <Muted>Middle values. Main to live counted on {data.apps.reduce((n, a) => n + a.toLiveCounted, 0)} deploys. The same lines go out in the Monday note.</Muted>
    </Body>
  );
}
