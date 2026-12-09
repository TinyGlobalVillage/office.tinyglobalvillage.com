"use client";

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "../../theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
  CloseBtn,
} from "../../styled";
import type { Did, DidAssignment } from "@/lib/frontdesk/types";
import { TrashIcon } from "../icons";
import { askConfirm } from "../dialogService";
import { Section, SectionHead, DidList, DidRow, DidHead, DidLabel, DidNum, Select, AddGrid, Input, CheckboxRow, FooterRow, Btn, IconBtn, Err } from "./DidManagerModal.styles";

type Profile = { username: string; displayName: string };

// ── Helpers ──────────────────────────────────────────────────────

function serializeAssignment(a: DidAssignment): string {
  if (a.kind === "user") return `user:${a.username}`;
  return a.kind;
}
function parseAssignment(raw: string): DidAssignment {
  if (raw === "frontdesk") return { kind: "frontdesk" };
  if (raw === "unassigned") return { kind: "unassigned" };
  if (raw.startsWith("user:")) return { kind: "user", username: raw.slice(5) };
  return { kind: "frontdesk" };
}

// ── Component ────────────────────────────────────────────────────

export default function DidManagerModal(props: {
  onClose: () => void;
}) {
  const { onClose } = props;
  useEscapeToClose({ open: true, onClose });

  const [dids, setDids] = useState<Did[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [newPhone, setNewPhone] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newAssignment, setNewAssignment] = useState<DidAssignment>({ kind: "frontdesk" });
  const [provision, setProvision] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [didsRes, usersRes] = await Promise.all([
      fetch("/api/frontdesk/dids"),
      fetch("/api/users/profile"),
    ]);
    if (didsRes.ok) setDids((await didsRes.json()).dids ?? []);
    if (usersRes.ok) setProfiles((await usersRes.json()).profiles ?? []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateDid = async (id: string, patch: { label?: string; assignment?: DidAssignment }) => {
    const res = await fetch(`/api/frontdesk/dids/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const j = await res.json();
      setDids(prev => prev.map(d => (d.id === id && j.did ? j.did : d)));
    }
  };

  const releaseDid = async (id: string) => {
    if (!(await askConfirm({
      title: "Release this DID?",
      message: "This deactivates it locally (and on Telnyx if provisioned).",
      confirmLabel: "Release",
    }))) return;
    const res = await fetch(`/api/frontdesk/dids/${id}`, { method: "DELETE" });
    if (res.ok) {
      setDids(prev => prev.filter(d => d.id !== id));
    } else {
      const j = await res.json().catch(() => ({ error: `Delete failed (${res.status})` }));
      setError(j.error ?? "Delete failed");
    }
  };

  const createDid = async () => {
    if (!newPhone.trim()) { setError("Phone number required."); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/frontdesk/dids", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: newPhone.trim(),
          label: newLabel.trim(),
          assignment: newAssignment,
          provision,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: `Create failed (${res.status})` }));
        setError(j.error ?? "Create failed");
        return;
      }
      const j = await res.json();
      setDids(prev => [...prev, j.did]);
      setNewPhone("");
      setNewLabel("");
      setNewAssignment({ kind: "frontdesk" });
      setProvision(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" onClick={(e) => e.stopPropagation()} $maxWidth="40rem">
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.gold}>DID manager</ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose} title="Close">✕</CloseBtn>
        </ModalHeader>
        <ModalBody>
          <Section>
            <SectionHead>Active numbers</SectionHead>
            {dids.length === 0 ? (
              <div style={{ color: "var(--t-textGhost)", fontSize: "0.8125rem" }}>
                No DIDs registered yet.
              </div>
            ) : (
              <DidList>
                {dids.map(d => (
                  <DidRow key={d.id}>
                    <DidHead>
                      <DidLabel
                        defaultValue={d.label}
                        onBlur={(e) => {
                          if (e.target.value !== d.label) updateDid(d.id, { label: e.target.value });
                        }}
                      />
                      <DidNum>{d.e164}</DidNum>
                      <IconBtn title="Release" onClick={() => releaseDid(d.id)}>
                        <TrashIcon size={12} />
                      </IconBtn>
                    </DidHead>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", fontSize: "0.75rem", gridColumn: "1 / -1" }}>
                      <span style={{ color: "var(--t-textFaint)" }}>Routes to:</span>
                      <Select
                        value={serializeAssignment(d.assignment)}
                        onChange={(e) => updateDid(d.id, { assignment: parseAssignment(e.target.value) })}
                      >
                        <option value="frontdesk">Front desk (shift worker)</option>
                        <option value="unassigned">Unassigned (voicemail only)</option>
                        {profiles.map(p => (
                          <option key={p.username} value={`user:${p.username}`}>
                            {p.displayName} ({p.username})
                          </option>
                        ))}
                      </Select>
                      {d.telnyxId && <span style={{ color: "var(--t-textFaint)" }}>telnyx: {d.telnyxId}</span>}
                    </div>
                  </DidRow>
                ))}
              </DidList>
            )}
          </Section>

          <Section>
            <SectionHead>Add a number</SectionHead>
            <AddGrid>
              <Input
                placeholder="+1 555 123 4567"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                inputMode="tel"
              />
              <Input
                placeholder="Label (e.g. TGV Main)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <Select
                value={serializeAssignment(newAssignment)}
                onChange={(e) => setNewAssignment(parseAssignment(e.target.value))}
              >
                <option value="frontdesk">Front desk (shift worker)</option>
                <option value="unassigned">Unassigned</option>
                {profiles.map(p => (
                  <option key={p.username} value={`user:${p.username}`}>
                    {p.displayName}
                  </option>
                ))}
              </Select>
              <CheckboxRow>
                <input type="checkbox" checked={provision} onChange={(e) => setProvision(e.target.checked)} />
                Provision via Telnyx (orders a new number; otherwise registers an existing DID)
              </CheckboxRow>
            </AddGrid>
            {error && <Err>{error}</Err>}
          </Section>
        </ModalBody>
        <FooterRow>
          <Btn type="button" $variant="ghost" onClick={onClose} disabled={busy}>Close</Btn>
          <Btn type="button" $variant="primary" onClick={createDid} disabled={busy || !newPhone.trim()}>Add DID</Btn>
        </FooterRow>
      </ModalContainer>
    </ModalBackdrop>
  );
}
