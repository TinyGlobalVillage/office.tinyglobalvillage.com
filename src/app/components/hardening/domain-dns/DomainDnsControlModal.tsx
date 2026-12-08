// Domain DNS Health — Hardening Control Modal for the NS-drift watchdog (task E).
//
// Every TGV-managed domain (nameserver_mode="tgv") should have its registrar delegation
// pointed at its own Cloudflare zone. Register/transfer now wire that automatically; this
// tile is the visible, actionable surface for when reality drifts — a manual NS change at
// the registrar, a deleted zone, or a failed auto-wire. That drift is what silently lapsed
// resonantweaver.com's zone past Cloudflare's ~4-week activation window.
//
// Per Gio's decision the watchdog FLAGS ONLY; repair is this modal's explicit one-click
// "Re-wire to CF" (a live registrar + Cloudflare write), never automatic.
"use client";

import { useCallback, useEffect, useState } from "react";
import HardeningControlModal from "../HardeningControlModal";
import { Msg, Row, RowTop, Fqdn, Pill, Reason, Ns, NsLabel, NsVal, Fix, Refresh } from "./DomainDnsControlModal.styles";

type Report = {
  fqdn: string;
  domainId: string;
  drift: boolean;
  reason: "ok" | "zone_missing" | "cf_no_nameservers" | "delegation_mismatch" | "check_failed" | "not_in_account";
  cfNameservers: string[];
  registrarNameservers: string[];
};

const REASON_COPY: Record<Report["reason"], string> = {
  ok: "Delegated to its Cloudflare zone.",
  zone_missing: "No Cloudflare zone exists for this domain.",
  cf_no_nameservers: "The Cloudflare zone has no assigned nameservers yet.",
  delegation_mismatch: "The registrar's nameservers don't match the Cloudflare zone.",
  check_failed: "Couldn't read the registrar or Cloudflare to compare.",
  not_in_account: "Registered elsewhere for now — checked once it moves into our account.",
};

export default function DomainDnsControlModal({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<Report[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/hardening/domain-dns", { cache: "no-store" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setRows(Array.isArray(j.domains) ? j.domains : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to check DNS health.");
      setRows(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rewire = async (fqdn: string) => {
    setBusy(fqdn);
    setNote(null);
    try {
      const r = await fetch("/api/hardening/domain-dns", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fqdn }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
      setNote(`${fqdn} re-wired to ${(j.nameservers ?? []).join(", ") || "its Cloudflare zone"}.`);
      await load();
    } catch (e) {
      setNote(`Couldn't re-wire ${fqdn}: ${e instanceof Error ? e.message : "unknown error"}`);
    } finally {
      setBusy(null);
    }
  };

  const drifted = (rows ?? []).filter((r) => r.drift);

  return (
    <HardeningControlModal
      title="Domain DNS Health"
      subtitle="Registrar delegation vs. Cloudflare zone for every TGV-managed domain"
      qmbm="TGV registers domains at OpenSRS and serves their DNS from one Cloudflare account. A domain only actually uses its Cloudflare zone once the registrar's nameservers point at that zone. Register and transfer now do this automatically; this tile catches the cases that drift afterwards — and lets you repair one in a click."
      onClose={onClose}
      sections={[
        {
          id: "status",
          title: loading
            ? "Checking…"
            : drifted.length === 0
              ? `All good — ${rows?.length ?? 0} domain(s) correctly delegated`
              : `${drifted.length} domain(s) drifted`,
          qmbm: "Read-only comparison. Nothing is changed until you press Re-wire to CF, which is a live registrar + Cloudflare write.",
          body: (
            <>
              {error && <Msg $err>Couldn’t check: {error}</Msg>}
              {note && <Msg>{note}</Msg>}
              {!loading && rows && rows.length === 0 && (
                <Msg>No TGV-managed domains to check (domains on custom nameservers are skipped).</Msg>
              )}
              {rows?.map((d) => (
                <Row key={d.fqdn} $drift={d.drift}>
                  <RowTop>
                    <Fqdn>{d.fqdn}</Fqdn>
                    <Pill $drift={d.drift}>{d.drift ? "DRIFT" : d.reason === "not_in_account" ? "ELSEWHERE" : "OK"}</Pill>
                  </RowTop>
                  <Reason>{REASON_COPY[d.reason]}</Reason>
                  <Ns>
                    <NsLabel>Cloudflare</NsLabel>
                    <NsVal>{d.cfNameservers.join(", ") || "—"}</NsVal>
                  </Ns>
                  <Ns>
                    <NsLabel>Registrar</NsLabel>
                    <NsVal>{d.registrarNameservers.join(", ") || "—"}</NsVal>
                  </Ns>
                  {d.drift && (
                    <Fix type="button" disabled={busy === d.fqdn} onClick={() => void rewire(d.fqdn)}>
                      {busy === d.fqdn ? "Re-wiring…" : "Re-wire to CF"}
                    </Fix>
                  )}
                </Row>
              ))}
              <Refresh type="button" onClick={() => void load()} disabled={loading}>
                {loading ? "Checking…" : "Re-check now"}
              </Refresh>
            </>
          ),
        },
      ]}
    />
  );
}
