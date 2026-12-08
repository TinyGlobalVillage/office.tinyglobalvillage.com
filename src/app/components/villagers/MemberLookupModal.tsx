"use client";

// MemberLookupModal — operator look-up of a single member (villager). Search by
// email/name → see their profile (Member since, role, their sites) and set their
// onboarding/billing INTENT (plan, charge-start date, custom amount, waiver,
// notify-to-pay). Per-site Yellow Pages founding toggle folds in here too.
//
// Reads /api/admin/villagers/member-profile; writes billing via
// /api/admin/villagers/member-billing and founding via /api/admin/members/founding.
// The Editor layers gate (page-editor design mode) reads + writes
// /api/admin/villagers/layer-grant. Billing here records operator decisions
// ONLY — no money moves; the membership billing engine (tgv.com lane) reads
// member_billing. requireAdmin guards every route.

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import Lightswitch from "@tgv/module-component-library/components/ui/Lightswitch";
import { askConfirm } from "../dialogService";
import { colors } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "../NeonX";
import { StarIcon } from "../icons";
import ChargeCardModal from "./ChargeCardModal";
import MemberBillingModal from "./MemberBillingModal";
import FeatureOverridesModal from "./FeatureOverridesModal";
import Tooltip from "../ui/Tooltip";
import { Sub, Stack, Label, SearchInput, Results, ResultRow, Dim, Card, CardRowEl, CardFace, CardExp, CardDefault, CardRowActions, AuthChip, ChargeRowBtn, TicketRow, TicketTop, TicketSubj, TStatus, TicketMeta, ArchBar, ArchBack, ArchBarSub, ArchScroll, ArchMsg, ArchWho, ArchBubble, MemberHead, Mono, MetaGrid, Meta, MLabel, MVal, InvoicesRow, InvoicesBtn, SectionTitle, SiteList, SiteRow, SiteLeft, SiteName, SiteMeta, FoundingBtn, FeaturesBtn, SiteBtns, RevokeBtn, HelpNote, FormGrid, Field, FLabel, TextInput, Select, CheckRow, SaveRow, SaveBtn, Note, ErrText, OkText } from "./MemberLookupModal.styles";

type Member = { id: string; email: string; name: string | null; role: string | null };
type MemberFull = Member & {
  username: string | null;
  created_at: string;
  last_login_at: string | null;
};
type Site = {
  id: string;
  client_name: string | null;
  domain: string | null;
  tier: string | null;
  deploy_status: string | null;
  junction_role: string | null;
  junction_status: string | null;
  founding_active: boolean;
};
type Billing = {
  plan_interval: string | null;
  charge_start_at: string | null;
  custom_amount_cents: number | null;
  waiver_until: string | null;
  notify_to_pay: boolean;
  updated_at: string | null;
  updated_by: string | null;
};
type Profile = { member: MemberFull; sites: Site[]; billing: Billing | null };
type SavedCard = {
  id: string;
  brand: string | null;
  last4: string | null;
  expMonth: number | null;
  expYear: number | null;
  cardholderName: string | null;
  isDefault: boolean;
  // ISO timestamp the member authorized off-session charges, or null ("needs authorization" —
  // the card cannot be charged). Gates the per-card "Charge" button.
  chargeAuthorizedAt: string | null;
};
type ArchiveTicket = {
  id: string;
  status: string;
  subject: string | null;
  openedAt: string | null;
  closedAt: string | null;
  messageCount: number;
  closedByName: string | null;
};
type ArchiveMessage = {
  id: string;
  authorKind: string;
  authorName: string | null;
  body: string;
  createdAt: string;
};
type ArchiveDetail = {
  ticket: { id: string; status: string; requesterName: string | null; requesterEmail: string; assignedName: string | null; openedAt: string | null; closedAt: string | null };
  messages: ArchiveMessage[];
};

const fmtDate = (v: string | null | undefined) =>
  v ? new Date(v).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";
const toDateInput = (v: string | null | undefined) =>
  v ? new Date(v).toISOString().slice(0, 10) : "";

export default function MemberLookupModal({ onClose }: { onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Member[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<Member | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [foundingBusy, setFoundingBusy] = useState<string | null>(null);
  // Editor layers gate — null = still loading the grant list for this member.
  const [layerGrant, setLayerGrant] = useState<boolean | null>(null);
  const [layerBusy, setLayerBusy] = useState(false);
  // Page-editor permission list (Gio 2026-08-19) — house-page 'edit'/'publish'
  // grants for role='editor' members. null = still loading.
  const [pageGrants, setPageGrants] = useState<{ edit: boolean; publish: boolean } | null>(null);
  const [pageGrantBusy, setPageGrantBusy] = useState<"edit" | "publish" | null>(null);
  // TGV editing service revoke (checklist #14) — the button shows only when the
  // looked-up member is TGV staff (email in the Office roster) AND their row on
  // a site is owner-equivalent. Roster emails load once, best-effort.
  const [staffEmails, setStaffEmails] = useState<Set<string>>(new Set());
  const [revokeBusy, setRevokeBusy] = useState<string | null>(null);
  const [cards, setCards] = useState<SavedCard[] | null>(null);
  // Invoices ALREADY issued to this villager (opens MemberBillingModal, pre-scoped).
  const [invoicesOpen, setInvoicesOpen] = useState(false);
  // The card the operator is charging (opens ChargeCardModal); null = closed.
  const [chargeTarget, setChargeTarget] = useState<SavedCard | null>(null);
  // The site whose dashboard feature overrides are open (FeatureOverridesModal); null = closed.
  const [featuresSite, setFeaturesSite] = useState<Site | null>(null);
  // Support Tickets archive (read-only, per villager).
  const [tickets, setTickets] = useState<ArchiveTicket[] | null>(null);
  const [openTicket, setOpenTicket] = useState<ArchiveDetail | null>(null);
  const [loadingTicket, setLoadingTicket] = useState<string | null>(null);

  // Billing form (initialised from the loaded profile).
  const [planInterval, setPlanInterval] = useState("");
  const [chargeStartAt, setChargeStartAt] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [waiverUntil, setWaiverUntil] = useState("");
  const [notifyToPay, setNotifyToPay] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Staff roster emails (for the revoke button's staff check). Best-effort.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/office-staff/list", { cache: "no-store" });
        const d = await res.json().catch(() => ({}));
        if (alive && res.ok && Array.isArray(d.staff)) {
          setStaffEmails(
            new Set(
              (d.staff as { email?: string }[])
                .map((s) => (s.email ?? "").toLowerCase())
                .filter(Boolean),
            ),
          );
        }
      } catch {
        /* roster unavailable — revoke button simply stays hidden */
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Debounced member search (same pattern as MemberWalletModal).
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/admin/villagers/members?q=${encodeURIComponent(q)}`, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        const d = await res.json().catch(() => ({}));
        if (res.ok) setResults(Array.isArray(d.members) ? d.members : []);
      } catch {
        /* aborted / network — ignore */
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const loadProfile = useCallback(async (memberId: string) => {
    setProfile(null);
    setCards(null);
    setTickets(null);
    setOpenTicket(null);
    setLayerGrant(null);
    setPageGrants(null);
    setMsg(null);
    const res = await fetch(
      `/api/admin/villagers/member-profile?memberId=${memberId}`,
      { cache: "no-store" },
    );
    const d = await res.json().catch(() => ({}));
    if (res.ok && d.ok) {
      const p = d as Profile & { ok: true };
      setProfile({ member: p.member, sites: p.sites ?? [], billing: p.billing ?? null });
      const b = p.billing;
      setPlanInterval(b?.plan_interval ?? "");
      setChargeStartAt(toDateInput(b?.charge_start_at));
      setCustomAmount(
        b?.custom_amount_cents != null ? (b.custom_amount_cents / 100).toFixed(2) : "",
      );
      setWaiverUntil(toDateInput(b?.waiver_until));
      setNotifyToPay(b?.notify_to_pay ?? false);
      // Saved cards — display-only (brand + last4). Best-effort; never blocks the profile.
      try {
        const cardsRes = await fetch(
          `/api/admin/villagers/payment-methods?memberId=${memberId}`,
          { cache: "no-store" },
        );
        const cd = await cardsRes.json().catch(() => ({}));
        setCards(cardsRes.ok && cd.ok && Array.isArray(cd.cards) ? cd.cards : []);
      } catch {
        setCards([]);
      }
      // Support tickets archive — best-effort; never blocks the profile.
      try {
        const tRes = await fetch(
          `/api/admin/villagers/support-tickets?memberId=${memberId}`,
          { cache: "no-store" },
        );
        const td = await tRes.json().catch(() => ({}));
        setTickets(tRes.ok && td.ok && Array.isArray(td.tickets) ? td.tickets : []);
      } catch {
        setTickets([]);
      }
      // Editor layers gate — best-effort; never blocks the profile.
      try {
        const gRes = await fetch("/api/admin/villagers/layer-grant", {
          cache: "no-store",
        });
        const gd = await gRes.json().catch(() => ({}));
        setLayerGrant(
          gRes.ok && gd.ok && Array.isArray(gd.memberIds)
            ? gd.memberIds.includes(memberId)
            : false,
        );
      } catch {
        setLayerGrant(false);
      }
      // Page-editor permission list — best-effort; never blocks the profile.
      try {
        const pRes = await fetch("/api/admin/villagers/page-grant", {
          cache: "no-store",
        });
        const pd = await pRes.json().catch(() => ({}));
        const rows: Array<{ memberId: string; perm: string }> =
          pRes.ok && pd.ok && Array.isArray(pd.grants) ? pd.grants : [];
        setPageGrants({
          edit: rows.some((g) => g.memberId === memberId && g.perm === "edit"),
          publish: rows.some((g) => g.memberId === memberId && g.perm === "publish"),
        });
      } catch {
        setPageGrants({ edit: false, publish: false });
      }
    } else {
      setMsg({ kind: "err", text: d.error ?? `Couldn't load member (HTTP ${res.status}).` });
    }
  }, []);

  const openArchiveTicket = useCallback(async (id: string) => {
    setLoadingTicket(id);
    try {
      const res = await fetch(`/api/admin/villagers/support-ticket/${id}`, { cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) setOpenTicket({ ticket: d.ticket, messages: d.messages ?? [] });
    } finally {
      setLoadingTicket(null);
    }
  }, []);

  const selectMember = (m: Member) => {
    setSelected(m);
    setResults([]);
    setQuery("");
    void loadProfile(m.id);
  };

  const saveBilling = async () => {
    if (!selected) return;
    setSaving(true);
    setMsg(null);
    const cents = customAmount.trim()
      ? Math.round(Number(customAmount) * 100)
      : null;
    if (cents != null && (!Number.isFinite(cents) || cents < 0)) {
      setMsg({ kind: "err", text: "Custom amount must be a non-negative number." });
      setSaving(false);
      return;
    }
    try {
      const res = await fetch("/api/admin/villagers/member-billing", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          memberId: selected.id,
          planInterval: planInterval || null,
          chargeStartAt: chargeStartAt || null,
          customAmountCents: cents,
          waiverUntil: waiverUntil || null,
          notifyToPay,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.ok === false) {
        setMsg({ kind: "err", text: d.error ?? `Save failed (HTTP ${res.status}).` });
      } else {
        setMsg({ kind: "ok", text: "Billing intent saved." });
        await loadProfile(selected.id);
      }
    } catch {
      setMsg({ kind: "err", text: "Save failed — couldn't reach the server." });
    } finally {
      setSaving(false);
    }
  };

  const toggleFounding = async (site: Site) => {
    setFoundingBusy(site.id);
    try {
      const res = await fetch("/api/admin/members/founding", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ siteId: site.id, on: !site.founding_active }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setProfile((p) =>
          p
            ? {
                ...p,
                sites: p.sites.map((s) =>
                  s.id === site.id ? { ...s, founding_active: Boolean(d.active) } : s,
                ),
              }
            : p,
        );
      } else {
        setMsg({
          kind: "err",
          text:
            d.reason === "not_founding"
              ? "Member is not currently a founding member."
              : d.error ?? `Founding toggle failed (HTTP ${res.status}).`,
        });
      }
    } catch {
      setMsg({ kind: "err", text: "Founding toggle failed — couldn't reach the server." });
    } finally {
      setFoundingBusy(null);
    }
  };

  // Editor layers gate — optimistic flip, revert on error (founding-toggle pattern).
  const toggleLayerGrant = async () => {
    if (!selected || layerGrant === null || layerBusy) return;
    const next = !layerGrant;
    setLayerGrant(next);
    setLayerBusy(true);
    try {
      const res = await fetch("/api/admin/villagers/layer-grant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId: selected.id, granted: next }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.ok !== true) {
        setLayerGrant(!next);
        setMsg({
          kind: "err",
          text: d.error ?? `Editor layers toggle failed (HTTP ${res.status}).`,
        });
      }
    } catch {
      setLayerGrant(!next);
      setMsg({ kind: "err", text: "Editor layers toggle failed — couldn't reach the server." });
    } finally {
      setLayerBusy(false);
    }
  };

  // TGV editing service revoke — true DELETE of the staffer's owner row (Gio
  // 2026-08-31 ruling). Re-granting afterwards must walk the dashboard_link
  // consent flow (staffer requests from their own dashboard, client approves).
  const revokeStaffOwner = async (site: Site) => {
    if (!selected || revokeBusy) return;
    const label = site.client_name ?? site.domain ?? site.id.slice(0, 8);
    if (
      !(await askConfirm({
        message: `Revoke ${selected.email}'s TGV editing access on “${label}”?`,
        detail:
          "This DELETES their owner access. Re-granting later requires the " +
          "client's consent (dashboard link request + approval).",
        confirmLabel: "Revoke",
        intent: "danger",
      }))
    )
      return;
    setRevokeBusy(site.id);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/villagers/staff-owner-revoke", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId: selected.id, siteId: site.id }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setMsg({ kind: "ok", text: `TGV editing access revoked on ${label}.` });
        await loadProfile(selected.id);
      } else {
        setMsg({ kind: "err", text: d.error ?? `Revoke failed (HTTP ${res.status}).` });
      }
    } catch {
      setMsg({ kind: "err", text: "Revoke failed — couldn't reach the server." });
    } finally {
      setRevokeBusy(null);
    }
  };

  // Page-editor permission list — optimistic flip per perm, revert on error.
  const togglePageGrant = async (perm: "edit" | "publish") => {
    if (!selected || pageGrants === null || pageGrantBusy) return;
    const next = !pageGrants[perm];
    setPageGrants({ ...pageGrants, [perm]: next });
    setPageGrantBusy(perm);
    try {
      const res = await fetch("/api/admin/villagers/page-grant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId: selected.id, perm, granted: next }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.ok !== true) {
        setPageGrants((g) => (g ? { ...g, [perm]: !next } : g));
        setMsg({
          kind: "err",
          text: d.error ?? `Page ${perm} toggle failed (HTTP ${res.status}).`,
        });
      }
    } catch {
      setPageGrants((g) => (g ? { ...g, [perm]: !next } : g));
      setMsg({ kind: "err", text: `Page ${perm} toggle failed — couldn't reach the server.` });
    } finally {
      setPageGrantBusy(null);
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" $maxWidth="46rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <div>
              <ModalTitle>Member Lookup</ModalTitle>
              <Sub>Search a member · view their profile & sites · set billing on their behalf</Sub>
            </div>
          </ModalHeaderLeft>
          <NeonX onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            <div>
              <Label>Find a member</Label>
              <SearchInput
                placeholder="Search by email or name…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {searching && <Dim>Searching…</Dim>}
              {results.length > 0 && (
                <Results>
                  {results.map((m) => (
                    <ResultRow key={m.id} type="button" onClick={() => selectMember(m)}>
                      <strong>{m.email}</strong>
                      <Dim>
                        {m.name ?? "—"}
                        {m.role ? ` · ${m.role}` : ""}
                      </Dim>
                    </ResultRow>
                  ))}
                </Results>
              )}
            </div>

            {selected && !profile && <Dim>Loading member…</Dim>}

            {profile && (
              <>
                {/* Profile header */}
                <Card>
                  <MemberHead>
                    <div>
                      <strong>{profile.member.email}</strong>{" "}
                      <Dim>{profile.member.name ?? ""}</Dim>
                    </div>
                    <Mono>{profile.member.id.slice(0, 8)}</Mono>
                  </MemberHead>
                  <MetaGrid>
                    <Meta>
                      <MLabel>Member since</MLabel>
                      <MVal>{fmtDate(profile.member.created_at)}</MVal>
                    </Meta>
                    <Meta>
                      <MLabel>Role</MLabel>
                      <MVal>{profile.member.role ?? "member"}</MVal>
                    </Meta>
                    <Meta>
                      <MLabel>Username</MLabel>
                      <MVal>{profile.member.username ?? "—"}</MVal>
                    </Meta>
                    <Meta>
                      <MLabel>Last login</MLabel>
                      <MVal>{fmtDate(profile.member.last_login_at)}</MVal>
                    </Meta>
                  </MetaGrid>
                </Card>

                {/* Sites + founding */}
                <Card>
                  <SectionTitle>Sites</SectionTitle>
                  {profile.sites.length === 0 ? (
                    <Dim>No sites linked to this member.</Dim>
                  ) : (
                    <SiteList>
                      {profile.sites.map((s) => (
                        <SiteRow key={s.id}>
                          <SiteLeft>
                            <SiteName>{s.client_name ?? s.domain ?? s.id.slice(0, 8)}</SiteName>
                            <SiteMeta>
                              {s.domain ?? "—"} · {s.tier ?? "—"} · {s.deploy_status ?? "—"}
                              {s.junction_role ? ` · ${s.junction_role}` : ""}
                              {s.junction_status ? ` (${s.junction_status})` : ""}
                            </SiteMeta>
                          </SiteLeft>
                          <SiteBtns>
                            <Tooltip label="Feature overrides" accent={colors.gold}>
                              <FeaturesBtn
                                type="button"
                                aria-label="Feature overrides"
                                onClick={() => setFeaturesSite(s)}
                              >
                                Features
                              </FeaturesBtn>
                            </Tooltip>
                            {s.junction_role === "owner" &&
                              staffEmails.has(profile.member.email.toLowerCase()) && (
                                <RevokeBtn
                                  type="button"
                                  disabled={revokeBusy === s.id}
                                  onClick={() => void revokeStaffOwner(s)}
                                  title="End the TGV editing service on this site — deletes this staffer's owner access; re-granting needs the client's consent"
                                >
                                  {revokeBusy === s.id ? "…" : "Revoke editing"}
                                </RevokeBtn>
                              )}
                            <FoundingBtn
                              type="button"
                              $on={s.founding_active}
                              disabled={foundingBusy === s.id}
                              onClick={() => void toggleFounding(s)}
                              title="Yellow Pages founding member — unlimited free listings"
                            >
                              {foundingBusy === s.id ? (
                                "…"
                              ) : (
                                <>
                                  <StarIcon size={12} />
                                  {s.founding_active ? "Founding" : "Make founding"}
                                </>
                              )}
                            </FoundingBtn>
                          </SiteBtns>
                        </SiteRow>
                      ))}
                    </SiteList>
                  )}
                </Card>

                {/* Editor layers gate — page-editor design mode */}
                <Card>
                  <SectionTitle>Page Editor</SectionTitle>
                  <SiteRow>
                    <SiteLeft>
                      <SiteName>Editor layers (design mode)</SiteName>
                      <SiteMeta>
                        {profile.member.role === "superadmin"
                          ? "superadmins always have design mode"
                          : layerGrant === null
                            ? "Loading grant…"
                            : layerGrant
                              ? "Granted — full layer manipulation in the page editor"
                              : "Off — the member edits content only"}
                      </SiteMeta>
                    </SiteLeft>
                    <Lightswitch
                      on={
                        profile.member.role === "superadmin" || layerGrant === true
                      }
                      disabled={
                        profile.member.role === "superadmin" ||
                        layerGrant === null ||
                        layerBusy
                      }
                      title={
                        profile.member.role === "superadmin"
                          ? "superadmins always have design mode"
                          : layerGrant
                            ? "Design mode granted — click to revoke"
                            : "Content-only — click to grant design mode"
                      }
                      onChange={() => void toggleLayerGrant()}
                    />
                  </SiteRow>

                  {/* Page-editor permission list (Gio 2026-08-19): house-page
                      edit/publish grants. Admin+ never needs one; the grants
                      admit role='editor' members only. */}
                  {(["edit", "publish"] as const).map((perm) => {
                    const isAdminPlus =
                      profile.member.role === "admin" || profile.member.role === "superadmin";
                    const on = isAdminPlus || pageGrants?.[perm] === true;
                    return (
                      <SiteRow key={perm}>
                        <SiteLeft>
                          <SiteName>
                            {perm === "edit" ? "House pages — edit" : "House pages — publish"}
                          </SiteName>
                          <SiteMeta>
                            {isAdminPlus
                              ? "admins and superadmins always can"
                              : pageGrants === null
                                ? "Loading grant…"
                                : profile.member.role !== "editor"
                                  ? "applies only to members with the editor role"
                                  : pageGrants[perm]
                                    ? perm === "edit"
                                      ? "Granted — can open the TGV editor and save drafts"
                                      : "Granted — can publish edited pages live"
                                    : "Off"}
                          </SiteMeta>
                        </SiteLeft>
                        <Lightswitch
                          on={on}
                          disabled={isAdminPlus || pageGrants === null || pageGrantBusy !== null}
                          title={
                            isAdminPlus
                              ? "admins and superadmins always can"
                              : pageGrants?.[perm]
                                ? `Granted — click to revoke ${perm}`
                                : `Click to grant ${perm}`
                          }
                          onChange={() => void togglePageGrant(perm)}
                        />
                      </SiteRow>
                    );
                  })}

                  <HelpNote>
                    Members get the Regular (content) editor by default. Granting design mode
                    unlocks full layer manipulation in the TGV page editor. The edit/publish
                    switches are the house-page permission list: an editor-role member needs
                    “edit” to open the TGV editor and save drafts, and “publish” to push a page
                    live (or flip its public eye). Grants are audited; revoking is immediate.
                  </HelpNote>
                </Card>

                {/* Card on file — display + ad-hoc charge (consent-gated) */}
                <Card>
                  <SectionTitle>Card on file</SectionTitle>
                  {cards === null ? (
                    <Dim>Loading cards…</Dim>
                  ) : cards.length === 0 ? (
                    <Dim>No card on file.</Dim>
                  ) : (
                    <SiteList>
                      {cards.map((c) => {
                        const authorized = !!c.chargeAuthorizedAt;
                        return (
                          <CardRowEl key={c.id} $isDefault={c.isDefault}>
                            <CardFace>
                              {c.brand ?? "Card"} ···· {c.last4 ?? "****"}
                              {c.expMonth && c.expYear ? (
                                <CardExp>
                                  exp {String(c.expMonth).padStart(2, "0")}/
                                  {String(c.expYear).slice(-2)}
                                </CardExp>
                              ) : null}
                            </CardFace>
                            <CardRowActions>
                              {c.isDefault && <CardDefault>DEFAULT</CardDefault>}
                              <AuthChip
                                $on={authorized}
                                title={
                                  authorized
                                    ? "Member authorized off-session charges on this card"
                                    : "Member hasn't authorized charges on this card"
                                }
                              >
                                {authorized ? "Authorized" : "Needs auth"}
                              </AuthChip>
                              <ChargeRowBtn
                                type="button"
                                disabled={!authorized}
                                title={
                                  authorized
                                    ? "Charge this card"
                                    : "Card needs member authorization before it can be charged"
                                }
                                onClick={() => setChargeTarget(c)}
                              >
                                Charge
                              </ChargeRowBtn>
                            </CardRowActions>
                          </CardRowEl>
                        );
                      })}
                    </SiteList>
                  )}
                  <HelpNote>
                    Only the card brand + last 4 are shown (the full number is never stored). A card
                    can be charged ad-hoc only after the member authorized it in their wallet — the
                    stored consent mandate. Charges fire immediately and are audit-logged.
                  </HelpNote>
                </Card>

                {chargeTarget && selected && (
                  <ChargeCardModal
                    memberId={selected.id}
                    memberName={selected.name ?? selected.email}
                    card={chargeTarget}
                    onClose={() => setChargeTarget(null)}
                    onCharged={() => {
                      setChargeTarget(null);
                      void loadProfile(selected.id);
                    }}
                  />
                )}

                {featuresSite && (
                  <FeatureOverridesModal
                    siteId={featuresSite.id}
                    siteLabel={featuresSite.client_name ?? featuresSite.domain ?? featuresSite.id.slice(0, 8)}
                    onClose={() => setFeaturesSite(null)}
                  />
                )}

                {invoicesOpen && (
                  <MemberBillingModal member={selected} onClose={() => setInvoicesOpen(false)} />
                )}

                {/* Support Tickets archive (read-only) */}
                <Card>
                  <SectionTitle>Support Tickets</SectionTitle>
                  {openTicket ? (
                    <>
                      <ArchBar>
                        <ArchBack type="button" onClick={() => setOpenTicket(null)}>
                          ← All tickets
                        </ArchBack>
                        <ArchBarSub>
                          {openTicket.ticket.status}
                          {openTicket.ticket.assignedName ? ` · ${openTicket.ticket.assignedName}` : ""}
                        </ArchBarSub>
                      </ArchBar>
                      <ArchScroll>
                        {openTicket.messages.map((m) => {
                          const staff = m.authorKind === "staff";
                          return (
                            <ArchMsg key={m.id} $staff={staff}>
                              <ArchWho>
                                {m.authorKind === "villager"
                                  ? openTicket.ticket.requesterName || "Villager"
                                  : staff
                                    ? m.authorName || "Staff"
                                    : "Auto"}
                              </ArchWho>
                              <ArchBubble $staff={staff}>{m.body}</ArchBubble>
                            </ArchMsg>
                          );
                        })}
                      </ArchScroll>
                    </>
                  ) : tickets === null ? (
                    <Dim>Loading tickets…</Dim>
                  ) : tickets.length === 0 ? (
                    <Dim>No support conversations.</Dim>
                  ) : (
                    <SiteList>
                      {tickets.map((t) => (
                        <TicketRow
                          key={t.id}
                          type="button"
                          disabled={loadingTicket === t.id}
                          onClick={() => void openArchiveTicket(t.id)}
                        >
                          <TicketTop>
                            <TicketSubj>{t.subject || "Support conversation"}</TicketSubj>
                            <TStatus $complete={t.status === "complete"}>{t.status}</TStatus>
                          </TicketTop>
                          <TicketMeta>
                            {fmtDate(t.openedAt)} · {t.messageCount} message
                            {t.messageCount === 1 ? "" : "s"}
                            {t.closedByName ? ` · closed by ${t.closedByName}` : ""}
                          </TicketMeta>
                        </TicketRow>
                      ))}
                    </SiteList>
                  )}
                  <HelpNote>
                    Read-only archive of every support conversation this villager had with staff —
                    including which staff member replied (quality/training record).
                  </HelpNote>
                </Card>

                {/* Billing intent */}
                <Card>
                  <SectionTitle>Billing</SectionTitle>
                  <HelpNote>
                    Operator onboarding decisions only — this moves no money. The membership
                    billing engine reads these to charge the member ($33/mo normal rate).
                  </HelpNote>
                  {/* Invoices ALREADY issued are a different question from the intent set below,
                      so they get their own surface rather than another form field. Same panel the
                      villager reads in their own wallet — one answer, two viewers. */}
                  <InvoicesRow>
                    <InvoicesBtn type="button" onClick={() => setInvoicesOpen(true)}>
                      View invoices
                    </InvoicesBtn>
                    <HelpNote>
                      What TGV has actually billed them — dashboard handovers today — and what&apos;s
                      still outstanding.
                    </HelpNote>
                  </InvoicesRow>
                  <FormGrid>
                    <Field>
                      <FLabel>Plan</FLabel>
                      <Select
                        value={planInterval}
                        onChange={(e) => setPlanInterval(e.target.value)}
                      >
                        <option value="">— not set —</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </Select>
                    </Field>
                    <Field>
                      <FLabel>Begin charging on</FLabel>
                      <TextInput
                        type="date"
                        value={chargeStartAt}
                        onChange={(e) => setChargeStartAt(e.target.value)}
                      />
                    </Field>
                    <Field>
                      <FLabel>Custom amount (USD/mo)</FLabel>
                      <TextInput
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="blank = normal $33"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                      />
                    </Field>
                    <Field>
                      <FLabel>Waive (comp) until</FLabel>
                      <TextInput
                        type="date"
                        value={waiverUntil}
                        onChange={(e) => setWaiverUntil(e.target.value)}
                      />
                    </Field>
                  </FormGrid>
                  <CheckRow>
                    <input
                      id="notify-to-pay"
                      type="checkbox"
                      checked={notifyToPay}
                      onChange={(e) => setNotifyToPay(e.target.checked)}
                    />
                    <label htmlFor="notify-to-pay">
                      Notify this member to pay by their renewal date
                    </label>
                  </CheckRow>
                  <SaveRow>
                    <SaveBtn type="button" disabled={saving} onClick={() => void saveBilling()}>
                      {saving ? "Saving…" : "Save billing intent"}
                    </SaveBtn>
                    {profile.billing?.updated_by && (
                      <Dim>last set by {profile.billing.updated_by}</Dim>
                    )}
                  </SaveRow>
                  {msg &&
                    (msg.kind === "ok" ? <OkText>{msg.text}</OkText> : <ErrText>{msg.text}</ErrText>)}
                </Card>

                <Note style={{ opacity: 0.75 }}>
                  Token wallet (Cash / Available / Retainer) is managed in the{" "}
                  <strong>Member Wallet</strong> tile.
                </Note>
              </>
            )}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
