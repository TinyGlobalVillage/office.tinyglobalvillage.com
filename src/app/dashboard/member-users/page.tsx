"use client";

// /dashboard/member-users — admin surface for the members table (humans
// who hold TGV.com member accounts, distinct from `members` which is the
// tenant-deployment table). Phase 5 of tgv-member-auth-magic-link.md.
//
// Primary action today: Reset 2FA per row (clears TOTP + recovery codes +
// passkeys + sessions in one transaction, audit-logged). Routed to from the
// MemberAuthControlModal tile under System Hardening on /dashboard/utils.

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { colors } from "@/app/theme";
import TopNav from "@/app/components/TopNav";
import { Main, HeaderRow, Title, Sub, BackLink, TableWrap, Table, Pill, ResetBtn, Empty, ErrorBox, ModalBackdrop, ModalCard, ModalTitle, ModalBody, Input, ModalRow, CancelBtn, ConfirmBtn } from "./page.styles";

type MemberRow = {
  id: string;
  email: string;
  name: string | null;
  totpEnrolledAt: string | null;
  recoveryCodesRemaining: number;
  lastLoginAt: string | null;
  createdAt: string;
  kcLinked: boolean;
  sessionCount: number;
  lastResetAt: string | null;
  // t495 — the platform-wide directory.
  username: string | null;
  role: string;
  golden: boolean;
  sites: Array<{ site: string; tie: string }>;
};

const rankLabel = (u: MemberRow) => (u.golden ? "owner" : u.role);

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export default function MemberUsersPage() {
  const [rows, setRows] = useState<MemberRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<MemberRow | null>(null);
  const [typed, setTyped] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(() => {
    setError(null);
    fetch("/api/admin/member-users", { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json();
        if (!j.ok) { setError(j.error ?? "fetch failed"); return; }
        setRows(j.members);
      })
      .catch((e: Error) => setError(e.message ?? "network error"));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openConfirm = (row: MemberRow) => {
    setTyped("");
    setConfirmTarget(row);
  };

  const closeConfirm = () => {
    if (submitting) return;
    setConfirmTarget(null);
    setTyped("");
  };

  useEscapeToClose({ open: confirmTarget !== null, onClose: closeConfirm });

  const performReset = async () => {
    if (!confirmTarget) return;
    setSubmitting(true);
    try {
      const r = await fetch(`/api/admin/members/${confirmTarget.id}/reset-2fa`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmEmail: typed }),
      });
      const j = await r.json();
      if (!j.ok) {
        setError(j.error ?? `Reset failed (HTTP ${r.status})`);
      } else {
        load();
      }
    } catch (e) {
      setError((e as Error).message ?? "network error");
    } finally {
      setSubmitting(false);
      setConfirmTarget(null);
      setTyped("");
    }
  };

  const typedMatches =
    confirmTarget !== null &&
    typed.trim().toLowerCase() === confirmTarget.email.toLowerCase();

  return (
    <>
      <TopNav />
      <Main>
        <HeaderRow>
          <div>
            <Title>Member Users</Title>
            <Sub>
              Humans with TGV.com member accounts — magic-link + 2FA.
              Distinct from <Link href="/dashboard/members" style={{ color: colors.cyan }}>
                Members
              </Link>{" "}
              (tenants).
            </Sub>
          </div>
          <BackLink href="/dashboard/utils">← Utils</BackLink>
        </HeaderRow>

        {error && <ErrorBox>Error: {error}</ErrorBox>}

        {rows === null && !error && <Empty>Loading…</Empty>}

        {rows && rows.length === 0 && (
          <Empty>No member users yet. New signups appear here after their first magic-link request.</Empty>
        )}

        {rows && rows.length > 0 && (
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${rows.length} people by name, email, @handle, rank or site`}
            aria-label="Search the member directory"
          />
        )}

        {rows && rows.length > 0 && (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Rank</th>
                  <th>Sites</th>
                  <th>2FA</th>
                  <th>Recovery codes</th>
                  <th>Passkeys</th>
                  <th>Sessions</th>
                  <th>Last login</th>
                  <th>Last reset</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((u) => {
                    const q = query.trim().toLowerCase();
                    if (!q) return true;
                    return [u.email, u.name ?? "", u.username ? `@${u.username}` : "", rankLabel(u), ...u.sites.map((x) => x.site)]
                      .some((v) => v.toLowerCase().includes(q));
                  })
                  .map((u) => {
                  const enrolled = u.totpEnrolledAt !== null;
                  const canReset = enrolled || u.kcLinked || u.sessionCount > 0 || u.recoveryCodesRemaining > 0;
                  return (
                    <tr key={u.id}>
                      <td>{u.email}</td>
                      <td>{u.name ?? "—"}{u.username ? <div style={{ opacity: 0.6 }}>@{u.username}</div> : null}</td>
                      <td>{rankLabel(u)}</td>
                      <td>
                        {u.sites.length === 0
                          ? "—"
                          : u.sites.map((x) => (
                              <div key={`${x.site}-${x.tie}`}>
                                {x.site} <span style={{ opacity: 0.6 }}>· {x.tie}</span>
                              </div>
                            ))}
                      </td>
                      <td>
                        <Pill $color={enrolled ? colors.green : colors.gold}>
                          {enrolled ? "enrolled" : "pending"}
                        </Pill>
                      </td>
                      <td>{u.recoveryCodesRemaining}/10</td>
                      <td>{u.kcLinked ? "IdP" : "—"}</td>
                      <td>{u.sessionCount}</td>
                      <td>{fmtDate(u.lastLoginAt)}</td>
                      <td>{fmtDate(u.lastResetAt)}</td>
                      <td>
                        <ResetBtn
                          onClick={() => openConfirm(u)}
                          disabled={!canReset}
                          title={canReset ? "Reset 2FA + clear passkeys + kill sessions" : "Nothing to reset"}
                        >
                          Reset 2FA
                        </ResetBtn>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </Main>

      {confirmTarget && (
        <ModalBackdrop onClick={closeConfirm}>
          <ModalCard onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Reset 2FA for {confirmTarget.email}?</ModalTitle>
            <ModalBody>
              <div>This will clear, in one transaction:</div>
              <ul style={{ margin: "0.1rem 0 0.2rem 1.1rem", padding: 0 }}>
                <li>TOTP secret + enrollment timestamp</li>
                <li>All recovery codes ({confirmTarget.recoveryCodesRemaining} remaining)</li>
                <li>All Keycloak passkeys + recovery codes (IdP-side), with a fresh enrollment email sent</li>
                <li>All active sessions ({confirmTarget.sessionCount})</li>
              </ul>
              <div>
                The user will be forced back through <code>/setup-2fa</code> on next
                magic-link login. This action is audit-logged and cannot be undone.
              </div>
              <div style={{ marginTop: "0.4rem" }}>
                Type the user&apos;s email to confirm:
              </div>
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={confirmTarget.email}
                autoFocus
                disabled={submitting}
              />
            </ModalBody>
            <ModalRow>
              <CancelBtn onClick={closeConfirm} disabled={submitting}>Cancel</CancelBtn>
              <ConfirmBtn onClick={performReset} disabled={!typedMatches || submitting}>
                {submitting ? "Resetting…" : "Reset 2FA"}
              </ConfirmBtn>
            </ModalRow>
          </ModalCard>
        </ModalBackdrop>
      )}
    </>
  );
}
