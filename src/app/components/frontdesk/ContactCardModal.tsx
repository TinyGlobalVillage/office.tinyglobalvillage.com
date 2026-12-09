"use client";

import { useState, useEffect } from "react";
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
import type { Contact, ContactKind } from "@/lib/frontdesk/types";
import {
  formatPhoneInput,
  formatPhoneDisplay,
  nextRawFromDisplayEdit,
  stripPhoneFormatting,
} from "@/lib/frontdesk/phoneFormat";
import { askConfirm } from "../dialogService";
import { FieldGrid, FieldLabel, Input, Textarea, StaffCheckRow, StaffBadge, FooterRow, Btn } from "./ContactCardModal.styles";

// ── Types ────────────────────────────────────────────────────────

export type ContactDraft = {
  id?: string;
  kind: ContactKind;
  name: string;
  phone: string;
  email: string;
  company: string;
  notes: string;
};

function emptyDraft(kind: ContactKind = "client"): ContactDraft {
  return { kind, name: "", phone: "", email: "", company: "", notes: "" };
}

function fromContact(c: Contact): ContactDraft {
  return {
    id: c.id,
    kind: c.kind,
    name: c.name,
    phone: formatPhoneDisplay(c.phone),
    email: c.email ?? "",
    company: c.company ?? "",
    notes: c.notes,
  };
}

// ── Component ────────────────────────────────────────────────────

export default function ContactCardModal(props: {
  contact: Contact | null;
  mode: "view" | "edit" | "new";
  /** Pre-selected kind for a NEW contact (e.g. Employees tab → "employee"). */
  defaultKind?: ContactKind;
  onClose: () => void;
  onSaved: (contact: Contact) => void;
  onDeleted?: (id: string) => void;
}) {
  const { contact, mode, defaultKind, onClose, onSaved, onDeleted } = props;
  useEscapeToClose({ open: true, onClose });

  const [draft, setDraft] = useState<ContactDraft>(() => emptyDraft(defaultKind));
  const [editing, setEditing] = useState(mode !== "view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(contact ? fromContact(contact) : emptyDraft(defaultKind));
    setEditing(mode !== "view");
    setError(null);
  }, [contact, mode, defaultKind]);

  const save = async () => {
    if (!draft.name.trim()) { setError("Name is required."); return; }
    setBusy(true);
    setError(null);
    try {
      const url = draft.id ? `/api/frontdesk/contacts/${draft.id}` : "/api/frontdesk/contacts";
      const method = draft.id ? "PATCH" : "POST";
      const payload = { ...draft };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: `Save failed (${res.status})` }));
        setError(j.error ?? "Save failed");
        return;
      }
      const j = await res.json();
      onSaved(j.contact);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!draft.id) return;
    if (!(await askConfirm({
      title: "Delete contact?",
      message: `Delete ${draft.name}?`,
      detail: "This cannot be undone.",
      confirmLabel: "Delete",
    }))) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/frontdesk/contacts/${draft.id}`, { method: "DELETE" });
      if (res.ok) {
        onDeleted?.(draft.id);
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  const readOnly = !editing;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" onClick={(e) => e.stopPropagation()} $maxWidth="34rem">
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.gold}>
              {mode === "new" ? "New contact" : editing ? "Edit contact" : draft.name || "Contact"}
            </ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose} title="Close">✕</CloseBtn>
        </ModalHeader>

        <ModalBody>
          <div style={{ marginBottom: "0.9rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {readOnly ? (
              draft.kind === "employee" && <StaffBadge>Staff</StaffBadge>
            ) : (
              <StaffCheckRow $disabled={readOnly}>
                <input
                  type="checkbox"
                  checked={draft.kind === "employee"}
                  disabled={readOnly}
                  onChange={(e) =>
                    setDraft(d => ({ ...d, kind: e.target.checked ? "employee" : "client" }))
                  }
                />
                Staff member
              </StaffCheckRow>
            )}
          </div>

          <FieldGrid>
            <FieldLabel>
              Name
              <Input
                value={draft.name}
                readOnly={readOnly}
                onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))}
              />
            </FieldLabel>
            <FieldLabel>
              Phone
              <Input
                value={draft.phone}
                readOnly={readOnly}
                inputMode="tel"
                placeholder="(555) 555-5555"
                onChange={(e) =>
                  setDraft(d => ({
                    ...d,
                    phone: formatPhoneInput(
                      nextRawFromDisplayEdit(stripPhoneFormatting(d.phone), e.target.value),
                    ),
                  }))
                }
              />
            </FieldLabel>
            <FieldLabel>
              Email
              <Input
                value={draft.email}
                readOnly={readOnly}
                inputMode="email"
                onChange={(e) => setDraft(d => ({ ...d, email: e.target.value }))}
              />
            </FieldLabel>
            <FieldLabel>
              Company
              <Input
                value={draft.company}
                readOnly={readOnly}
                onChange={(e) => setDraft(d => ({ ...d, company: e.target.value }))}
              />
            </FieldLabel>
          </FieldGrid>

          <FieldLabel style={{ marginTop: "0.85rem" }}>
            Notes
            <Textarea
              value={draft.notes}
              readOnly={readOnly}
              onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))}
            />
          </FieldLabel>

          {error && <div style={{ marginTop: "0.75rem", color: colors.pink, fontSize: "0.8125rem" }}>{error}</div>}
        </ModalBody>

        <FooterRow>
          <div>
            {draft.id && editing && (
              <Btn type="button" $variant="danger" onClick={remove} disabled={busy}>Delete</Btn>
            )}
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Btn type="button" $variant="ghost" onClick={onClose} disabled={busy}>Cancel</Btn>
            {!editing ? (
              <Btn type="button" $variant="primary" onClick={() => setEditing(true)}>Edit</Btn>
            ) : (
              <Btn type="button" $variant="primary" onClick={save} disabled={busy}>Save</Btn>
            )}
          </div>
        </FooterRow>
      </ModalContainer>
    </ModalBackdrop>
  );
}
