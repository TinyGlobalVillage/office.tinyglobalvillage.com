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
import type { ShiftAssignment } from "@/lib/frontdesk/types";
import { FooterRow, Btn, UserList, UserRow, UnassignRow, CurrentLine } from "./ShiftWorkerModal.styles";

type Profile = { username: string; displayName: string; role?: "admin" | "employee" };

export default function ShiftWorkerModal(props: {
  onClose: () => void;
  onSaved?: (shift: ShiftAssignment) => void;
}) {
  const { onClose, onSaved } = props;
  useEscapeToClose({ open: true, onClose });

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [current, setCurrent] = useState<ShiftAssignment | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [usersRes, shiftRes] = await Promise.all([
      fetch("/api/users/profile"),
      fetch("/api/frontdesk/shift"),
    ]);
    if (usersRes.ok) {
      const j = await usersRes.json();
      setProfiles(j.profiles ?? []);
    }
    if (shiftRes.ok) {
      const j = await shiftRes.json();
      setCurrent(j.shift ?? null);
      setSelected(j.shift?.username ?? null);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/frontdesk/shift", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: selected }),
      });
      if (res.ok) {
        const j = await res.json();
        onSaved?.(j.shift);
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="gold" onClick={(e) => e.stopPropagation()} $maxWidth="28rem">
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle $color={colors.gold}>Today&apos;s shift worker</ModalTitle>
          </ModalHeaderLeft>
          <CloseBtn onClick={onClose} title="Close">✕</CloseBtn>
        </ModalHeader>
        <ModalBody>
          <CurrentLine>
            Current: <strong>{current?.username ?? "— (ring all online)"}</strong>
            {current?.updatedAt && (
              <>
                {" "}· set by {current.updatedBy} {new Date(current.updatedAt).toLocaleString()}
              </>
            )}
          </CurrentLine>
          <UserList>
            <UnassignRow $active={selected === null} onClick={() => setSelected(null)}>
              <span>No assignment (ring all online)</span>
              {selected === null && <span>✓</span>}
            </UnassignRow>
            {profiles.map(p => (
              <UserRow
                key={p.username}
                $active={selected === p.username}
                onClick={() => setSelected(p.username)}
              >
                <span>{p.displayName} <small style={{ color: "var(--t-textFaint)" }}>({p.username})</small></span>
                {selected === p.username && <span>✓</span>}
              </UserRow>
            ))}
          </UserList>
        </ModalBody>
        <FooterRow>
          <Btn type="button" $variant="ghost" onClick={onClose} disabled={saving}>Cancel</Btn>
          <Btn type="button" $variant="primary" onClick={save} disabled={saving}>Save</Btn>
        </FooterRow>
      </ModalContainer>
    </ModalBackdrop>
  );
}
