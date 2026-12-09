"use client";

// OfficeStaffControlModal — the Office Staff Auth hardening surface.
//
// Pattern: ~/.claude/CLAUDE.md §"Hardening UTILS Surfaces". Mirrors the
// MemberAuthControlModal HCM, but where member-auth covers TGV.com members in
// Postgres, THIS covers Office STAFF (TGV LLC employees) stored in the flat
// file data/users.json.
//
// What it does:
//   - Lists every staff account with passkey / TOTP / recovery-code counts.
//   - Lets an admin hard-reset a staff member's auth state (passkeys +
//     recovery codes + TOTP) AFTER verifying identity by typing the member's
//     email. The reset forces re-enrollment and is audit-logged.
//   - Always renders the RCS-wide fail2ban + UFW posture views + the shared
//     auth audit-log timeline at the top, per the HCM convention.

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import HardeningControlModal, { type HCMSection } from "../HardeningControlModal";
import AuditLogTimeline from "../_shared/AuditLogTimeline";
import { PanelBody, Notice, StaffList, StaffCard, StaffTopRow, StaffIdent, StaffName, StaffEmail, Counts, CountPill, ResetBtn, ConfirmBox, ConfirmLabel, ConfirmInput, ConfirmBtnRow, CancelBtn, DoResetBtn, Empty } from "./OfficeStaffControlModal.styles";

export type OfficeStaffControlModalProps = {
  onClose: () => void;
};

type StaffRow = {
  username: string;
  displayName: string;
  email: string;
  kcLinked: boolean;
  totpEnabled: boolean;
  recoveryCount: number;
};

/* ── staff section body ── */

function StaffSectionBody() {
  const [staff, setStaff] = useState<StaffRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmFor, setConfirmFor] = useState<string | null>(null);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/office-staff/list", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? `HTTP ${res.status}`);
        setStaff([]);
        return;
      }
      const data = await res.json();
      setStaff(data.staff ?? []);
    } catch (err) {
      setError((err as Error).message);
      setStaff([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openConfirm = (username: string) => {
    setConfirmFor(username);
    setConfirmEmail("");
    setError(null);
    setFlash(null);
  };

  const cancelConfirm = () => {
    setConfirmFor(null);
    setConfirmEmail("");
  };

  const doReset = async (row: StaffRow) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/office-staff/${encodeURIComponent(row.username)}/reset-passkey`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmEmail }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data.error === "confirm_email_mismatch"
            ? "Email did not match — reset aborted."
            : (data.error ?? `HTTP ${res.status}`),
        );
        return;
      }
      setFlash(
        `Reset ${row.displayName} — cleared ${data.passkeysCleared ?? 0} passkey(s), recovery codes, and TOTP. They must re-enroll on next login.`,
      );
      cancelConfirm();
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PanelBody>
      {flash && <Notice $tone="ok">{flash}</Notice>}
      {error && <Notice $tone="err">{error}</Notice>}

      {staff === null && <Empty>Loading staff…</Empty>}
      {staff && staff.length === 0 && <Empty>No staff accounts found.</Empty>}

      {staff && staff.length > 0 && (
        <StaffList>
          {staff.map(row => {
            const isConfirming = confirmFor === row.username;
            const emailMatches =
              confirmEmail.trim().toLowerCase() === row.email.trim().toLowerCase();
            return (
              <StaffCard key={row.username}>
                <StaffTopRow>
                  <StaffIdent>
                    <StaffName>{row.displayName}</StaffName>
                    <StaffEmail>{row.email}</StaffEmail>
                  </StaffIdent>
                  {!isConfirming && (
                    <ResetBtn type="button" onClick={() => openConfirm(row.username)} disabled={busy}>
                      Reset
                    </ResetBtn>
                  )}
                </StaffTopRow>

                <Counts>
                  <CountPill $tone={row.kcLinked ? "on" : "off"}>
                    {row.kcLinked ? "IdP linked" : "IdP not linked"}
                  </CountPill>
                  <CountPill $tone={row.totpEnabled ? "on" : "off"}>
                    TOTP {row.totpEnabled ? "on" : "off"}
                  </CountPill>
                  <CountPill $tone={row.recoveryCount > 0 ? "on" : "off"}>
                    {row.recoveryCount} recovery code{row.recoveryCount === 1 ? "" : "s"}
                  </CountPill>
                </Counts>

                {isConfirming && (
                  <ConfirmBox>
                    <ConfirmLabel>
                      Destructive: clears all passkeys, recovery codes, and TOTP for{" "}
                      <strong>{row.displayName}</strong>. Type their email to confirm:
                    </ConfirmLabel>
                    <ConfirmInput
                      type="text"
                      value={confirmEmail}
                      onChange={e => setConfirmEmail(e.target.value)}
                      placeholder={row.email}
                      autoFocus
                    />
                    <ConfirmBtnRow>
                      <CancelBtn type="button" onClick={cancelConfirm} disabled={busy}>
                        Cancel
                      </CancelBtn>
                      <DoResetBtn
                        type="button"
                        onClick={() => doReset(row)}
                        disabled={busy || !emailMatches}
                      >
                        {busy ? "Resetting…" : "⚠ Reset auth"}
                      </DoResetBtn>
                    </ConfirmBtnRow>
                  </ConfirmBox>
                )}
              </StaffCard>
            );
          })}
        </StaffList>
      )}
    </PanelBody>
  );
}

export default function OfficeStaffControlModal({ onClose }: OfficeStaffControlModalProps) {
  useEscapeToClose({ open: true, onClose });

  const sections: HCMSection[] = [
    {
      id: "staff-passkeys",
      title: "Office Staff",
      qmbm:
        "Office STAFF (TGV LLC employees) authenticate against the flat-file " +
        "store data/users.json — distinct from TGV.com members (Postgres). " +
        "A passkey (WebAuthn) is the standing factor; recovery codes are the " +
        "break-glass fallback, and TOTP is supported as a second factor.\n\n" +
        "When a staff member loses their passkey AND has burned through their " +
        "recovery codes, an admin can hard-reset them here. The reset is " +
        "identity-verified (the admin must type the staff member's email), " +
        "destructive (clears all passkeys + recovery codes + TOTP secret, " +
        "forcing re-enrollment on next login), and audit-logged — every reset " +
        "records who reset whom and how many passkeys were cleared.",
      body: <StaffSectionBody />,
    },
  ];

  return (
    <HardeningControlModal
      title="Office Staff Auth"
      subtitle="Passkeys + identity-verified reset for TGV LLC staff (file-store accounts)"
      qmbm={
        "What is this?\n\n" +
        "Office staff (TGV LLC employees) sign in with passkeys backed by the " +
        "flat-file store data/users.json. This is the sibling of the Member " +
        "Auth hardening — Member Auth covers TGV.com members in Postgres; this " +
        "covers internal staff accounts.\n\n" +
        "The hardening surfaced here is admin-mediated recovery: when a staff " +
        "member is locked out (no passkey, no recovery codes), an admin can " +
        "reset their auth state after verifying identity by typing the " +
        "member's email. The reset is destructive (forces re-enrollment) and " +
        "audit-logged so we have a reconstructable trail of who reset whom."
      }
      onClose={onClose}
      sections={sections}
      auditLogView={<AuditLogTimeline endpoint="/api/admin/office-staff/audit-feed" />}
    />
  );
}
