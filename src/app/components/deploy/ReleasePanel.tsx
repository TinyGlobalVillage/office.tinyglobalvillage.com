"use client";

// ReleasePanel — one tile per release target on the Deploy page (deploy-watcher,
// 2026-10-28). The Mac's watcher stages a build whenever main moves; this panel
// shows main / staged / live / previous for each target and owns the two
// buttons that change production: Deploy (promote the staged build) and
// Rollback (swap back to .next.prev). Both run rcs-promote.sh on RCS.

import { useCallback, useEffect, useState } from "react";
import { colors, rgb } from "../../theme";
import Tooltip from "../ui/Tooltip";
import ConfirmModal from "../frontdesk/ConfirmModal";
import { Wrap, Head, Title, WatchPill, Grid, Tile, TopRow, Name, State, Phase, Rows, Row, K, Sha, Age, Muted, ErrText, Migs, MigHead, Mig, MigName, MigBadge, MigStmts, Req, ReqText, Actions, Btn, GearBtn } from "./ReleasePanel.styles";

type Stamp = { mono: string | null; client: string | null; upstream: string | null; at: string | null; host: string | null };
type Release = {
  client: string;
  follows: string | null;
  state: string | null;
  phase: string | null;
  updatedAt: string | null;
  main: { mono: string; client: string; at: string } | null;
  live: Stamp | null;
  staged: Stamp | null;
  prev: Stamp | null;
  smoke: { ok: boolean; code: string; secs: number; at: string; url: string } | null;
  lastRollback: { at: string; by: string; from: Stamp | null; to: Stamp | null } | null;
  lastError: string | null;
  promoteBy: string | null;
  pendingMigrations: PendingMigration[];
  migrations: { at: string; by: string; result: { applied?: number; failed?: { file: string; db: string } }; log: string } | null;
  liveTag: string | null;
  request: {
    status: string; by: string[]; at: string; expiresAt: string; wantMono: string | null;
    claimedBy?: string | null; finishedAt?: string | null; finishedBy?: string | null; note?: string | null;
  } | null;
};
type PendingMigration = { file: string; sha256: string; destructive: boolean; approved: boolean; statements: string[]; databases: string[] };
type Watcher = { online: boolean; host: string | null; at: string | null };

const BUSY = new Set(["promoting", "building", "queued", "debouncing", "resolving"]);
const STATE_COLOR: Record<string, string> = {
  live: colors.green, staged: colors.cyan, promoting: colors.gold, building: colors.gold,
  queued: colors.gold, debouncing: colors.gold, resolving: colors.gold,
  failed: colors.red, blocked: colors.red, rolled_back: colors.orange, stale: colors.violet,
};

const short = (s?: string | null) => (s ? s.slice(0, 8) : "—");
const ago = (t?: string | null) => {
  if (!t) return "";
  const s = Math.max(0, Math.round((Date.now() - Date.parse(t)) / 1000));
  if (!Number.isFinite(s)) return "";
  return s < 90 ? `${s}s ago` : s < 5400 ? `${Math.round(s / 60)}m ago` : s < 172800 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`;
};
const until = (t?: string | null) => {
  if (!t) return "";
  const s = Math.round((Date.parse(t) - Date.now()) / 1000);
  if (!Number.isFinite(s)) return "";
  return s <= 0 ? "now" : s < 90 ? `in ${s}s` : `in ${Math.round(s / 60)}m`;
};
const label = (c: string) => c.replace(/\.tinyglobalvillage\.com$/, "").replace(/^tinyglobalvillage\.com$/, "tgv.com");
const sameBuild = (a: Stamp | null, b: Stamp | null) => !!a && !!b && a.mono === b.mono && a.client === b.client;

export default function ReleasePanel() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [watcher, setWatcher] = useState<Watcher | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [ask, setAsk] = useState<{ kind: "promote" | "rollback" | "approve" | "cancel"; r: Release } | null>(null);
  const [gear, setGear] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/deploy", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        setReleases(d.releases ?? []);
        setWatcher(d.watcher ?? null);
      }
    } catch { /* */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const anyBusy = releases.some((r) => r.state && BUSY.has(r.state));
  useEffect(() => {
    const t = setInterval(load, anyBusy ? 3000 : 20000);
    return () => clearInterval(t);
  }, [anyBusy, load]);

  const post = async (client: string, body: Record<string, unknown>) => {
    setErr((e) => ({ ...e, [client]: "" }));
    try {
      const r = await fetch("/api/deploy", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client, ...body }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setErr((e) => ({ ...e, [client]: d?.error ?? `HTTP ${r.status}` }));
    } finally { load(); }
  };

  const confirm = async () => {
    if (!ask) return;
    const { kind, r } = ask;
    setAsk(null);
    if (kind === "promote" && r.staged?.mono) {
      await post(r.client, { action: "promote", expectMono: r.staged.mono, expectClient: r.staged.client });
    } else if (kind === "rollback") {
      await post(r.client, { action: "rollback" });
    } else if (kind === "cancel") {
      await post(r.client, { action: "cancel-request" });
    } else if (kind === "approve") {
      const files = unapproved(r).map((p) => ({ file: p.file, sha256: p.sha256 }));
      await post(r.client, { action: "approve-migrations", files });
    }
  };
  const unapproved = (r: Release) => (r.pendingMigrations ?? []).filter((p) => p.destructive && !p.approved);

  if (releases.length === 0) return null;

  return (
    <Wrap>
      <Head>
        <Title>Releases</Title>
        <WatchPill $on={!!watcher?.online}>
          {watcher?.online ? `Watcher online · ${watcher.host ?? "mac"}` : "Watcher offline"}
        </WatchPill>
        {watcher?.at && <Muted>polled {ago(watcher.at)}</Muted>}
      </Head>
      <Grid>
        {releases.map((r) => {
          const busy = !!r.state && BUSY.has(r.state);
          const stagedNew = !!r.staged && !sameBuild(r.staged, r.live);
          const color = STATE_COLOR[r.state ?? ""] ?? "#9aa0aa";
          const pending = r.pendingMigrations ?? [];
          const needsApproval = unapproved(r).length > 0;
          return (
            <Tile key={r.client} $color={color}>
              <TopRow>
                <Name>{label(r.client)}</Name>
                {r.follows && <Muted>follows {label(r.follows)}</Muted>}
                <State $color={color}>{(r.state ?? "idle").replace("_", " ")}</State>
              </TopRow>
              {r.phase && busy && <Phase>{r.phase}</Phase>}

              <Rows>
                <Row><K>main</K><Sha>{short(r.main?.mono)}{r.main?.client && r.main.client !== r.main.mono ? ` · ${short(r.main.client)}` : ""}</Sha><Age>{ago(r.main?.at)}</Age></Row>
                <Row $hl={stagedNew}><K>staged</K><Sha>{r.staged ? `${short(r.staged.mono)} · ${short(r.staged.client)}` : "—"}</Sha><Age>{stagedNew ? ago(r.staged?.at) : r.staged ? "same as live" : ""}</Age></Row>
                <Row><K>live</K><Sha>{r.live ? `${short(r.live.mono)} · ${short(r.live.client)}` : "—"}</Sha><Age>{ago(r.live?.at)}</Age></Row>
                <Row><K>previous</K><Sha>{r.prev ? `${short(r.prev.mono)} · ${short(r.prev.client)}` : "none"}</Sha><Age>{ago(r.prev?.at)}</Age></Row>
              </Rows>

              {r.smoke && (
                <Muted>
                  Smoke {r.smoke.ok ? "passed" : "FAILED"} · {r.smoke.code} in {r.smoke.secs}s · {ago(r.smoke.at)}
                </Muted>
              )}
              {r.lastRollback && (
                <Muted>Rolled back {ago(r.lastRollback.at)} by {r.lastRollback.by} to {short(r.lastRollback.to?.mono)}</Muted>
              )}
              {r.liveTag && <Muted>tagged {r.liveTag}</Muted>}
              {r.migrations?.result?.failed && (
                <ErrText>Migration failed: {r.migrations.result.failed.file} on {r.migrations.result.failed.db} · {ago(r.migrations.at)}</ErrText>
              )}
              {r.migrations && !r.migrations.result?.failed && (r.migrations.result?.applied ?? 0) > 0 && (
                <Muted>{r.migrations.result.applied} migration{r.migrations.result.applied === 1 ? "" : "s"} applied {ago(r.migrations.at)} by {r.migrations.by}</Muted>
              )}
              {pending.length > 0 && (
                <Migs $warn={needsApproval}>
                  <MigHead>
                    {needsApproval ? "Deploy waits on approval" : "This deploy migrates"}
                    <Muted> · {pending.length} file{pending.length === 1 ? "" : "s"} · {[...new Set(pending.flatMap((p) => p.databases))].join(", ")}</Muted>
                  </MigHead>
                  {pending.map((p) => (
                    <Mig key={p.file}>
                      <MigName>
                        <span>{p.file}</span>
                        {p.destructive && <MigBadge $ok={p.approved}>{p.approved ? "approved" : "destructive"}</MigBadge>}
                      </MigName>
                      {p.destructive && p.statements.length > 0 && (
                        <MigStmts>{p.statements.slice(0, 4).map((st, i) => <li key={i}>{st}</li>)}</MigStmts>
                      )}
                    </Mig>
                  ))}
                </Migs>
              )}
              {r.request && (r.request.status === "waiting" || r.request.status === "promoting") && (
                <Req>
                  <ReqText>
                    <strong>{r.request.status === "promoting" ? "Deploy request promoting" : "Deploy requested"}</strong>
                    <Muted> by {r.request.by.join(", ")} · {ago(r.request.at)} · for {short(r.request.wantMono)}</Muted>
                    {r.request.status === "waiting" && <Muted>Goes live as soon as main is staged · expires {until(r.request.expiresAt)}</Muted>}
                  </ReqText>
                  {r.request.status === "waiting" && (
                    <Tooltip label="Cancel this deploy">
                      <Btn $c={rgb.red} onClick={() => setAsk({ kind: "cancel", r })}>Cancel</Btn>
                    </Tooltip>
                  )}
                </Req>
              )}
              {r.request && !(r.request.status === "waiting" || r.request.status === "promoting") && r.request.status !== "done" && (
                <Muted>Deploy request {r.request.status} {ago(r.request.finishedAt)}{r.request.finishedBy ? ` by ${r.request.finishedBy}` : ""}{r.request.note ? ` — ${r.request.note}` : ""}</Muted>
              )}
              {(err[r.client] || (r.state === "failed" && r.lastError)) && <ErrText>{err[r.client] || r.lastError}</ErrText>}

              <Actions>
                <Tooltip label={needsApproval ? "Approve migrations first" : stagedNew ? "Promote staged build" : "Nothing new staged"}>
                  <Btn
                    $c={rgb.green}
                    disabled={busy || !stagedNew || needsApproval}
                    onClick={() => setAsk({ kind: "promote", r })}
                  >
                    Deploy
                  </Btn>
                </Tooltip>
                {needsApproval && (
                  <Tooltip label="Approve destructive SQL">
                    <Btn $c={rgb.red} disabled={busy} onClick={() => setAsk({ kind: "approve", r })}>
                      Approve
                    </Btn>
                  </Tooltip>
                )}
                <Tooltip label={r.prev ? "Swap to previous build" : "No previous build"}>
                  <Btn
                    $c={rgb.orange}
                    disabled={busy || !r.prev}
                    onClick={() => setAsk({ kind: "rollback", r })}
                  >
                    Rollback
                  </Btn>
                </Tooltip>
                <Tooltip label="More actions">
                  <GearBtn aria-label="More actions" onClick={() => setGear((g) => ({ ...g, [r.client]: !g[r.client] }))}>⚙</GearBtn>
                </Tooltip>
              </Actions>
              {gear[r.client] && (
                <Actions>
                  <Tooltip label="Full build + ship now">
                    <Btn $c={rgb.cyan} disabled={busy} onClick={() => { setGear((g) => ({ ...g, [r.client]: false })); post(r.client, { action: "build" }); }}>
                      Build now
                    </Btn>
                  </Tooltip>
                </Actions>
              )}
            </Tile>
          );
        })}
      </Grid>

      <ConfirmModal
        open={!!ask}
        title={
          ask?.kind === "cancel" ? `Cancel the deploy of ${label(ask.r.client)}?`
            : ask?.kind === "rollback" ? `Roll ${label(ask.r.client)} back?`
            : ask?.kind === "approve" ? `Approve destructive SQL on ${label(ask.r.client)}?`
            : `Deploy ${ask ? label(ask.r.client) : ""}?`
        }
        message={
          ask?.kind === "cancel"
            ? `Requested by ${ask.r.request?.by.join(", ") ?? "?"} ${ago(ask.r.request?.at)} for ${short(ask.r.request?.wantMono)}.`
            : ask?.kind === "rollback"
            ? `Roll ${label(ask.r.client)} back to ${short(ask.r.prev?.mono)} (built ${ago(ask.r.prev?.at)})?`
            : ask?.kind === "approve"
              ? unapproved(ask.r).map((p) => `${p.file} → ${p.databases.join(", ")}`).join(" · ")
              : ask ? `Promote ${short(ask.r.staged?.mono)} · ${short(ask.r.staged?.client)} (built ${ago(ask.r.staged?.at)}) to live?` : ""
        }
        detail={
          ask?.kind === "cancel"
            ? "The watcher keeps building and staging main, but nothing goes live until someone says deploy again. A session still waiting on it stops."
            : ask?.kind === "rollback"
            ? "The current build becomes the previous one, so you can roll forward again. The site restarts and is smoke-checked."
            : ask?.kind === "approve"
              ? "These statements drop or rewrite data or shape. The next Deploy runs them, in one transaction per file, before the build goes live. A rollback does not undo them. Take a backup first if you are not sure."
              : (ask?.r.pendingMigrations?.length
                ? `Pending migrations apply first (${ask.r.pendingMigrations.length} file${ask.r.pendingMigrations.length === 1 ? "" : "s"}), then the site restarts on the new build and is smoke-checked. If it does not answer, it rolls back by itself.`
                : "The site restarts on the new build and is smoke-checked. If it does not answer, it rolls back by itself.")
        }
        confirmLabel={ask?.kind === "cancel" ? "Cancel deploy" : ask?.kind === "rollback" ? "Roll back" : ask?.kind === "approve" ? "Approve" : "Deploy"}
        intent={ask?.kind === "promote" ? "primary" : "danger"}
        onConfirm={confirm}
        onCancel={() => setAsk(null)}
      />
    </Wrap>
  );
}
