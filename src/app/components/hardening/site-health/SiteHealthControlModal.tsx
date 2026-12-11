"use client";
// Site health — Utils tile (Gio 2026-12-09). Error pages and slow pages per site, counted from the
// lines the web server already writes, plus the success target ("999 out of 1,000 requests work").
// Counting, alert and the Monday note: mono utils/scripts/site-health/ (README there). This panel
// shows today and the last 7 days and tunes the target, the slow threshold and the alert.
import { useCallback, useEffect, useState } from "react";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";
import Tooltip from "@/app/components/ui/Tooltip";
import NeonButton from "@tgv/module-component-library/components/ui/NeonButton";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import type { SiteCounts, SiteHealthConfig, SiteHealthSite, SiteHealthState } from "@/lib/site-health/site-health";
import { SITE_HEALTH_NAMES } from "@/lib/site-health/site-health";
import ShipNumbersSection from "./ShipNumbersSection";
import OutageWriteupsSection from "./OutageWriteupsSection";
import { Body, Rowline, Spacer, Muted, Warn, Pill, Label, Grid, Field, Num, Text, ScrollX, DataTable, Figure, Card, CardTitle, Bars, BarSlot, BarAll, BarBad, Axis, Bad, Good } from "./SiteHealthControlModal.styles";

const n = (v: number) => v.toLocaleString("en-US");
const pct = (part: number, all: number) => (all ? `${((part / all) * 100).toFixed(part && part / all < 0.001 ? 3 : 2)}%` : "—");
const ago = (t?: number | null) => {
  if (!t) return "never";
  const s = Math.max(0, Math.round(Date.now() / 1000 - t));
  return s < 90 ? `${s}s ago` : s < 5400 ? `${Math.round(s / 60)}m ago` : new Date(t * 1000).toLocaleString();
};
const hourLabel = (t: number) => new Date(t * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
const dayLabel = (t: number) => new Date(t * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric" });
/** A per-1,000 figure: whole numbers plain ("1,000"), one decimal only when there is one ("997.1"). */
const fig = (v: number) => (Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1));
const worked = (v: number | null, target: number) => (v == null ? "No requests yet" : `${fig(v)} of 1,000 worked; target ${fig(target)}`);

function ErrorBars({ items, label }: { items: { t: number; requests: number; errors: number }[]; label: (t: number) => string }) {
  const maxR = Math.max(1, ...items.map((i) => i.requests));
  const maxE = Math.max(1, ...items.map((i) => i.errors));
  return (
    <div>
      <Bars>
        {items.map((i) => (
          <Tooltip key={i.t} label={`${label(i.t)} · ${n(i.errors)} error${i.errors === 1 ? "" : "s"}`}>
            <BarSlot>
              <BarAll style={{ height: `${Math.max(i.requests ? 4 : 0, (i.requests / maxR) * 100)}%` }} />
              {i.errors > 0 && <BarBad style={{ height: `${Math.max(12, (i.errors / maxE) * 100)}%` }} />}
            </BarSlot>
          </Tooltip>
        ))}
      </Bars>
      <Axis><span>{label(items[0]?.t ?? 0)}</span><span>grey: requests · red: error pages</span><span>{label(items[items.length - 1]?.t ?? 0)}</span></Axis>
    </div>
  );
}

function CountsRow({ name, c, timed }: { name: string; c: SiteCounts; timed: boolean }) {
  const people = c.errors - c.errorsOwn - c.errorsBots;
  return (
    <tr>
      <td>{name}</td>
      <td>{n(c.requests)}</td>
      <td>{c.errors ? <Bad>{n(c.errors)}</Bad> : <Good>0</Good>} <Muted as="span">({pct(c.errors, c.requests)})</Muted></td>
      <td>{n(Math.max(0, people))} · {n(c.errorsBots)} · {n(c.errorsOwn)}</td>
      <td>{timed ? `${n(c.slowPages)} of ${n(c.timedPages)}` : "not measurable yet"}</td>
      <td>{n(c.refused)}</td>
      <td>{n(c.bots)}</td>
    </tr>
  );
}

function Settings({ state, busy, onSave }: { state: SiteHealthState; busy: boolean; onSave: (patch: Partial<SiteHealthConfig>) => void }) {
  const c = state.config;
  const [d, setD] = useState<{ target?: string; min?: string; pct?: string; to?: string }>({});
  const target = d.target ?? String(c.successTargetPer1000), min = d.min ?? String(c.alertMin5xx), share = d.pct ?? String(c.alertPct), to = d.to ?? c.alertTo;
  const [tLo, tHi] = state.bounds.successTargetPer1000, [mLo, mHi] = state.bounds.alertMin5xx, [pLo, pHi] = state.bounds.alertPct;
  const tn = Number(target), mn = Number(min), pn = Number(share);
  const tOk = target.trim() !== "" && tn >= tLo && tn <= tHi && Math.round(tn * 10) === tn * 10;
  const mOk = Number.isInteger(mn) && mn >= mLo && mn <= mHi;
  const pOk = share.trim() !== "" && pn >= pLo && pn <= pHi;
  const toOk = SITE_HEALTH_NAMES.test(to);
  const dirty = target !== String(c.successTargetPer1000) || min !== String(c.alertMin5xx) || share !== String(c.alertPct) || to !== c.alertTo;
  const valid = tOk && mOk && pOk && toOk;
  return (
    <Body>
      <Rowline>
        <Tooltip label={c.enabled ? "Counting on" : "Counting off"}>
          <Lightswitch on={c.enabled} disabled={busy} ariaLabel="Count error and slow pages" onChange={(on) => onSave({ enabled: on })} />
        </Tooltip>
        <Label as="span">Counting</Label>
        <Tooltip label={c.alert ? "Alert on" : "Alert off"}>
          <Lightswitch on={c.alert} disabled={busy} ariaLabel="Send a TIM note on an error spike" onChange={(on) => onSave({ alert: on })} />
        </Tooltip>
        <Label as="span">TIM note on a spike</Label>
      </Rowline>
      <Field>
        <Label as="span">A page is slow after</Label>
        <Rowline>
          {state.choices.slowSec.map((s) => (
            <Tooltip key={s} label={`Slow after ${s} s`}>
              <NeonButton strong={c.slowSec === s} disabled={busy || c.slowSec === s} onClick={() => onSave({ slowSec: s })}>{s} s</NeonButton>
            </Tooltip>
          ))}
        </Rowline>
        <Muted>Changing it re-reads the last 8 days too.</Muted>
      </Field>
      <Grid>
        <Field>
          <Label htmlFor="sh-target">Success target (of 1,000)</Label>
          <Num id="sh-target" type="number" min={tLo} max={tHi} step={0.1} value={target} aria-invalid={!tOk} onChange={(e) => setD({ ...d, target: e.target.value })} />
          <Muted>{tOk ? "A request that got an error page did not work." : `From ${tLo} to ${tHi}, one decimal at most.`}</Muted>
        </Field>
        <Field>
          <Label htmlFor="sh-min">Spike: error pages in 5 min</Label>
          <Num id="sh-min" type="number" min={mLo} max={mHi} step={1} value={min} aria-invalid={!mOk} onChange={(e) => setD({ ...d, min: e.target.value })} />
          <Muted>{mOk ? "At least this many in one 5-minute window." : `A whole number from ${mLo} to ${mHi}.`}</Muted>
        </Field>
        <Field>
          <Label htmlFor="sh-pct">Spike: share of requests (%)</Label>
          <Num id="sh-pct" type="number" min={pLo} max={pHi} step={0.1} value={share} aria-invalid={!pOk} onChange={(e) => setD({ ...d, pct: e.target.value })} />
          <Muted>{pOk ? "And more than this share of that window." : `From ${pLo} to ${pHi}.`}</Muted>
        </Field>
        <Field>
          <Label htmlFor="sh-to">Who is told (TIM names)</Label>
          <Text id="sh-to" type="text" value={to} aria-invalid={!toOk} onChange={(e) => setD({ ...d, to: e.target.value })} />
          <Muted>{toOk ? "Empty = whoever gets the nightly routine's alerts. One note per site per hour, and one every Monday." : "Letters, digits, dots, commas, @ and dashes."}</Muted>
        </Field>
      </Grid>
      <Rowline>
        <Spacer />
        <Tooltip label="Reset">
          <NeonButton disabled={busy || !dirty} onClick={() => setD({})}>Reset</NeonButton>
        </Tooltip>
        <Tooltip label="Save settings">
          <NeonButton strong disabled={busy || !dirty || !valid} onClick={() => { onSave({ successTargetPer1000: tn, alertMin5xx: mn, alertPct: pn, alertTo: to.trim() }); setD({}); }}>Save</NeonButton>
        </Tooltip>
      </Rowline>
    </Body>
  );
}

export default function SiteHealthControlModal({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<SiteHealthState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [readAt, setReadAt] = useState(0); // when this panel last got an answer, in seconds

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/site-health", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setReadAt(Date.now() / 1000);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), 60000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);

  const save = async (patch: Partial<SiteHealthConfig>) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/site-health", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.statusText);
      setState(j);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const loading = <Muted>{error ? `Could not load: ${error}` : "Loading…"}</Muted>;
  const sites = state?.sites ?? [];
  const site: SiteHealthSite | null = sites.find((s) => s.site === picked) ?? sites[0] ?? null;
  const timed = !!state?.log.hasTime;
  const stale = state?.log.lastRunAt ? readAt - state.log.lastRunAt > 600 : true;

  const sections: HCMSection[] = [
    {
      id: "target",
      title: "Did the sites work?",
      qmbm: "The target is how many of every 1,000 requests must work. A request that got an error page (the site failed to answer properly) did not work; everything else did. Figures are rounded down, so 998.96 never shows as 999. Every Monday a TIM note says, per site, whether the target was held, the figure and the worst day.",
      body: !state ? loading : (
        <Body>
          {error && <Warn>{error}</Warn>}
          {!state.config.enabled && <Warn>Counting is switched off, so these figures are not moving.</Warn>}
          {state.config.enabled && stale && <Warn>No reading in the last 10 minutes (last: {ago(state.log.lastRunAt)}). The 2-minute timer may not be running on this box.</Warn>}
          {sites.length === 0 && <Muted>No requests counted yet.</Muted>}
          <Grid>
            {sites.map((s) => {
              const t = s.success.target;
              return (
                <Card key={s.site}>
                  <CardTitle>{s.label}</CardTitle>
                  <Muted>Today</Muted>
                  <Figure $ok={s.success.today == null ? null : s.success.today >= t}>{worked(s.success.today, t)}</Figure>
                  <Muted>Last 7 days</Muted>
                  <Figure $ok={s.success.week == null ? null : s.success.week >= t}>{worked(s.success.week, t)}</Figure>
                  <Rowline>
                    <Pill $tone={s.success.week == null ? "warn" : s.success.week >= t ? "ok" : "critical"}>{s.success.week == null ? "No data" : s.success.week >= t ? "Target held" : "Target missed"}</Pill>
                    {s.success.worstDay && <Muted>Worst day: {dayLabel(s.success.worstDay.t)} at {fig(s.success.worstDay.per1000)}</Muted>}
                  </Rowline>
                </Card>
              );
            })}
          </Grid>
          <Muted>Last reading {ago(state.log.lastRunAt)} · newest request counted {ago(state.log.lastLineAt)}</Muted>
        </Body>
      ),
    },
    {
      id: "counts",
      title: "Error pages and slow pages",
      qmbm: "Error pages: the site answered with a failure (status 500 to 599). 'People · bots · our checks' splits them by who asked: visitors, crawlers and scripts, and our own uptime and parity checkers. Refused or missing: the site said no or 'not found' to a real-looking request; attack scanners are left out. Slow pages: pages that took longer than the threshold below; files like images are not counted.",
      body: !state ? loading : (
        <Body>
          {(!state.log.hasHost || !timed) && (
            <Warn>
              The web server&apos;s log does not yet {!state.log.hasHost && "name the site"}{!state.log.hasHost && !timed && " or "}{!timed && "say how long each request took"}.
              {!state.log.hasHost && " So every site is counted together."}{!timed && " Slow pages cannot be counted."} One setting on the web server adds both; the exact change is in utils/scripts/site-health/README.md and needs Gio&apos;s word, because it touches the live web server.
            </Warn>
          )}
          <ScrollX>
            <DataTable>
              <thead><tr><th>Site · today</th><th>Requests</th><th>Error pages</th><th>People · bots · our checks</th><th>Slow pages</th><th>Refused or missing</th><th>Bot requests</th></tr></thead>
              <tbody>{sites.map((s) => <CountsRow key={s.site} name={s.label} c={s.today} timed={timed} />)}</tbody>
            </DataTable>
          </ScrollX>
          <ScrollX>
            <DataTable>
              <thead><tr><th>Site · last 7 days</th><th>Requests</th><th>Error pages</th><th>People · bots · our checks</th><th>Slow pages</th><th>Refused or missing</th><th>Bot requests</th></tr></thead>
              <tbody>{sites.map((s) => <CountsRow key={s.site} name={s.label} c={s.week} timed={timed} />)}</tbody>
            </DataTable>
          </ScrollX>
          {sites.length > 1 && (
            <Rowline>
              {sites.slice(0, 12).map((s) => (
                <NeonButton key={s.site} strong={site?.site === s.site} onClick={() => setPicked(s.site)}>{s.label}</NeonButton>
              ))}
            </Rowline>
          )}
          {site && (
            <>
              <Label as="span">{site.label} · last 24 hours, by hour</Label>
              <ErrorBars items={site.hours} label={hourLabel} />
              <Label as="span">{site.label} · last 7 days, by day</Label>
              <ErrorBars items={site.days} label={dayLabel} />
              <Label as="span">Paths with the most error pages, 7 days</Label>
              {site.failing.length === 0 ? <Muted>None.</Muted> : (
                <ScrollX>
                  <DataTable>
                    <thead><tr><th>Path</th><th>Answer</th><th>Times</th></tr></thead>
                    <tbody>{site.failing.map((p) => <tr key={`${p.status} ${p.path}`}><td>{p.path}</td><td>{p.status}</td><td>{n(p.count)}</td></tr>)}</tbody>
                  </DataTable>
                </ScrollX>
              )}
              <Label as="span">Pages asked for that do not exist, 7 days</Label>
              {site.missing.length === 0 ? <Muted>None.</Muted> : (
                <ScrollX>
                  <DataTable>
                    <thead><tr><th>Path</th><th>Answer</th><th>Times</th></tr></thead>
                    <tbody>{site.missing.map((p) => <tr key={`${p.status} ${p.path}`}><td>{p.path}</td><td>{p.status}</td><td>{n(p.count)}</td></tr>)}</tbody>
                  </DataTable>
                </ScrollX>
              )}
            </>
          )}
          {state.alerts.length > 0 && (
            <>
              <Label as="span">Spike notes sent</Label>
              <ScrollX>
                <DataTable>
                  <thead><tr><th>When</th><th>Site</th><th>Error pages</th><th>Requests</th></tr></thead>
                  <tbody>{state.alerts.slice(0, 8).map((a) => <tr key={`${a.t}${a.site}`}><td>{new Date(a.t * 1000).toLocaleString()}</td><td>{a.site === "*" ? "all sites together" : a.site === "(other)" ? "other hosts" : a.site}</td><td>{n(a.e5)}</td><td>{n(a.r)}</td></tr>)}</tbody>
                </DataTable>
              </ScrollX>
            </>
          )}
        </Body>
      ),
    },
    {
      id: "writeups",
      title: "Outage write-ups",
      qmbm: "After every break users could see, half a page in plain words: what happened, when and for how long, who was affected, why, the one fix, who does it, and whether the fix is done. No blame: the question is what let it happen. A spike in error pages opens a blank one by itself, with the counts and failing paths filled in, and the TIM note names it.",
      body: <OutageWriteupsSection />,
    },
    {
      id: "shipping",
      title: "How changes went",
      qmbm: "Five numbers per app for the last 7 days. Went live: deploys that finished well. Main to live: from the moment a change reached main to the moment it was live. Failed: builds or deploys that stopped with an error, with the most common cause. Back live after a failure: how long until the next good deploy. Builds that never went live: built and staged, then never used. The same lines go out in the Monday note.",
      body: <ShipNumbersSection />,
    },
    {
      id: "settings",
      title: "Target, threshold and alert",
      qmbm: "The success target is the share of requests that must work. The slow threshold decides when a page counts as slow. The spike alert sends one TIM note when a site returns many error pages inside five minutes: both numbers must be passed, so one failed request on a quiet night does not wake anyone.",
      body: !state ? loading : <Settings state={state} busy={busy} onSave={(p) => void save(p)} />,
    },
  ];

  return (
    <HardeningControlModal
      title="Site health"
      subtitle="Error pages, slow pages and the success target, per site"
      qmbm="Counts what visitors actually got from each site: how many requests worked, how many got an error page, and how many pages were slow. It reads the web server's own log every 2 minutes and keeps counts only, for 8 days. No outside service."
      sections={sections}
      auditLogView={<AuditLogTimeline endpoint="/api/admin/site-health/audit-log" />}
      onClose={onClose}
    />
  );
}
