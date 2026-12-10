"use client";
// The screen map (Gio 2026-12-09): every screen is a row, eight kinds of device are the columns (three browser
// sizes, the Mac and PC apps, the iPhone, Android and tablet apps), and every cell ticks itself with four checks:
// Same parts, Fits, Looks right, Fresh. Green means right, not just unchanged. A cell opens to its four answers,
// its picture beside the approved one, and (admin) Approve / Shoot again. The open cell and the filter live in the
// address (?cell=column:row&show=bad), so a cell can be linked to. Data: GET /api/parity/map (checks.mjs writes
// map.json); pictures: GET /api/parity/shot; buttons: POST /api/parity { op: approve | unapprove | shoot }.
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Tooltip from "@/app/components/ui/Tooltip";
import { PillButton } from "@/app/styled";
import type { CellState, MapCell, MapColumn, MapRow } from "@/lib/parity";
import * as S from "./CodeHealthPanel.styles";
import * as P from "./ParityPanel.styles";
import * as M from "./ParityMap.styles";
import { useParityMap } from "./useParityMap";

type Post = (body: Record<string, unknown>, label: string) => Promise<void>;
type Show = "all" | "bad" | "warn" | "stale" | "none";
const SHOWS: Array<{ key: Show; label: string; tip: string }> = [
  { key: "all", label: "All", tip: "Every screen" },
  { key: "bad", label: "Broken", tip: "Cut off or parts missing" },
  { key: "warn", label: "To look at", tip: "Looks off" },
  { key: "stale", label: "Stale", tip: "Not from the latest code" },
  { key: "none", label: "Not shot", tip: "No picture yet" },
];
const WORD: Record<CellState, string> = { ok: "all four pass", bad: "broken", warn: "needs a look", stale: "stale", none: "not checked", na: "not there" };
const CHECK_NAME = { parts: "Same parts", fits: "Fits", looks: "Looks right", fresh: "Fresh" } as const;
const fmtAt = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};

/** ?cell= and ?show= in the address, kept beside the page's own ?view=. */
const read = (): { cell: string | null; show: Show } => {
  const q = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const show = q.get("show") as Show | null;
  return { cell: q.get("cell"), show: show && SHOWS.some((x) => x.key === show) ? show : "all" };
};
function useAddress() {
  const [state, setState] = useState<{ cell: string | null; show: Show }>({ cell: null, show: "all" });
  useEffect(() => {
    const sync = () => setState(read());
    sync();
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      const q = new URLSearchParams(window.location.search); // leaving the panel: take its own keys with it
      q.delete("cell"); q.delete("show");
      window.history.replaceState({}, "", `${window.location.pathname}${q.size ? `?${q}` : ""}`);
    };
  }, []);
  const write = useCallback((next: Partial<{ cell: string | null; show: Show }>) => {
    const s = { ...read(), ...next }; // the address is the truth; state follows it
    const q = new URLSearchParams(window.location.search);
    if (s.cell) q.set("cell", s.cell); else q.delete("cell");
    if (s.show !== "all") q.set("show", s.show); else q.delete("show");
    window.history.replaceState({}, "", `${window.location.pathname}${q.size ? `?${q}` : ""}`);
    setState(s);
  }, []);
  return [state, write] as const;
}

export default function ParityMap({ post, busy }: { post: Post; busy: boolean }) {
  const { map, loaded, error, reload } = useParityMap();
  const [{ cell: openId, show }, setAddress] = useAddress();
  const [find, setFind] = useState("");

  const groups = useMemo(() => {
    if (!map) return [];
    const q = find.trim().toLowerCase();
    const out = new Map<string, MapRow[]>();
    for (const r of map.rows) {
      if (q && !`${r.label} ${r.id} ${r.group}`.toLowerCase().includes(q)) continue;
      if (show !== "all" && !Object.values(r.cells).some((c) => c.state === show)) continue;
      out.set(r.group, [...(out.get(r.group) ?? []), r]);
    }
    return [...out.entries()];
  }, [map, find, show]);

  if (!loaded) return <S.Card><S.CardTitle>Screen map</S.CardTitle><S.Faint>Reading the screen map…</S.Faint></S.Card>;
  if (!map) {
    return (
      <S.Card>
        <S.CardTitle>Screen map · every screen on eight kinds of device</S.CardTitle>
        <S.Faint>{error ? `Could not read the screen map: ${error}` : "No map yet. The first run of the checks writes it (nightly, or when a rig leaves its first shots)."}</S.Faint>
      </S.Card>
    );
  }

  const total = (k: CellState) => Object.values(map.summary).reduce((s, c) => s + (c[k] ?? 0), 0);
  const cov = map.coverage;
  const held = map.columns.filter((c) => map.installHold?.[c.id]?.hold);
  const [openCol, openRow] = openId ? [openId.slice(0, openId.indexOf(":")), openId.slice(openId.indexOf(":") + 1)] : [null, null];
  const row = openRow ? map.rows.find((r) => r.id === openRow) : undefined;
  const col = openCol ? map.columns.find((c) => c.id === openCol) : undefined;
  const cell = row && col ? row.cells[col.id] : undefined;

  return (
    <S.Card>
      <S.CardTitle>Screen map · every screen on eight kinds of device · four checks per cell</S.CardTitle>
      <M.Tally>
        <M.Stat><b>{cov?.total ? `${cov.pct}%` : "—"}</b><span>{cov?.mapped ?? 0} of {cov?.total ?? 0} screens mapped</span></M.Stat>
        <M.Stat $tone="green"><b>{total("ok")}</b><span>cells all four pass</span></M.Stat>
        <M.Stat $tone="red"><b>{total("bad")}</b><span>broken</span></M.Stat>
        <M.Stat $tone="gold"><b>{total("warn")}</b><span>to look at</span></M.Stat>
        <M.Stat $tone="faint"><b>{total("stale")}</b><span>stale</span></M.Stat>
        <M.Stat $tone="faint"><b>{total("none")}</b><span>not shot yet</span></M.Stat>
      </M.Tally>
      {held.map((c) => (
        <M.Hold key={c.id}>
          {c.label} {c.sub}: automatic install is on hold. {map.installHold[c.id].cells.length} screen{map.installHold[c.id].cells.length === 1 ? "" : "s"} do not fit
          ({map.installHold[c.id].cells.slice(0, 4).map((x) => x.label).join(", ")}{map.installHold[c.id].cells.length > 4 ? "…" : ""}). Update now still installs.
        </M.Hold>
      ))}
      <P.Bar>
        {SHOWS.map((s) => (
          <Tooltip key={s.key} label={s.tip}>
            <PillButton $color={s.key === "bad" ? "pink" : "cyan"} $active={show === s.key} onClick={() => setAddress({ show: s.key })}>{s.label}</PillButton>
          </Tooltip>
        ))}
        <M.Search value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a screen" aria-label="Find a screen" />
      </P.Bar>

      <M.Scroller>
        <M.Grid $cols={map.columns.length} role="table" aria-label="Screen map">
          <M.Corner />
          {map.columns.map((c) => (
            <M.ColHead key={c.id} $held={!!map.installHold?.[c.id]?.hold}><b>{c.label}</b><span>{c.sub}</span></M.ColHead>
          ))}
          {groups.map(([group, rows]) => (
            <Fragment key={group}>
              <M.GroupHead>{group} · {rows.length}</M.GroupHead>
              {rows.map((r) => (
                <Fragment key={r.id}>
                  <M.RowHead>{r.label}{r.drawn === "once" ? <small>drawn once</small> : null}{r.needs?.length ? <small>{r.needs[0]}</small> : null}</M.RowHead>
                  {map.columns.map((c) => {
                    const x = r.cells[c.id] ?? { state: "na" as CellState };
                    const id = `${c.id}:${r.id}`;
                    return (
                      <Tooltip key={c.id} label={`${c.label} ${c.sub}: ${WORD[x.state]}`.slice(0, 25)}>
                        <M.Cell type="button" $state={x.state} $on={openId === id} disabled={x.state === "na"} aria-label={`${r.label}, ${c.label} ${c.sub}: ${WORD[x.state]}`}
                          onClick={() => setAddress({ cell: openId === id ? null : id })}>
                          {x.state === "na" ? <span>—</span> : <i />}
                        </M.Cell>
                      </Tooltip>
                    );
                  })}
                </Fragment>
              ))}
            </Fragment>
          ))}
        </M.Grid>
      </M.Scroller>
      {!groups.length && <S.Faint>No screen matches.</S.Faint>}
      <M.Key>
        <span><M.KeyDot $state="ok" />all four checks pass</span>
        <span><M.KeyDot $state="warn" />looks off, needs a look</span>
        <span><M.KeyDot $state="bad" />broken (cut off, half drawn, missing)</span>
        <span><M.KeyDot $state="stale" />stale: not from the latest code</span>
        <span><M.KeyDot $state="none" />not checked yet</span>
        <span>— screen doesn&apos;t exist there</span>
      </M.Key>
      <S.Faint>Checked {fmtAt(map.at)} · screen list from the code map {fmtAt(map.screensAt)}{error ? ` · last refresh failed: ${error}` : ""}</S.Faint>

      {row && col && cell && (
        <CellDetail row={row} col={col} cell={cell} looks={map.looks} sameBar={map.same ?? 95} busy={busy} stamp={map.at}
          onClose={() => setAddress({ cell: null })}
          act={async (op, ids, label) => { await post({ op, ids }, label); setTimeout(() => void reload(), 4000); }} />
      )}

      {map.unmapped?.length > 0 && (
        <M.Unmapped>
          <summary>{map.unmapped.length} screen{map.unmapped.length === 1 ? "" : "s"} the code map knows that no row checks yet</summary>
          <ul>
            {map.unmapped.map((u) => (
              <li key={`${u.path}#${u.name}`}>{u.name} <S.Faint>· {u.kind} · {u.why}</S.Faint><br /><code>{u.path}</code></li>
            ))}
          </ul>
        </M.Unmapped>
      )}
    </S.Card>
  );
}

function CellDetail({ row, col, cell, looks, sameBar, busy, stamp, onClose, act }: {
  row: MapRow; col: MapColumn; cell: MapCell; looks: number; sameBar: number; busy: boolean; stamp: string; onClose: () => void;
  act: (op: "approve" | "unapprove" | "shoot", ids: string[], label: string) => Promise<void>;
}) {
  const parts = cell.devices ? Object.entries(cell.devices) : [["", cell] as [string, MapCell]];
  const id = `${col.id}:${row.id}`;
  return (
    <M.Detail>
      <M.DetailHead>
        <h4>
          {row.label} · {col.label} {col.sub}
          <small>{col.size} · {col.engine} · {WORD[cell.state]}{cell.note ? ` · ${cell.note}` : ""}{row.path ? ` · ${row.component ? `${row.component} · ` : ""}${row.path}` : ""}</small>
        </h4>
        <P.Actions>
          {cell.state !== "none" && (
            <Tooltip label="Accept this picture">
              <PillButton $color="green" disabled={busy} onClick={() => void act("approve", [id], `Approve ${row.label}`)}>Approve</PillButton>
            </Tooltip>
          )}
          {parts.some(([, c]) => c.approved) && (
            <Tooltip label="Forget the approval">
              <PillButton $color="gold" disabled={busy} onClick={() => void act("unapprove", [id], `Un-approve ${row.label}`)}>Un-approve</PillButton>
            </Tooltip>
          )}
          {col.rig === "parity" && (
            <Tooltip label="Shoot this screen now">
              <PillButton $color="cyan" disabled={busy} onClick={() => void act("shoot", [row.id], `Shoot ${row.label}`)}>Shoot again</PillButton>
            </Tooltip>
          )}
          <Tooltip label="Close">
            <PillButton $color="pink" onClick={onClose}>Close</PillButton>
          </Tooltip>
        </P.Actions>
      </M.DetailHead>
      {parts.map(([device, c]) => (
        <Fragment key={device || "one"}>
          {device && <S.CardTitle>{device}</S.CardTitle>}
          {c.checks ? (
            <M.Checks>
              <M.Check $s={c.checks.parts.s}>
                <b>1 · {CHECK_NAME.parts}</b><em>{c.checks.parts.s === "none" ? "not checked" : c.checks.parts.s === "look" ? "changed" : c.checks.parts.s}</em>
                <p>{c.checks.parts.why ?? (c.checks.parts.against ? `Held to ${c.checks.parts.against}` : "Held to its own approved list")}{c.checks.parts.of ? ` · ${c.checks.parts.of} parts` : ""}</p>
                {!!c.checks.parts.missing?.length && <ul>{c.checks.parts.missing.map((m, i) => <li key={i}>{m.kind}: “{m.text}” is missing</li>)}</ul>}
              </M.Check>
              <M.Check $s={c.checks.fits.s}>
                <b>2 · {CHECK_NAME.fits}</b><em>{c.checks.fits.s === "none" ? "not checked" : c.checks.fits.s}</em>
                <p>{c.checks.fits.why ?? (c.checks.fits.s === "pass" ? "Nothing cut off, off the edge or covered." : `${c.checks.fits.n} fault${c.checks.fits.n === 1 ? "" : "s"}`)}</p>
                {!!c.checks.fits.findings?.length && <ul>{c.checks.fits.findings.map((f, i) => <li key={i}>“{f.text}” {f.what ?? f.kind}{f.by ? ` by “${f.by}”` : ""}</li>)}</ul>}
              </M.Check>
              <M.Check $s={c.checks.looks.s}>
                <b>3 · {CHECK_NAME.looks}</b><em>{c.checks.looks.s === "none" ? "not checked" : c.checks.looks.s}</em>
                <p>{c.checks.looks.why ?? (c.checks.looks.accepted ? `Accepted by itself: parts and fits pass${c.checks.looks.was != null ? ` (was ${c.checks.looks.was}% of the picture before)` : ""}.` : `${c.checks.looks.pct}% match with the approved picture (bar ${looks}%)${c.checks.looks.worst ? ` · worst band ${c.checks.looks.worst}` : ""}`)}</p>
                {c.approved && <p>Approved {fmtAt(c.approved.at)} · {c.approved.by === "auto" ? "by itself" : `by ${c.approved.by}`}{c.waived ? ` · ${c.waived} accepted fault${c.waived === 1 ? "" : "s"}` : ""}</p>}
              </M.Check>
              <M.Check $s={c.checks.fresh.s}>
                <b>4 · {CHECK_NAME.fresh}</b><em>{c.checks.fresh.s === "none" ? "not checked" : c.checks.fresh.s}</em>
                <p>{c.checks.fresh.why ?? `Shot ${fmtAt(c.at)}${c.checks.fresh.commit ? ` from ${c.checks.fresh.commit}` : ""}.`}</p>
              </M.Check>
              {c.checks.same && (
                <M.Check $s={c.checks.same.s}>
                  <b>5 · Looks the same</b><em>{c.checks.same.s === "none" ? "not checked" : c.checks.same.s}</em>
                  <p>{c.checks.same.why ?? `${c.checks.same.pct}% the same as ${c.checks.same.against} (drawn once; bar ${sameBar}%)`}</p>
                </M.Check>
              )}
            </M.Checks>
          ) : (
            <S.Faint>{c.note ?? "No shot from this device's rig yet."}{col.rig !== "parity" ? ` Its rig belongs to the ${col.rig} lane.` : ""}</S.Faint>
          )}
          {c.shot && (
            <M.Shots>
              <M.Shot>
                <figcaption>Latest shot · {fmtAt(c.at)}</figcaption>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={`${row.label} on ${col.label} ${col.sub}`} src={`/api/parity/shot?col=${col.id}&row=${encodeURIComponent(row.id + (device ? `@${device}` : ""))}&which=shot&t=${encodeURIComponent(c.at ?? stamp)}`} />
              </M.Shot>
              {c.approved && (
                <M.Shot>
                  <figcaption>Approved picture · {fmtAt(c.approved.at)}</figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={`Approved ${row.label} on ${col.label} ${col.sub}`} src={`/api/parity/shot?col=${col.id}&row=${encodeURIComponent(row.id + (device ? `@${device}` : ""))}&which=approved&t=${encodeURIComponent(c.approved.at)}`} />
                </M.Shot>
              )}
            </M.Shots>
          )}
        </Fragment>
      ))}
    </M.Detail>
  );
}
