"use client";

// UfwGlobalView — RCS-wide UFW rule list, embedded inside every
// HardeningControlModal. Operators see the FULL rule set so they
// can spot misconfigurations elsewhere (an unexpectedly-open port,
// a forgotten allow-rule) while looking at any hardening surface.
//
// Each modal can pass `highlightFn` to visually elevate the rules it
// owns (telephony highlights anything matching 5060/5080 or Telnyx
// SBC ranges; future modals do similar for their ports).

import { useCallback, useEffect, useState } from "react";
import { askConfirm } from "../../dialogService";
import { Wrap, Header, Pill, Table, Th, Cell, DelBtn, Empty, ErrorText } from "./UfwGlobalView.styles";

type UfwRule = {
  index: number;
  to: string;
  action: string;
  direction: string;
  from: string;
  comment: string | null;
};

type UfwSnapshot = {
  active: boolean;
  defaultIncoming: string;
  defaultOutgoing: string;
  defaultRouted: string;
  rules: UfwRule[];
};

export type UfwGlobalViewProps = {
  /** Returns true when the rule belongs to the calling hardening surface — visually elevated. */
  highlightFn?: (rule: UfwRule) => boolean;
};

export default function UfwGlobalView({ highlightFn }: UfwGlobalViewProps) {
  const [snap, setSnap] = useState<UfwSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/system/ufw", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`); setSnap(null);
        return;
      }
      const data = (await res.json()) as UfwSnapshot;
      setSnap(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const deleteRule = useCallback(async (index: number) => {
    if (!(await askConfirm({
      title: "Delete UFW rule?",
      message: `Delete UFW rule [${index}]? This is irreversible — confirm only if you understand the rule.`,
      confirmLabel: "Delete",
    }))) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/system/ufw", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "delete", index }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`);
        return;
      }
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return (
    <Wrap>
      {error && <ErrorText>ufw: {error}</ErrorText>}
      {snap === null && <Empty>Loading firewall rules…</Empty>}
      {snap && (
        <>
          <Header>
            <Pill $tone={snap.active ? "ok" : "warn"}>
              UFW {snap.active ? "active" : "INACTIVE"}
            </Pill>
            <span>defaults: in {snap.defaultIncoming} · out {snap.defaultOutgoing} · routed {snap.defaultRouted}</span>
          </Header>
          <Table>
            <Th>#</Th>
            <Th>To</Th>
            <Th>Action</Th>
            <Th>From</Th>
            <Th>Comment</Th>
            <Th></Th>
            {snap.rules.map(r => {
              const highlight = highlightFn ? highlightFn(r) : false;
              const tone: "allow" | "deny" | undefined =
                r.action === "ALLOW" ? "allow" :
                r.action === "DENY" || r.action === "REJECT" ? "deny" :
                undefined;
              return (
                <div key={r.index} style={{ display: "contents" }}>
                  <Cell $highlight={highlight}>{r.index}</Cell>
                  <Cell $highlight={highlight}>{r.to}</Cell>
                  <Cell $highlight={highlight} $tone={tone}>
                    {r.action} {r.direction}
                  </Cell>
                  <Cell $highlight={highlight}>{r.from}</Cell>
                  <Cell $highlight={highlight}>{r.comment ?? ""}</Cell>
                  <Cell $highlight={highlight}>
                    <DelBtn
                      type="button"
                      title={`Delete rule ${r.index}`}
                      disabled={busy}
                      onClick={() => deleteRule(r.index)}
                    >×</DelBtn>
                  </Cell>
                </div>
              );
            })}
          </Table>
        </>
      )}
    </Wrap>
  );
}
