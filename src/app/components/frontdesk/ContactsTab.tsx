"use client";

import { useCallback, useEffect, useState } from "react";
import type { Contact } from "@/lib/frontdesk/types";
import ContactCardModal from "./ContactCardModal";
import { PhoneIcon, ChatIcon, EditIcon, TrashIcon } from "../icons";
import { formatPhoneDisplay } from "@/lib/frontdesk/phoneFormat";
import { askConfirm } from "../dialogService";
import { setPendingDial, setPendingSms } from "@/lib/frontdesk/dialBus";
import { Wrap, Toolbar, Search, ScopeChip, AddBtn, List, Row, RowName, RowSub, StaffBadge, RowActions, IconBtn, DangerIconBtn, Empty } from "./ContactsTab.styles";

type Scope = "all" | "client" | "employee";

// ── Component ────────────────────────────────────────────────────

export default function ContactsTab() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [scope, setScope] = useState<Scope>("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ contact: Contact | null; mode: "view" | "edit" | "new" } | null>(null);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (scope !== "all") params.set("kind", scope);
    if (search.trim()) params.set("search", search.trim());
    try {
      const res = await fetch(`/api/frontdesk/contacts?${params.toString()}`);
      if (!res.ok) return;
      const j = await res.json();
      setContacts(j.contacts ?? []);
    } catch { /* ignore */ }
  }, [scope, search]);

  useEffect(() => {
    const id = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(id);
  }, [load, search]);

  const onSaved = (c: Contact) => {
    setContacts(prev => {
      const idx = prev.findIndex(x => x.id === c.id);
      if (idx < 0) return [c, ...prev];
      const next = prev.slice();
      next[idx] = c;
      return next;
    });
    setModal({ contact: c, mode: "view" });
  };

  const onDeleted = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const dialContact = (c: Contact, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!c.phone) return;
    // Buffer the intent — PhoneTab mounts AFTER the drawer switches tabs,
    // so the CustomEvent alone is lost. autoDial: the contact Call button
    // places the call immediately once the softphone is ready.
    setPendingDial({ to: c.phone, autoDial: true });
    window.dispatchEvent(new CustomEvent("frontdesk-dial-prefill", { detail: { to: c.phone, autoDial: true } }));
  };

  const smsContact = (c: Contact, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!c.phone) return;
    setPendingSms({ peer: c.phone });
    window.dispatchEvent(new CustomEvent("frontdesk-sms-open", { detail: { peer: c.phone } }));
  };

  return (
    <Wrap>
      <Toolbar>
        <ScopeChip $active={scope === "all"} onClick={() => setScope("all")}>All</ScopeChip>
        <ScopeChip $active={scope === "client"} onClick={() => setScope("client")}>Clients</ScopeChip>
        <ScopeChip $active={scope === "employee"} onClick={() => setScope("employee")}>Employees</ScopeChip>
        <Search
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, company, phone…"
        />
        <AddBtn onClick={() => setModal({ contact: null, mode: "new" })}>+ Add</AddBtn>
      </Toolbar>

      {contacts.length === 0 ? (
        <Empty>{search ? "No matches." : "No contacts yet."}</Empty>
      ) : (
        <List>
          {contacts.map(c => (
            <Row key={c.id} onClick={() => setModal({ contact: c, mode: "view" })}>
              <RowName>
                {c.kind === "employee" && <StaffBadge>Staff</StaffBadge>}
                {/* Auto-stubs are named by their raw number — show it formatted. */}
                {c.name === c.phone ? (formatPhoneDisplay(c.name) || c.name) : c.name}
              </RowName>
              <RowActions>
                <IconBtn title="Call" onClick={(e) => dialContact(c, e)} disabled={!c.phone}>
                  <PhoneIcon size={12} />
                </IconBtn>
                <IconBtn title="SMS" onClick={(e) => smsContact(c, e)} disabled={!c.phone}>
                  <ChatIcon size={12} />
                </IconBtn>
                <IconBtn title="Edit" onClick={(e) => { e.stopPropagation(); setModal({ contact: c, mode: "edit" }); }}>
                  <EditIcon size={12} />
                </IconBtn>
                <DangerIconBtn
                  title="Delete"
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (!(await askConfirm({
                      title: "Delete contact?",
                      message: `Delete ${c.name}?`,
                      confirmLabel: "Delete",
                    }))) return;
                    await fetch(`/api/frontdesk/contacts/${c.id}`, { method: "DELETE" });
                    onDeleted(c.id);
                  }}
                >
                  <TrashIcon size={12} />
                </DangerIconBtn>
              </RowActions>
              <RowSub>
                {c.company && <span>{c.company}</span>}
                {c.phone && <span>{formatPhoneDisplay(c.phone) || c.phone}</span>}
                {c.email && <span>{c.email}</span>}
              </RowSub>
            </Row>
          ))}
        </List>
      )}

      {modal && (
        <ContactCardModal
          contact={modal.contact}
          mode={modal.mode}
          defaultKind={scope === "employee" ? "employee" : "client"}
          onClose={() => setModal(null)}
          onSaved={onSaved}
          onDeleted={onDeleted}
        />
      )}
    </Wrap>
  );
}
