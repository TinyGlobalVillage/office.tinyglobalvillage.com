"use client";

// MoneyStoresModal — the operator console for a villager site's per-site "Money & Stores" config
// (Villagers → Money & Stores tile). Money & Stores moved OFF the villager dashboard to TGV Office
// (2026-07-07): an operator picks a site, then sets its two independent owner-config axes —
//   • WALLET  — pooled (one wallet shared across the owner's sites, the default) vs a separate pool.
//   • STRIPE  — the site's own managed account vs sharing another of the owner's sites' Stripe account.
//
// Office holds no money state: every read/write proxies to tgv.com's /api/platform/site-money via the
// internal-secret seam (money-proxy.ts). tgv.com resolves the site's OWNER and re-validates ownership.
// Operator-only (requireAdmin on the route; the whole Villagers surface is admin-gated).

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import AuditLogTimeline from "../hardening/_shared/AuditLogTimeline";
import { Sub, Stack, Label, SearchInput, Results, ResultRow, Card, Head, Mono, Axis, AxisTitle, AxisHint, Options, OptBtn, Note, Dim, ErrText, OkText } from "./MoneyStoresModal.styles";

type Tenant = {
  id: string;
  client_name: string;
  domain: string;
  env: string;
  connected_account_id: number | null;
};
type MoneyConfig = { walletGroupId: string | null; stripeAccountRef: string | null };
type ShareSite = { siteId: string; name: string; connectedAccountId: string };
type Msg = { kind: "ok" | "err"; text: string } | null;

export default function MoneyStoresModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [query, setQuery] = useState("");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [searching, setSearching] = useState(false);
  const [tenant, setTenant] = useState<Tenant | null>(null);

  const [config, setConfig] = useState<MoneyConfig | null>(null);
  const [shareSites, setShareSites] = useState<ShareSite[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  // Debounced tenant/site search (mirrors ManagedOnboardingModal).
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setTenants([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/admin/villagers/tenants?q=${encodeURIComponent(q)}`, { cache: "no-store", signal: ctrl.signal });
        const d = await res.json().catch(() => ({}));
        if (res.ok) setTenants(Array.isArray(d.tenants) ? d.tenants : []);
      } catch {
        /* aborted */
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const loadConfig = useCallback(async (siteId: string) => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/villagers/site-money?siteId=${encodeURIComponent(siteId)}`, { cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setConfig(d.config as MoneyConfig);
        setShareSites(Array.isArray(d.shareSites) ? d.shareSites : []);
      } else {
        setConfig(null);
        setMsg({ kind: "err", text: d?.error ? `Load: ${d.error}` : `Load failed (HTTP ${res.status}).` });
      }
    } catch {
      setMsg({ kind: "err", text: "Couldn't reach the server." });
    } finally {
      setLoading(false);
    }
  }, []);

  const selectTenant = (t: Tenant) => {
    setTenant(t);
    setTenants([]);
    setQuery("");
    setConfig(null);
    setShareSites([]);
    void loadConfig(t.id);
  };

  const save = useCallback(
    async (patch: Record<string, unknown>, okText: string) => {
      if (!tenant) return;
      setBusy(true);
      setMsg(null);
      try {
        const res = await fetch("/api/admin/villagers/site-money", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ siteId: tenant.id, ...patch }),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.ok) {
          setMsg({ kind: "err", text: d?.error ? `Save: ${d.error}` : `Save failed (HTTP ${res.status}).` });
          return;
        }
        setConfig(d.config as MoneyConfig);
        setMsg({ kind: "ok", text: okText });
      } catch {
        setMsg({ kind: "err", text: "Save failed — couldn't reach the server." });
      } finally {
        setBusy(false);
      }
    },
    [tenant],
  );

  const pooled = config ? config.walletGroupId === null : true;
  const ownAccount = config ? config.stripeAccountRef === null : true;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="green" $maxWidth="44rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>Money &amp; Stores</ModalTitle>
              <Sub>Per-site wallet &amp; Stripe config — pick a villager site, then set its two axes.</Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            {/* Site search */}
            <div>
              <Label>Find a villager site</Label>
              <SearchInput
                placeholder="Search by client name or domain…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {searching && <Dim>Searching…</Dim>}
              {tenants.length > 0 && (
                <Results>
                  {tenants.map((t) => (
                    <ResultRow key={t.id} type="button" onClick={() => selectTenant(t)}>
                      <strong>{t.client_name}</strong>
                      <Dim>
                        {t.domain} · {t.env}
                        {t.connected_account_id ? " · linked" : ""}
                      </Dim>
                    </ResultRow>
                  ))}
                </Results>
              )}
            </div>

            {tenant && (
              <Card>
                <Head>
                  <div>
                    <strong>{tenant.client_name}</strong> <Dim>{tenant.domain}</Dim>
                  </div>
                  <Mono>{tenant.id.slice(0, 8)}</Mono>
                </Head>

                {loading ? (
                  <Dim>Loading config…</Dim>
                ) : config ? (
                  <>
                    {/* WALLET axis */}
                    <Axis>
                      <AxisTitle>Wallet</AxisTitle>
                      <AxisHint>
                        Pooled shares one wallet across all of this owner&apos;s sites (default). Separate keeps this
                        site&apos;s takings in their own pool.
                      </AxisHint>
                      <Options>
                        <OptBtn type="button" $on={pooled} disabled={busy} onClick={() => save({ axis: "wallet", pooled: true }, "Wallet set to pooled.")}>
                          Pooled (shared)
                        </OptBtn>
                        <OptBtn type="button" $on={!pooled} disabled={busy} onClick={() => save({ axis: "wallet", pooled: false }, "Wallet set to a separate pool.")}>
                          Separate wallet
                        </OptBtn>
                      </Options>
                    </Axis>

                    {/* STRIPE axis */}
                    <Axis>
                      <AxisTitle>Stripe account</AxisTitle>
                      <AxisHint>
                        Use this site&apos;s own managed account, or share another of the owner&apos;s sites&apos; Stripe
                        account (charges settle into that account).
                      </AxisHint>
                      <Options>
                        <OptBtn type="button" $on={ownAccount} disabled={busy} onClick={() => save({ axis: "stripe", shareFromMemberId: null }, "Using this site's own managed account.")}>
                          Own account
                        </OptBtn>
                        {shareSites.map((s) => (
                          <OptBtn
                            key={s.siteId}
                            type="button"
                            $on={false}
                            disabled={busy}
                            onClick={() => save({ axis: "stripe", shareFromMemberId: s.siteId }, `Sharing ${s.name}'s Stripe account.`)}
                          >
                            Share: {s.name}
                          </OptBtn>
                        ))}
                      </Options>
                      {!ownAccount && <Mono>current: {config.stripeAccountRef}</Mono>}
                      {ownAccount && shareSites.length === 0 && (
                        <Dim>No other owned sites with a managed account to share from.</Dim>
                      )}
                    </Axis>
                  </>
                ) : (
                  <Dim>No config available for this site.</Dim>
                )}

                {/* Recent changes (operator audit trail) — always available once a site is picked, */}
                {/* independent of whether the live wallet/Stripe config happened to load. */}
                <Axis>
                  <AxisTitle>Recent changes</AxisTitle>
                  <AuditLogTimeline
                    endpoint={`/api/admin/villagers/site-money/audit-feed?siteId=${encodeURIComponent(tenant.id)}`}
                  />
                </Axis>

                {msg && (msg.kind === "ok" ? <OkText>{msg.text}</OkText> : <ErrText>{msg.text}</ErrText>)}
              </Card>
            )}

            <Note>
              Money &amp; Stores lives on TGV Office now (not the villager dashboard). tgv.com is the authority:
              it resolves the site&apos;s owner and re-validates ownership before any wallet/Stripe change. Pooling
              never crosses owners.
            </Note>
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
