"use client";
// Outage write-ups — after every break users could see, half a page in plain words (Gio 2026-12-09):
// what happened, when and how long, who was affected, why, the one fix, who does it, done yes/no.
// The error-spike alert opens a blank one by itself. Stored by mono utils/scripts/site-health/outage-writeups.mjs.
import { useCallback, useEffect, useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import type { Writeup, WriteupInput, WriteupRow } from "@/lib/site-health/writeups";
import { Body, Rowline, Spacer, Muted, Warn, Pill, Label, Grid, Field, ScrollX, DataTable, Area, Wide, RowButton, Editor } from "./SiteHealthControlModal.styles";

const TONE = { open: "critical", draft: "warn", done: "ok" } as const;
const WORD = { open: "Open", draft: "Written", done: "Done" } as const;
const when = (t: number | null) => (t ? new Date(t * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const lasted = (a: number | null, b: number | null) => {
  if (!a || !b || b < a) return "—";
  const m = Math.round((b - a) / 60);
  return m < 1 ? `${b - a} s` : m < 120 ? `${m} min` : `${Math.round(m / 6) / 10} h`;
};
// <input type="datetime-local"> speaks local time without a zone; these two convert to and from seconds.
const toLocal = (t: number | null) => {
  if (!t) return "";
  const d = new Date(t * 1000), p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocal = (v: string) => (v ? Math.floor(new Date(v).getTime() / 1000) : null);

type Draft = Required<Omit<WriteupInput, "id">> & { id?: string };
const blank = (): Draft => ({ title: "", site: "", affected: "", whatHappened: "", why: "", fix: "", owner: "", startedAt: null, endedAt: null, done: false, causeProven: null });
const draftOf = (w: Writeup): Draft => ({ id: w.id, title: w.title, site: w.site, affected: w.affected, whatHappened: w.whatHappened, why: w.why, fix: w.fix, owner: w.owner, startedAt: w.startedAt, endedAt: w.endedAt, done: w.done, causeProven: w.causeProven });

function WriteupEditor({ start, full, busy, onSave, onRemove, onClose }: { start: Draft; full: Writeup | null; busy: boolean; onSave: (d: Draft) => void; onRemove: () => void; onClose: () => void }) {
  const [d, setD] = useState<Draft>(start);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const timesOk = !d.startedAt || !d.endedAt || d.endedAt >= d.startedAt;
  const ok = d.title.trim().length > 0 && timesOk;
  const area = (k: "affected" | "whatHappened" | "why" | "fix", label: string, hint: string) => (
    <Field>
      <Label htmlFor={`wu-${k}`}>{label}</Label>
      <Area id={`wu-${k}`} rows={3} maxLength={4000} value={d[k]} onChange={(e) => set(k, e.target.value)} />
      <Muted>{hint}</Muted>
    </Field>
  );
  return (
    <Editor>
      <Field>
        <Label htmlFor="wu-title">What broke, in one line</Label>
        <Wide id="wu-title" type="text" maxLength={140} value={d.title} aria-invalid={!d.title.trim()} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Grid>
        <Field>
          <Label htmlFor="wu-site">Site or service</Label>
          <Wide id="wu-site" type="text" maxLength={200} value={d.site} onChange={(e) => set("site", e.target.value)} />
        </Field>
        <Field>
          <Label htmlFor="wu-from">Started</Label>
          <Wide id="wu-from" type="datetime-local" value={toLocal(d.startedAt)} onChange={(e) => set("startedAt", fromLocal(e.target.value))} />
        </Field>
        <Field>
          <Label htmlFor="wu-to">Ended</Label>
          <Wide id="wu-to" type="datetime-local" value={toLocal(d.endedAt)} aria-invalid={!timesOk} onChange={(e) => set("endedAt", fromLocal(e.target.value))} />
          <Muted>{timesOk ? `Lasted ${lasted(d.startedAt, d.endedAt)}` : "The end is before the start."}</Muted>
        </Field>
        <Field>
          <Label htmlFor="wu-owner">Who does the fix</Label>
          <Wide id="wu-owner" type="text" maxLength={80} value={d.owner} onChange={(e) => set("owner", e.target.value)} />
        </Field>
      </Grid>
      {area("whatHappened", "What happened", "What a visitor or a teammate saw.")}
      {area("affected", "Who or what was affected", "Which sites, which people, how many requests.")}
      {area("why", "Why", "What let it happen. No blame: the question is what, not who.")}
      <Rowline>
        <Label as="span">Is the cause proven?</Label>
        {([[true, "Yes"], [false, "No"], [null, "Not said"]] as const).map(([v, word]) => (
          <Tooltip key={word} label={`Cause proven: ${word.toLowerCase()}`}>
            <NeonButton strong={d.causeProven === v} disabled={busy} onClick={() => set("causeProven", v)}>{word}</NeonButton>
          </Tooltip>
        ))}
      </Rowline>
      {area("fix", "The one fix", "The single change that stops it happening again.")}
      {full?.counts && <Muted>Counted by the alert: {full.counts.errors} error pages out of {full.counts.requests} requests in the window.</Muted>}
      {full && full.paths.length > 0 && (
        <ScrollX>
          <DataTable>
            <thead><tr><th>Path failing most that hour</th><th>Answer</th><th>Times</th></tr></thead>
            <tbody>{full.paths.map((p) => <tr key={`${p.status} ${p.path}`}><td>{p.path}</td><td>{p.status}</td><td>{p.count}</td></tr>)}</tbody>
          </DataTable>
        </ScrollX>
      )}
      <Rowline>
        <Tooltip label={d.done ? "Fix done" : "Fix not done"}>
          <Lightswitch on={d.done} disabled={busy} ariaLabel="The fix is done" onChange={(on) => set("done", on)} />
        </Tooltip>
        <Label as="span">The fix is done</Label>
        <Spacer />
        {d.id && (
          <Tooltip label="Remove write-up">
            <NeonButton disabled={busy} onClick={onRemove}>Remove</NeonButton>
          </Tooltip>
        )}
        <Tooltip label="Close editor">
          <NeonButton disabled={busy} onClick={onClose}>Close</NeonButton>
        </Tooltip>
        <Tooltip label="Save write-up">
          <NeonButton strong disabled={busy || !ok} onClick={() => onSave(d)}>Save</NeonButton>
        </Tooltip>
      </Rowline>
      {full && <Muted>Last changed {when(full.updatedAt)}{full.updatedBy ? ` by ${full.updatedBy}` : ""}{full.source === "alert" ? " · opened by the spike alert" : ""}</Muted>}
    </Editor>
  );
}

export default function OutageWriteupsSection() {
  const [rows, setRows] = useState<WriteupRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<{ draft: Draft; full: Writeup | null } | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/site-health/writeups", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setRows(j.writeups);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    return () => clearTimeout(first);
  }, [load]);

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); setError(null); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  const ask = async (url: string, init?: RequestInit) => {
    const r = await fetch(url, { cache: "no-store", ...init });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.statusText);
    return j;
  };
  const edit = (id: string) => act(async () => { const w = (await ask(`/api/admin/site-health/writeups/${id}`)) as Writeup; setOpen({ draft: draftOf(w), full: w }); });
  const save = (d: Draft) => act(async () => {
    const w = (await ask("/api/admin/site-health/writeups", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) })) as Writeup;
    setOpen({ draft: draftOf(w), full: w });
    await load();
  });
  const remove = (id: string) => act(async () => { await ask(`/api/admin/site-health/writeups/${id}`, { method: "DELETE" }); setOpen(null); await load(); });

  if (!rows) return <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const waiting = rows.filter((r) => r.status !== "done").length;
  return (
    <Body>
      {error && <Warn>{error}</Warn>}
      <Rowline>
        <Muted>{rows.length === 0 ? "No write-ups yet." : `${rows.length} write-up${rows.length === 1 ? "" : "s"}, ${waiting} not done.`}</Muted>
        <Spacer />
        <Tooltip label="New write-up">
          <NeonButton strong disabled={busy} onClick={() => setOpen({ draft: blank(), full: null })}>New write-up</NeonButton>
        </Tooltip>
      </Rowline>
      {open && (
        <WriteupEditor key={open.full ? `${open.full.id}-${open.full.updatedAt}` : "new"} start={open.draft} full={open.full} busy={busy}
          onSave={(d) => void save(d)} onRemove={() => open.draft.id && void remove(open.draft.id)} onClose={() => setOpen(null)} />
      )}
      {rows.length > 0 && (
        <ScrollX>
          <DataTable>
            <thead><tr><th>What broke</th><th>Started</th><th>Lasted</th><th>Site or service</th><th>State</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><Tooltip label="Open write-up"><RowButton type="button" disabled={busy} onClick={() => void edit(r.id)}>{r.title}</RowButton></Tooltip></td>
                  <td>{when(r.startedAt)}</td>
                  <td>{lasted(r.startedAt, r.endedAt)}</td>
                  <td>{r.site || "—"}</td>
                  <td><Pill $tone={TONE[r.status]}>{WORD[r.status]}</Pill></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </ScrollX>
      )}
      <Muted>Open: the cause or the fix is not written yet. Written: both are there, the fix is not done. A spike in error pages opens a blank one by itself.</Muted>
    </Body>
  );
}
