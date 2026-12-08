"use client";
// PM2 panel — every pm2 process stacked, opened from the PM2 APPS light (Gio 2026-12-05: "on click
// of that tile, it should open up and reveal the cockpit results for all the processes stacked").
// Red first, then jobs running now, then the fine ones. The verdict per row comes from the server
// (src/lib/cockpit/pm2-health.ts), so the light and the rows can never disagree.
import { colors } from "@/app/theme";
import { byHealth, humanCron, type Pm2Health } from "@/lib/cockpit/pm2-health";
import type { Pm2App } from "@/lib/cockpit/live";
import { Wrap, Summary, Count, List, Row, Top, Dot, Name, Kind, Verdict, Facts, ErrLine, ErrAge, Faint } from "./Pm2Panel.styles";

const ago = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
};
const mem = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`);
const short = (n: string) => n.replace(/\.tinyglobalvillage\.com$/, "");

function when(a: Pm2App, now: number): string {
  if (a.kind === "app") return a.uptimeMs != null ? `up ${ago(a.uptimeMs)}` : a.status;
  if (a.health === "running") return a.startedAt ? `running for ${ago(now - a.startedAt)}` : "running";
  const last = a.startedAt ? `last run ${ago(now - a.startedAt)} ago` : "not run yet";
  return a.exitCode !== null ? `${last} · exit ${a.exitCode}` : last;
}

export default function Pm2Panel({ apps, now }: { apps: Pm2App[] | null; now: number }) {
  if (!apps) return <Faint>Reading pm2…</Faint>;
  if (!apps.length) return <Faint>pm2 not visible from this process.</Faint>;
  const rows = [...apps].sort(byHealth);
  const n = (h: Pm2Health[]) => rows.filter((a) => h.includes(a.health)).length;
  return (
    <Wrap>
      <Summary>
        <Count $c={colors.red}>{n(["failed"])} failed</Count>
        <Count $c={colors.gold}>{n(["running"])} running</Count>
        <Count $c={colors.green}>{n(["ok", "idle"])} fine</Count>
        <Faint>{rows.filter((a) => a.kind === "app").length} apps · {rows.filter((a) => a.kind === "scheduled").length} scheduled jobs</Faint>
      </Summary>
      <List>
        {rows.map((a) => (
          <Row key={a.name} $h={a.health}>
            <Top>
              <Dot $h={a.health} aria-hidden />
              <Name>{short(a.name)}</Name>
              <Kind>{a.kind === "scheduled" ? "scheduled" : "app"}</Kind>
              <Verdict $h={a.health}>{a.reason}</Verdict>
            </Top>
            <Facts>
              <span>{when(a, now)}</span>
              {a.schedule && <span>{humanCron(a.schedule)}</span>}
              <span>↻ {a.restarts}{a.unstable ? ` (${a.unstable} unstable)` : ""}</span>
              <span>{a.cpu.toFixed(0)}% CPU</span>
              <span>{mem(a.memMb)}</span>
            </Facts>
            {a.lastError && (
              <ErrLine $hot={a.health === "failed"}>
                <ErrAge>err {ago(now - a.lastError.at)} ago</ErrAge>
                <code>{a.lastError.line}</code>
              </ErrLine>
            )}
          </Row>
        ))}
      </List>
    </Wrap>
  );
}
