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
import type { Did, DidAssignment, ShiftAssignment } from "@/lib/frontdesk/types";
import { TrashIcon } from "../icons";
import NeonLineDDM from "./NeonLineDDM";
import VoicemailSection from "./VoicemailSection";
import RingtoneSection from "./RingtoneSection";
import TrashModal from "./TrashModal";
import { askConfirm } from "../dialogService";
import WhatsappRelayReadmeModal from "./WhatsappRelayReadmeModal";
import SipKillswitchSection from "./SipKillswitchSection";
import { Section, SectionHead, SectionHint, UserList, UserRow, UnassignRow, DidList, DidRow, DidHead, DidLabel, DidNum, Select, AddGrid, Input, CheckboxRow, IconBtn, Btn, FlashHint } from "./SystemToolsModal.styles";

type Profile = { username: string; displayName: string; role?: "admin" | "employee" };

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

export default function SystemToolsModal(props: {
  onClose: () => void;
  onShiftSaved?: (shift: ShiftAssignment) => void;
  onDidsChanged?: () => void;
}) {
  const { onClose, onShiftSaved, onDidsChanged } = props;
  useEscapeToClose({ open: true, onClose });

  // Data
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [dids, setDids] = useState<Did[]>([]);
  const [shift, setShift] = useState<ShiftAssignment | null>(null);

  // Default-line selection
  const [defaultFlash, setDefaultFlash] = useState<string | null>(null);

  // Shift picker
  const [shiftSelected, setShiftSelected] = useState<string | null>(null);
  const [savingShift, setSavingShift] = useState(false);

  // DID add form
  const [newPhone, setNewPhone] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newAssignment, setNewAssignment] = useState<DidAssignment>({ kind: "frontdesk" });
  const [provision, setProvision] = useState(false);
  const [addBusy, setAddBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Trash
  const [trashOpen, setTrashOpen] = useState(false);
  const [trashCount, setTrashCount] = useState<number | null>(null);

  // Claude-via-WhatsApp reference modal
  const [whatsappRefOpen, setWhatsappRefOpen] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/frontdesk/sms/trash");
        if (res.ok) {
          const j = await res.json();
          setTrashCount(j.trashed?.length ?? 0);
        }
      } catch {
        /* ignore */
      }
    })();
  }, [trashOpen]);

  const load = useCallback(async () => {
    const [didsRes, usersRes, shiftRes] = await Promise.all([
      fetch("/api/frontdesk/dids"),
      fetch("/api/users/profile"),
      fetch("/api/frontdesk/shift"),
    ]);
    if (didsRes.ok) setDids((await didsRes.json()).dids ?? []);
    if (usersRes.ok) setProfiles((await usersRes.json()).profiles ?? []);
    if (shiftRes.ok) {
      const j = await shiftRes.json();
      setShift(j.shift ?? null);
      setShiftSelected(j.shift?.username ?? null);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const activeDids = dids.filter(d => !d.releasedAt);
  const currentDefault = activeDids.find(d => d.assignment.kind === "frontdesk") ?? activeDids[0] ?? null;

  // Select a new default: promote this DID to frontdesk, demote others.
  const setDefault = async (didId: string) => {
    setDefaultFlash(null);
    const toPromote = activeDids.find(d => d.id === didId);
    if (!toPromote) return;
    const toDemote = activeDids.filter(d => d.id !== didId && d.assignment.kind === "frontdesk");
    try {
      await Promise.all([
        ...toDemote.map(d => fetch(`/api/frontdesk/dids/${d.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignment: { kind: "unassigned" } }),
        })),
        fetch(`/api/frontdesk/dids/${didId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignment: { kind: "frontdesk" } }),
        }),
      ]);
      await load();
      onDidsChanged?.();
      setDefaultFlash(`Default set to ${toPromote.label} — ${toPromote.e164}`);
      setTimeout(() => setDefaultFlash(null), 3000);
    } catch {
      setDefaultFlash("Failed to update default line");
    }
  };

  const saveShift = async () => {
    setSavingShift(true);
    try {
      const res = await fetch("/api/frontdesk/shift", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: shiftSelected }),
      });
      if (res.ok) {
        const j = await res.json();
        setShift(j.shift);
        onShiftSaved?.(j.shift);
      }
    } finally {
      setSavingShift(false);
    }
  };

  const updateDid = async (id: string, patch: { label?: string; assignment?: DidAssignment }) => {
    const res = await fetch(`/api/frontdesk/dids/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const j = await res.json();
      setDids(prev => prev.map(d => (d.id === id && j.did ? j.did : d)));
      onDidsChanged?.();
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
      onDidsChanged?.();
    }
  };

  const createDid = async () => {
    if (!newPhone.trim()) { setAddError("Phone number required."); return; }
    setAddBusy(true);
    setAddError(null);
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
        setAddError(j.error ?? "Create failed");
        return;
      }
      const j = await res.json();
      setDids(prev => [...prev, j.did]);
      setNewPhone("");
      setNewLabel("");
      setNewAssignment({ kind: "frontdesk" });
      setProvision(false);
      onDidsChanged?.();
    } finally {
      setAddBusy(false);
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" onClick={(e) => e.stopPropagation()} $maxWidth="44rem">
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.gold}>Front Desk · System Tools</ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose} title="Close">✕</CloseBtn>
        </ModalHeader>
        <ModalBody>
          {/* ── Default outbound line ─────────────────────── */}
          <Section>
            <SectionHead>Default outbound line</SectionHead>
            <SectionHint>
              Selecting a number here makes it the default caller-ID and the inbound front-desk target. Changes apply instantly.
            </SectionHint>
            {activeDids.length === 0 ? (
              <div style={{ color: "var(--t-textGhost)", fontSize: "0.8125rem" }}>
                No DIDs yet — add one below.
              </div>
            ) : (
              <NeonLineDDM
                value={currentDefault?.id ?? null}
                onChange={(id) => setDefault(id)}
                title="Default outbound line"
                options={activeDids.map(d => ({
                  id: d.id,
                  label: d.label,
                  sublabel: d.e164,
                  meta: d.assignment.kind === "frontdesk" ? "★ current" : undefined,
                }))}
              />
            )}
            {defaultFlash && <FlashHint $ok={!defaultFlash.startsWith("Failed")}>{defaultFlash}</FlashHint>}
          </Section>

          {/* ── Shift worker ──────────────────────────────── */}
          <Section>
            <SectionHead>Today&apos;s shift worker</SectionHead>
            <SectionHint>
              Current: <strong>{shift?.username ?? "— (ring all online)"}</strong>
              {shift?.updatedAt && <> · set by {shift.updatedBy} {new Date(shift.updatedAt).toLocaleString()}</>}
            </SectionHint>
            <UserList>
              <UnassignRow $active={shiftSelected === null} onClick={() => setShiftSelected(null)}>
                <span>No assignment (ring all online)</span>
                {shiftSelected === null && <span>✓</span>}
              </UnassignRow>
              {profiles.map(p => (
                <UserRow
                  key={p.username}
                  $active={shiftSelected === p.username}
                  onClick={() => setShiftSelected(p.username)}
                >
                  <span>
                    {p.displayName}{" "}
                    <small style={{ color: "var(--t-textFaint)" }}>({p.username})</small>
                  </span>
                  {shiftSelected === p.username && <span>✓</span>}
                </UserRow>
              ))}
            </UserList>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.6rem" }}>
              <Btn type="button" $variant="primary" onClick={saveShift} disabled={savingShift}>
                {savingShift ? "Saving…" : "Save shift"}
              </Btn>
            </div>
          </Section>

          {/* ── DIDs manager ──────────────────────────────── */}
          <Section>
            <SectionHead>DIDs</SectionHead>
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
                    <div style={{
                      display: "flex", gap: "0.5rem", alignItems: "center",
                      fontSize: "0.75rem", gridColumn: "1 / -1",
                    }}>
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
                      {d.telnyxId && (
                        <span style={{ color: "var(--t-textFaint)" }}>telnyx: {d.telnyxId}</span>
                      )}
                    </div>
                  </DidRow>
                ))}
              </DidList>
            )}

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
                <input
                  type="checkbox"
                  checked={provision}
                  onChange={(e) => setProvision(e.target.checked)}
                />
                Provision via Telnyx (orders a new number)
              </CheckboxRow>
            </AddGrid>
            {addError && <FlashHint>{addError}</FlashHint>}
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.6rem" }}>
              <Btn
                type="button"
                $variant="primary"
                onClick={createDid}
                disabled={addBusy || !newPhone.trim()}
              >
                {addBusy ? "Adding…" : "Add DID"}
              </Btn>
            </div>
          </Section>

          <Section>
            <SectionHead>Voicemail</SectionHead>
            <SectionHint>
              Record the greeting callers hear and choose whether inbound calls
              ring the softphone first or go straight to voicemail.
            </SectionHint>
            <VoicemailSection />
          </Section>

          <Section>
            <SectionHead>Ringtone &amp; notifications</SectionHead>
            <SectionHint>
              Pick the audible ring and enable browser pop-up alerts when a
              call comes in.
            </SectionHint>
            <RingtoneSection />
          </Section>

          <Section>
            <SectionHead>SMS Trash</SectionHead>
            <SectionHint>
              Threads you delete are kept for 30 days before being purged
              automatically. Open the trash to restore or permanently delete.
            </SectionHint>
            <Btn $variant="ghost" onClick={() => setTrashOpen(true)} type="button">
              🗑 Open SMS Trash
              {trashCount !== null && trashCount > 0 ? ` (${trashCount})` : ""}
            </Btn>
          </Section>

          <Section>
            <SectionHead>SIP Trunk (Killswitch)</SectionHead>
            <SectionHint>
              Emergency lockdown for the SIP trunk. Engage if you spot a
              toll-fraud scanner attack, unexpected billing, or any time
              voice should be silenced fast. Restore re-enables only the
              Telnyx allowlist — no public exposure.
            </SectionHint>
            <SipKillswitchSection />
          </Section>

          <Section>
            <SectionHead>Claude-via-WhatsApp</SectionHead>
            <SectionHint>
              Quick reference for the Claude-via-WhatsApp agent: command
              grammar (#tag, #save, #cd, etc.), how the 24h session window
              affects cost, what tools the agent can use, and where to
              configure or disable it.
            </SectionHint>
            <Btn $variant="ghost" onClick={() => setWhatsappRefOpen(true)} type="button">
              📱 Open WhatsApp Reference
            </Btn>
          </Section>
        </ModalBody>
      </ModalContainer>
      <TrashModal open={trashOpen} onClose={() => setTrashOpen(false)} />
      <WhatsappRelayReadmeModal open={whatsappRefOpen} onClose={() => setWhatsappRefOpen(false)} />
    </ModalBackdrop>
  );
}
