"use client";

// CommerceReadinessControlModal — the fleet store-readiness surface
// (checklist #8, the Office half of the #11 audit).
//
// Pattern: ~/.claude/CLAUDE.md §"Hardening UTILS Surfaces". One row per tenant
// site, its overall commerce badge (green/amber/red) + canTransact, expanding
// to seven per-check rows PLUS the staff-only rows a villager never sees
// (connect_webhook). Data comes from /api/admin/commerce-readiness →
// tgv.com's internal fleet read → the ONE computeStoreReadiness computer.
//
// As of 2026-09-05 this is the ONLY readiness surface. The member-facing
// StoreReadinessCard — a dashboard tile, then a Stripe / Config ADDM, then the
// first-product wizard's finale — was retired whole (Gio: "it's not relevant at
// all and should be removed from TGV HQ as well"). A red row is platform
// plumbing, and staff are the people who can act on one, so the audit lives
// here and nowhere else.
//
// Sections:
//   1. Store fleet     — every site that IS a store, worst-first
//   2. Not stores yet  — sites with no account and no products (dim, no noise)
//   3. Fleet-wide levers — the two env switches the audit reads (state + flip
//      recipe; env vars are Gio-flipped, never a live toggle here)

import { useCallback, useEffect, useState } from "react";
import { colors } from "@/app/theme";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import { TopRow, RefreshBtn, ErrText, Dim, RowWrap, RowHead, Caret, RowName, RowMeta, StatusPill, TransactTag, CheckList, CheckRow, LeverRow, Dot, CheckBody, CheckLabel, StaffTag, CheckDetail, Recipe, QuietRow } from "./CommerceReadinessControlModal.styles";

type ReadinessStatus = "blocked" | "warn" | "ok";
type ReadinessCheck = {
  key: string;
  label: string;
  status: ReadinessStatus;
  detail: string;
  fixHref?: string | null;
  audience?: "owner" | "staff";
};
type StoreReadiness = {
  siteId: string;
  siteName: string;
  env: "live" | "test";
  canTransact: boolean;
  overall: ReadinessStatus;
  checks: ReadinessCheck[];
  checkedAt: string;
};
type FleetSite = {
  siteId: string;
  clientName: string | null;
  subdomain: string | null;
  domain: string | null;
  siteEnv: string;
  deployStatus: string | null;
  hasStore: boolean;
  readiness: StoreReadiness | null;
  error?: string;
};
type Levers = {
  storefrontTxEmails: { on: boolean; recipe: string };
  connectWebhook: { configured: boolean; recipe: string };
};

const RANK: Record<ReadinessStatus, number> = { blocked: 0, warn: 1, ok: 2 };

const statusColor = (s: ReadinessStatus) =>
  s === "ok" ? colors.green : s === "warn" ? colors.gold : colors.red;
const statusLabel = (s: ReadinessStatus) =>
  s === "ok" ? "ready" : s === "warn" ? "needs attention" : "blocked";

function SiteRow({ site }: { site: FleetSite }) {
  const [open, setOpen] = useState(false);
  const r = site.readiness;
  const name = site.clientName || site.subdomain || site.siteId.slice(0, 8);
  return (
    <RowWrap>
      <RowHead type="button" onClick={() => setOpen((o) => !o)}>
        <Caret>{open ? "▾" : "▸"}</Caret>
        <RowName>
          {name}
          <RowMeta>
            {site.domain ?? "—"} · {site.siteEnv}
            {site.deployStatus && site.deployStatus !== "live" ? ` · ${site.deployStatus}` : ""}
          </RowMeta>
        </RowName>
        {r ? (
          <>
            {r.canTransact && <TransactTag>can transact</TransactTag>}
            <StatusPill $c={statusColor(r.overall)}>{statusLabel(r.overall)}</StatusPill>
          </>
        ) : (
          <StatusPill $c={colors.red}>audit failed</StatusPill>
        )}
      </RowHead>
      {open && (
        <CheckList>
          {r ? (
            r.checks.map((c) => (
              <CheckRow key={c.key}>
                <Dot $c={statusColor(c.status)} />
                <CheckBody>
                  <CheckLabel>
                    {c.label}
                    {c.audience === "staff" && <StaffTag>staff-only</StaffTag>}
                  </CheckLabel>
                  <CheckDetail>{c.detail}</CheckDetail>
                </CheckBody>
              </CheckRow>
            ))
          ) : (
            <CheckDetail>The audit itself failed for this site: {site.error ?? "unknown"}.</CheckDetail>
          )}
        </CheckList>
      )}
    </RowWrap>
  );
}

export default function CommerceReadinessControlModal({ onClose }: { onClose: () => void }) {
  const [sites, setSites] = useState<FleetSite[] | null>(null);
  const [levers, setLevers] = useState<Levers | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/admin/commerce-readiness", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setSites(Array.isArray(d.sites) ? d.sites : []);
        setLevers(d.levers ?? null);
      } else {
        setErr(d.error ?? `HTTP ${res.status}`);
      }
    } catch {
      setErr("Couldn't reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Stores worst-first (a blocked store outranks a green one for an operator's
  // attention); non-stores alphabetical in their own quiet pile.
  const stores = (sites ?? [])
    .filter((s) => s.hasStore || s.error)
    .sort((a, b) =>
      (RANK[a.readiness?.overall ?? "blocked"] - RANK[b.readiness?.overall ?? "blocked"]) ||
      (a.clientName ?? a.subdomain ?? "").localeCompare(b.clientName ?? b.subdomain ?? ""),
    );
  const notStores = (sites ?? []).filter((s) => !s.hasStore && !s.error);

  const sections: HCMSection[] = [
    {
      id: "fleet",
      title: "Store fleet",
      qmbm:
        "One row per tenant site that IS a store (a Stripe account connected, or a product " +
        "published). The badge is the worst status across every readiness check — the same " +
        "computeStoreReadiness computer the member's own dashboard card runs, so this view " +
        "can never disagree with what a tenant sees. Expand a row for the per-check detail; " +
        "rows tagged staff-only (like the Stripe Connect webhook) are platform plumbing that " +
        "never reaches a villager's checklist or their badge.\n\n" +
        "'can transact' is the hard gate: an account resolves, Stripe onboarding is finished, " +
        "and at least one product is published — everything else is a notification plane. This " +
        "surface exists because a store once took money while its owner heard nothing " +
        "(the original Guardian Stuffies gap); silent half-wiring is what it makes impossible.",
      body: (
        <div>
          <TopRow>
            <RefreshBtn type="button" onClick={() => void refresh()} disabled={loading}>
              {loading ? "Auditing…" : "↻ Re-run the audit"}
            </RefreshBtn>
            {err && <ErrText>{err}</ErrText>}
          </TopRow>
          {sites === null && !err ? (
            <Dim>Auditing the fleet…</Dim>
          ) : stores.length === 0 ? (
            <Dim>No tenant site has a store yet.</Dim>
          ) : (
            stores.map((s) => <SiteRow key={s.siteId} site={s} />)
          )}
        </div>
      ),
    },
    {
      id: "not-stores",
      title: `Not stores yet (${notStores.length})`,
      qmbm:
        "Sites with no connected payment account and no published products — tenants that " +
        "simply don't sell anything (yet). Kept out of the fleet list so a village site " +
        "without commerce doesn't read as a wall of red.",
      body:
        notStores.length === 0 ? (
          <Dim>Every site is a store.</Dim>
        ) : (
          <div>
            {notStores.map((s) => (
              <QuietRow key={s.siteId}>
                {s.clientName || s.subdomain || s.siteId.slice(0, 8)}
                <RowMeta>
                  {s.domain ?? "—"} · {s.siteEnv}
                </RowMeta>
              </QuietRow>
            ))}
          </div>
        ),
    },
    {
      id: "levers",
      title: "Fleet-wide levers",
      qmbm:
        "The two deploy-global switches the audit reads. Both are env vars on tgv.com's RCS " +
        "process — this panel shows their live state and the flip recipe, but the flip itself " +
        "is deliberate ops work (edit .env.local + pm2 restart), never a click here. While the " +
        "email master switch is OFF, every store's two email checks collapse into one amber " +
        "note fleet-wide.",
      body: levers ? (
        <div>
          <LeverRow>
            <Dot $c={levers.storefrontTxEmails.on ? colors.green : colors.gold} />
            <CheckBody>
              <CheckLabel>Storefront transactional emails (STOREFRONT_TX_EMAILS)</CheckLabel>
              <CheckDetail>
                {levers.storefrontTxEmails.on
                  ? "ON — owner + buyer emails send per-template."
                  : "OFF — paused fleet-wide; owners still see every sale in-app."}
              </CheckDetail>
              <Recipe>Flip: {levers.storefrontTxEmails.recipe}</Recipe>
            </CheckBody>
          </LeverRow>
          <LeverRow>
            <Dot $c={levers.connectWebhook.configured ? colors.green : colors.gold} />
            <CheckBody>
              <CheckLabel>Stripe Connect webhook (STRIPE_STOREFRONT_WEBHOOK_SECRET)</CheckLabel>
              <CheckDetail>
                {levers.connectWebhook.configured
                  ? "Configured — async payments fulfill on their own."
                  : "Not configured — card orders still complete on the return trip; delayed bank payments may wait for the buyer to come back."}
              </CheckDetail>
              <Recipe>Flip: {levers.connectWebhook.recipe}</Recipe>
            </CheckBody>
          </LeverRow>
        </div>
      ) : (
        <Dim>{err ? "Lever state unavailable." : "Loading…"}</Dim>
      ),
    },
  ];

  return (
    <HardeningControlModal
      title="Commerce Readiness"
      subtitle="Every tenant store's green/amber/red audit — the fleet view of the same checklist each owner sees on their dashboard."
      qmbm={
        "What is this?\n\n" +
        "Every working storefront needs three planes: money (Stripe account + charges " +
        "enabled), fulfilment (something published to buy), and notification (owner + buyer " +
        "hear about the sale). A store can be live and taking money while a plane is quietly " +
        "unwired — that actually happened (a sale landed; the owner heard nothing).\n\n" +
        "This surface runs the per-store readiness audit across the WHOLE fleet at once. " +
        "It is a pure read of our own registry tables (no Stripe calls), computed by the same " +
        "code that renders each member's own Store readiness card — one computer, two views. " +
        "Fix links live on the member's side; the operator's move here is usually to tell the " +
        "tenant what's amber, or to flip one of the fleet-wide levers below."
      }
      onClose={onClose}
      sections={sections}
    />
  );
}
