"use client";
// PM2 panel — every pm2 process stacked, opened from the PM2 APPS light (Gio 2026-12-05: "on click
// of that tile, it should open up and reveal the cockpit results for all the processes stacked").
// Red first, then jobs running now, then the fine ones. The verdict per row comes from the server
// (src/lib/cockpit/pm2-health.ts), so the light and the rows can never disagree.
import styled, { keyframes } from "styled-components";
import { colors, rgb } from "@/app/theme";
import { byHealth, humanCron, type Pm2Health } from "@/lib/cockpit/pm2-health";
import type { Pm2App } from "@/lib/cockpit/live";

const DOT: Record<Pm2Health, string> = { failed: colors.red, running: colors.gold, ok: colors.green, idle: colors.green };
const DOT_RGB: Record<Pm2Health, string> = { failed: rgb.red, running: rgb.gold, ok: rgb.green, idle: rgb.green };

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

const pulse = keyframes`50% { opacity: 0.35; }`;
const Wrap = styled.div`display: flex; flex-direction: column; gap: 0.6rem; max-width: 64rem; margin: 0 auto;`;
const Summary = styled.div`display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem 1rem;`;
const Count = styled.span<{ $c: string }>`font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: ${(p) => p.$c};`;
const List = styled.div`display: flex; flex-direction: column; gap: 0.4rem;`;
const Row = styled.section<{ $h: Pm2Health }>`
  display: flex; flex-direction: column; gap: 0.25rem; min-width: 0;
  padding: 0.55rem 0.75rem; border-radius: 0.6rem;
  border: 1px solid rgba(${(p) => DOT_RGB[p.$h]}, ${(p) => (p.$h === "failed" || p.$h === "running" ? 0.55 : 0.18)});
  background: rgba(${(p) => DOT_RGB[p.$h]}, ${(p) => (p.$h === "failed" ? 0.08 : p.$h === "running" ? 0.06 : 0.02)});
`;
const Top = styled.div`display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; min-width: 0;`;
const Dot = styled.span<{ $h: Pm2Health }>`
  width: 0.6rem; height: 0.6rem; border-radius: 50%; flex: none;
  background: ${(p) => DOT[p.$h]}; box-shadow: 0 0 8px rgba(${(p) => DOT_RGB[p.$h]}, 0.6);
  animation: ${(p) => (p.$h === "running" || p.$h === "failed" ? pulse : "none")} 1.2s step-end infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
const Name = styled.span`font-size: 0.85rem; font-weight: 700; color: var(--t-text); overflow-wrap: anywhere;`;
const Kind = styled.span`
  font-size: 0.58rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  padding: 0.05rem 0.4rem; border-radius: 999px; color: var(--t-textMuted); border: 1px solid var(--t-border);
`;
const Verdict = styled.span<{ $h: Pm2Health }>`margin-left: auto; font-size: 0.7rem; font-weight: 700; color: ${(p) => (p.$h === "failed" ? colors.red : p.$h === "running" ? colors.gold : "var(--t-textFaint)")};`;
const Facts = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.15rem 0.9rem; padding-left: 1.1rem;
  font-size: 0.7rem; color: var(--t-textMuted); font-variant-numeric: tabular-nums;
`;
const ErrLine = styled.div<{ $hot: boolean }>`
  display: flex; gap: 0.5rem; align-items: baseline; padding-left: 1.1rem; min-width: 0;
  font-size: 0.66rem; color: ${(p) => (p.$hot ? colors.red : "var(--t-textFaint)")};
  code { font-family: var(--font-mono, ui-monospace, monospace); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
`;
const ErrAge = styled.span`flex: none; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.56rem;`;
const Faint = styled.span`font-size: 0.72rem; color: var(--t-textFaint);`;
