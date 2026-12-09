"use client";

// TsserverControlModal — System Hardening surface for the VS Code TypeScript server's
// memory cap. An uncapped tsserver grows past 2–3 GB on this monorepo and starves
// production `next build`s (7.8 GB box) — this tile makes the cap visible + tunable and
// lets the operator restart oversized tsservers on demand. Reads/writes /api/hardening/tsserver.

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import ConfirmModal from "../../frontdesk/ConfirmModal";
import { Body, Rowline, Pill, Muted, Msg, CapInput, SaveBtn, AuditWrap, AuditTitle, AuditRowEl, AEvent, AText, ATime } from "./TsserverControlModal.styles";

type Proc = { pid: number; rssMb: number; kind: "semantic" | "partial" };
type AuditRow = { ts?: string; event?: string; from?: number | null; to?: number; killed?: number; by?: string };
type Status = {
  capMb: number | null;
  defaultCapMb: number;
  settingsPath: string;
  processes: Proc[];
  totalRssMb: number;
  audit: AuditRow[];
};

export default function TsserverControlModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [s, setS] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [capInput, setCapInput] = useState("");
  const [msg, setMsg] = useState("");
  const [askRestart, setAskRestart] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/hardening/tsserver");
      const d = await r.json();
      if (d?.ok) {
        setS(d);
        setCapInput(String(d.capMb ?? d.defaultCapMb));
      }
    } catch { /* offline */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const post = async (body: Record<string, unknown>, okMsg: (d: Record<string, number>) => string) => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/hardening/tsserver", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (r.ok && d?.ok) { setMsg(okMsg(d)); await load(); }
      else setMsg(d?.error ?? "Request failed");
    } finally { setBusy(false); }
  };

  const saveCap = () => {
    const capMb = parseInt(capInput, 10);
    if (!Number.isFinite(capMb)) { setMsg("Enter a number of MB"); return; }
    post({ capMb }, (d) => `Cap saved: ${d.capMb} MB — applies when a TS server next (re)starts.`);
  };

  const effectiveCap = s?.capMb ?? s?.defaultCapMb ?? 3072;
  const oversized = (s?.processes ?? []).filter((p) => p.rssMb > effectiveCap);
  const fmt = (t?: string) => (t ? new Date(t).toLocaleString() : "—");

  const sections: HCMSection[] = [
    {
      id: "cap",
      title: "Memory cap",
      qmbm: "The maximum heap VS Code grants its TypeScript language server (typescript.tsserver.maxTsServerMemory, written to the remote Machine settings). It applies when a TS server starts — use the restart action below to enforce it immediately. Lower = more RAM headroom for builds; higher = snappier IntelliSense on this monorepo.",
      body: (
        <Body>
          <Rowline>
            <Pill $on={s?.capMb != null}>{s?.capMb != null ? `CAPPED — ${s.capMb} MB` : `UNCAPPED — VS Code default ${s?.defaultCapMb ?? 3072} MB`}</Pill>
          </Rowline>
          <Rowline>
            <CapInput
              type="number"
              min={512}
              max={12288}
              step={256}
              value={capInput}
              onChange={(e) => setCapInput(e.target.value)}
              disabled={busy}
            />
            <Muted>MB</Muted>
            <SaveBtn type="button" disabled={busy} onClick={saveCap}>Save cap</SaveBtn>
          </Rowline>
          <Muted>Written to {s?.settingsPath ?? "…"}. 2048 MB is the build-safe setting on this box; 3072 is VS Code&apos;s default.</Muted>
        </Body>
      ),
    },
    {
      id: "live",
      title: "Live TS servers",
      qmbm: "The tsserver processes currently running for connected VS Code windows (semantic = the big one; partial = the lightweight syntax server). Restarting is safe: VS Code respawns them automatically under the current cap — you lose IntelliSense for a few seconds, nothing else.",
      body: (
        <Body>
          <Rowline>
            {(s?.processes ?? []).length === 0 && <Muted>No tsserver running (no VS Code window connected).</Muted>}
            {s?.processes?.map((p) => (
              <Pill key={p.pid} $on={p.rssMb <= effectiveCap}>
                pid {p.pid} · {p.kind} · {p.rssMb} MB
              </Pill>
            ))}
          </Rowline>
          {s && <Muted>Total: {s.totalRssMb} MB{oversized.length ? ` — ${oversized.length} over the ${effectiveCap} MB cap` : ""}</Muted>}
          <Rowline>
            <SaveBtn type="button" disabled={busy || (s?.processes ?? []).length === 0} onClick={() => setAskRestart(true)}>
              Restart TS servers now
            </SaveBtn>
            <SaveBtn type="button" disabled={busy} onClick={load}>Refresh</SaveBtn>
          </Rowline>
          {msg && <Msg onClick={() => setMsg("")}>{msg}</Msg>}
        </Body>
      ),
    },
  ];

  const auditLogView = (
    <AuditWrap>
      <AuditTitle>Activity</AuditTitle>
      {(!s || s.audit.length === 0) && <Muted>No events yet.</Muted>}
      {s?.audit?.map((a, i) => (
        <AuditRowEl key={i}>
          <AEvent $kind={a.event}>{a.event ?? "event"}</AEvent>
          <AText>
            {a.event === "cap_change" ? `${a.from ?? "default"} → ${a.to} MB` : ""}
            {a.event === "restart" ? `killed ${a.killed} process(es)` : ""}
            {a.by ? ` · by ${a.by}` : ""}
          </AText>
          <ATime>{fmt(a.ts)}</ATime>
        </AuditRowEl>
      ))}
    </AuditWrap>
  );

  return (
    <>
      <HardeningControlModal
        title="TS Server Memory"
        subtitle="cap + live footprint of VS Code's TypeScript server — protect build RAM"
        sections={sections}
        auditLogView={auditLogView}
        onClose={onClose}
      />
      <ConfirmModal
        open={askRestart}
        title="Restart TS servers?"
        message={`Kill ${s?.processes.length ?? 0} tsserver process(es) so VS Code respawns them under the ${effectiveCap} MB cap?`}
        detail="Safe: VS Code restarts them automatically. IntelliSense pauses for a few seconds in open editors; no files or builds are affected."
        confirmLabel="Restart"
        intent="primary"
        onConfirm={async () => {
          setAskRestart(false);
          await post({ restart: true }, (d) => `Restarted — ${d.killed} process(es) killed; VS Code respawns them capped.`);
        }}
        onCancel={() => setAskRestart(false)}
      />
    </>
  );
}
