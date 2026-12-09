"use client";

// Fail2banGlobalView — RCS-wide jail snapshot, embedded inside every
// HardeningControlModal. Each hardening modal can pass `highlightJail`
// to visually elevate its own jail (e.g. telephony highlights
// "freeswitch-toll-fraud", a future postgres modal would highlight
// "postgresql"). The full jail list always renders so operators see
// whole-box posture.

import { useCallback, useEffect, useState } from "react";
import { askConfirm } from "../../dialogService";
import { Wrap, JailCard, JailName, JailMeta, BannedList, BannedChip, Unban, AllowChip, RowLabel, Note, AllowBtn, ManualBan, Input, Btn, Empty, ErrorText } from "./Fail2banGlobalView.styles";

type JailSummary = {
  name: string;
  filter: string | null;
  fileList: string[];
  currentlyFailed: number;
  totalFailed: number;
  currentlyBanned: number;
  totalBanned: number;
  bannedIps: string[];
  ignoreIps: string[];
};

export type Fail2banGlobalViewProps = {
  highlightJail?: string;
};

export default function Fail2banGlobalView({ highlightJail }: Fail2banGlobalViewProps) {
  const [jails, setJails] = useState<JailSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [manualIp, setManualIp] = useState<Record<string, string>>({});
  const [manualCidr, setManualCidr] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/system/fail2ban", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`); setJails([]);
        return;
      }
      const data = await res.json();
      setJails(data.jails);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const act = useCallback(async (jail: string, ip: string, action: "ban" | "unban") => {
    if (!ip) return;
    if (action === "ban" && !(await askConfirm({ title: "Permaban IP?", message: `Permaban ${ip} in jail ${jail}?`, confirmLabel: "Permaban" }))) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/system/fail2ban/ban", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jail, ip, action }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`);
        return;
      }
      await refresh();
      setManualIp(prev => ({ ...prev, [jail]: "" }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  const allow = useCallback(async (jail: string, cidr: string, action: "add" | "remove") => {
    if (!cidr) return;
    if (
      action === "remove" &&
      !(await askConfirm({
        title: "Drop from allowlist?",
        message: `${cidr} would become bannable again in jail ${jail}. On a permaban jail that has no expiry.`,
        confirmLabel: "Drop",
      }))
    ) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/system/fail2ban/allowlist", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jail, cidr, action }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`);
        return;
      }
      await refresh();
      setManualCidr(prev => ({ ...prev, [jail]: "" }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return (
    <Wrap>
      {error && <ErrorText>fail2ban: {error}</ErrorText>}
      {jails === null && <Empty>Loading jails…</Empty>}
      {jails && jails.length === 0 && <Empty>No fail2ban jails configured.</Empty>}
      {jails?.map(j => {
        const highlight = j.name === highlightJail;
        return (
          <JailCard key={j.name} $highlight={highlight}>
            <JailName $highlight={highlight}>
              {j.name}
              {highlight && <span style={{ fontSize: "0.6rem", opacity: 0.7 }}>(this hardening)</span>}
            </JailName>
            <JailMeta>
              filter: {j.filter ?? "?"} · banned now: {j.currentlyBanned} · banned ever: {j.totalBanned} · failed now: {j.currentlyFailed}
            </JailMeta>
            {j.bannedIps.length > 0 && (
              <BannedList>
                {j.bannedIps.map(ip => (
                  <BannedChip key={ip}>
                    {ip}
                    <Unban
                      type="button"
                      title={`Unban ${ip}`}
                      onClick={() => act(j.name, ip, "unban")}
                      disabled={busy}
                    >×</Unban>
                  </BannedChip>
                ))}
              </BannedList>
            )}
            <RowLabel>Never ban ({j.ignoreIps.length})</RowLabel>
            {j.ignoreIps.length > 0 ? (
              <BannedList>
                {j.ignoreIps.map(cidr => (
                  <AllowChip key={cidr}>
                    {cidr}
                    <Unban
                      type="button"
                      title={`Drop ${cidr} from the allowlist`}
                      onClick={() => allow(j.name, cidr, "remove")}
                      disabled={busy}
                    >×</Unban>
                  </AllowChip>
                ))}
              </BannedList>
            ) : (
              <Empty>Nothing is exempt — every source can be banned.</Empty>
            )}
            <ManualBan>
              <Input
                placeholder="Never ban: address or CIDR"
                value={manualCidr[j.name] ?? ""}
                onChange={e => setManualCidr(prev => ({ ...prev, [j.name]: e.target.value }))}
                disabled={busy}
              />
              <AllowBtn
                type="button"
                disabled={busy || !(manualCidr[j.name] ?? "").trim()}
                onClick={() => allow(j.name, (manualCidr[j.name] ?? "").trim(), "add")}
              >Allow</AllowBtn>
            </ManualBan>
            <Note>
              Allowlist edits here last until fail2ban restarts. The durable list is
              the jail&apos;s <code>ignoreip</code> line in /etc/fail2ban/jail.d/.
            </Note>
            <ManualBan>
              <Input
                placeholder="Manual ban: IPv4/IPv6 address"
                value={manualIp[j.name] ?? ""}
                onChange={e => setManualIp(prev => ({ ...prev, [j.name]: e.target.value }))}
                disabled={busy}
              />
              <Btn
                type="button"
                disabled={busy || !(manualIp[j.name] ?? "").trim()}
                onClick={() => act(j.name, (manualIp[j.name] ?? "").trim(), "ban")}
              >Ban</Btn>
            </ManualBan>
          </JailCard>
        );
      })}
    </Wrap>
  );
}
