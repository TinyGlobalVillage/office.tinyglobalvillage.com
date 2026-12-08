"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { UserAvatar } from "./UserAvatar";
import type { MemberProfile } from "./ChatSettingsModal";
import { CancelIcon, TrashIcon } from "./icons";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { Overlay, Modal, Header, Title, CloseBtn, Body, Section, Label, Input, InlineRow, GhostBtn, PrimaryBtn, DangerBtn, VisRow, VisCard, VisName, VisNote, MemberList, MemberRow, RowName, RowBadge, RowSpacer, AddRow, Select, Footer, ErrorMsg, Hint, AddmHeader, AddmLabel, AddmCount, AddmBody, BannedList, BannedRow } from "./GroupAdminModal.styles";

type Visibility = "open" | "restricted" | "invisible";

export type GroupForAdmin = {
  id: string;
  name: string;
  createdBy: string;
  memberIds: string[];
  admins: string[];
  visibility?: Visibility;
  banned?: string[];
  invisible?: string[];
};

function AddmSection({ label, count, defaultOpen, children }: {
  label: string;
  count?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  return (
    <div>
      <AddmHeader $open={open} onClick={() => setOpen(v => !v)} aria-expanded={open}>
        <AddmLabel>{label}</AddmLabel>
        {typeof count === "number" && <AddmCount>{count}</AddmCount>}
        <AddmToggle open={open} />
      </AddmHeader>
      <AddmBody $open={open}>{children}</AddmBody>
    </div>
  );
}

type Props = {
  group: GroupForAdmin;
  profiles: MemberProfile[];
  currentUser: string;
  onClose: () => void;
  onChanged: () => void;
  onDeleted: () => void;
};

export default function GroupAdminModal({ group, profiles, currentUser, onClose, onChanged, onDeleted }: Props) {
  useEscapeToClose({ open: true, onClose });

  const [name, setName] = useState(group.name);
  const [visibility, setVisibility] = useState<Visibility>(group.visibility ?? "open");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [addSelect, setAddSelect] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isAdmin = group.admins.includes(currentUser);
  const isCreator = group.createdBy === currentUser;

  const memberProfiles = useMemo(
    () => group.memberIds.map((u) => profiles.find((p) => p.username === u) ?? {
      username: u, displayName: u, accentColor: "#888",
    } as MemberProfile),
    [group.memberIds, profiles]
  );

  const nonMembers = useMemo(
    () => profiles.filter((p) => p.username !== currentUser && !group.memberIds.includes(p.username)),
    [profiles, group.memberIds, currentUser]
  );

  async function patch(op: string, extra: Record<string, unknown> = {}) {
    if (!isAdmin) { setError("Admins only"); return false; }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat/group/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: group.id, patch: { op, ...extra } }),
      });
      const data = await res.json().catch(() => ({} as Record<string, unknown>));
      if (!res.ok) {
        const errField = (data as { error?: string }).error;
        setError(errField ?? `HTTP ${res.status}`);
        return false;
      }
      onChanged();
      return true;
    } catch (e) {
      const msg = e instanceof Error ? (e as Error).message : String(e);
      setError(msg);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const saveRename = async () => {
    if (name.trim() && name.trim() !== group.name) {
      await patch("rename", { value: name.trim() });
    }
  };

  const saveVisibility = async (v: Visibility) => {
    setVisibility(v);
    await patch("setVisibility", { value: v });
  };

  const addMember = async () => {
    if (!addSelect) return;
    const ok = await patch("addMembers", { usernames: [addSelect] });
    if (ok) setAddSelect("");
  };

  const removeMember = async (u: string) => {
    await patch("removeMembers", { usernames: [u] });
  };

  const promote = async (u: string) => {
    await patch("promote", { username: u });
  };

  const demote = async (u: string) => {
    await patch("demote", { username: u });
  };

  const leave = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/chat/group/join?groupId=${encodeURIComponent(group.id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({} as Record<string, unknown>));
      if (!res.ok) {
        const errField = (data as { error?: string }).error;
        setError(errField ?? `HTTP ${res.status}`);
        return;
      }
      onChanged();
      onClose();
    } catch (e) {
      const msg = e instanceof Error ? (e as Error).message : String(e);
      setError(msg);
    } finally {
      setBusy(false);
    }
  };

  const deleteGroup = async () => {
    const ok = await patch("deleteGroup");
    if (ok) { onDeleted(); onClose(); }
  };

  const banMember = async (u: string) => { await patch("ban", { username: u }); };
  const unbanMember = async (u: string) => { await patch("unban", { username: u }); };
  const toggleInvisible = async (u: string, on: boolean) => {
    await patch(on ? "addInvisible" : "removeInvisible", { username: u });
  };

  const invisibleSet = new Set(group.invisible ?? []);
  const bannedList = group.banned ?? [];

  return (
    <Overlay onMouseDown={onClose}>
      <Modal onMouseDown={(e) => e.stopPropagation()}>
        <Header>
          <Title>Manage · {group.name}</Title>
          <CloseBtn onClick={onClose} title="Close"><CancelIcon size={14} /></CloseBtn>
        </Header>
        <Body>
          {isAdmin ? (
            <>
              <Section>
                <Label>Name</Label>
                <InlineRow>
                  <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
                  <PrimaryBtn onClick={saveRename} disabled={busy || !name.trim() || name.trim() === group.name}>
                    Save
                  </PrimaryBtn>
                </InlineRow>
              </Section>

              <Section>
                <Label>Visibility</Label>
                <VisRow>
                  <VisCard $active={visibility === "open"} onClick={() => saveVisibility("open")}>
                    <VisName>Open</VisName>
                    <VisNote>Anyone can see &amp; join</VisNote>
                  </VisCard>
                  <VisCard $active={visibility === "restricted"} onClick={() => saveVisibility("restricted")}>
                    <VisName>Restricted</VisName>
                    <VisNote>Visible, invite to join</VisNote>
                  </VisCard>
                  <VisCard $active={visibility === "invisible"} onClick={() => saveVisibility("invisible")}>
                    <VisName>Invisible</VisName>
                    <VisNote>Only members see</VisNote>
                  </VisCard>
                </VisRow>
              </Section>

              <Section>
                <Label>Members ({memberProfiles.length})</Label>
                <MemberList>
                  {memberProfiles.map((p) => {
                    const isMemberCreator = p.username === group.createdBy;
                    const isMemberAdmin = group.admins.includes(p.username);
                    return (
                      <MemberRow key={p.username}>
                        <UserAvatar profile={p} size={22} />
                        <RowName>{p.displayName}</RowName>
                        {isMemberCreator && <RowBadge $kind="creator">Creator</RowBadge>}
                        {!isMemberCreator && isMemberAdmin && <RowBadge $kind="admin">Admin</RowBadge>}
                        <RowSpacer />
                        {!isMemberCreator && !isMemberAdmin && (
                          <GhostBtn onClick={() => promote(p.username)} disabled={busy}>Promote</GhostBtn>
                        )}
                        {!isMemberCreator && isMemberAdmin && (
                          <GhostBtn onClick={() => demote(p.username)} disabled={busy}>Demote</GhostBtn>
                        )}
                        {!isMemberCreator && (
                          <GhostBtn onClick={() => removeMember(p.username)} disabled={busy}>
                            <TrashIcon size={12} />
                          </GhostBtn>
                        )}
                      </MemberRow>
                    );
                  })}
                </MemberList>
                {nonMembers.length > 0 && (
                  <AddRow>
                    <Select value={addSelect} onChange={(e) => setAddSelect(e.target.value)}>
                      <option value="">Add member…</option>
                      {nonMembers.map((p) => (
                        <option key={p.username} value={p.username}>{p.displayName}</option>
                      ))}
                    </Select>
                    <PrimaryBtn onClick={addMember} disabled={busy || !addSelect}>Add</PrimaryBtn>
                  </AddRow>
                )}
              </Section>

              <AddmSection label="Admin Controls" count={invisibleSet.size + bannedList.length}>
                <Section>
                  <Label>Invisible members</Label>
                  <Hint>
                    Invisible members are hidden from non-admins. They can still post — admins see them here.
                  </Hint>
                  <MemberList>
                    {memberProfiles
                      .filter((p) => p.username !== group.createdBy)
                      .map((p) => {
                        const on = invisibleSet.has(p.username);
                        return (
                          <MemberRow key={p.username}>
                            <UserAvatar profile={p} size={22} />
                            <RowName>{p.displayName}</RowName>
                            <RowSpacer />
                            <GhostBtn
                              onClick={() => toggleInvisible(p.username, !on)}
                              disabled={busy}
                            >
                              {on ? "Reveal" : "Hide"}
                            </GhostBtn>
                            <GhostBtn
                              onClick={() => banMember(p.username)}
                              disabled={busy}
                              title="Ban from group"
                            >
                              Ban
                            </GhostBtn>
                          </MemberRow>
                        );
                      })}
                  </MemberList>
                </Section>

                <Section>
                  <Label>Banned ({bannedList.length})</Label>
                  {bannedList.length === 0 ? (
                    <Hint>Nobody is banned.</Hint>
                  ) : (
                    <BannedList>
                      {bannedList.map((u) => {
                        const p = profiles.find((x) => x.username === u);
                        return (
                          <BannedRow key={u}>
                            {p && <UserAvatar profile={p} size={20} />}
                            <RowName>{p?.displayName ?? u}</RowName>
                            <RowSpacer />
                            <GhostBtn onClick={() => unbanMember(u)} disabled={busy}>
                              Unban
                            </GhostBtn>
                          </BannedRow>
                        );
                      })}
                    </BannedList>
                  )}
                </Section>
              </AddmSection>
            </>
          ) : (
            <Hint>You&apos;re a member of this group. Only admins can modify settings.</Hint>
          )}

          {error && <ErrorMsg>{error}</ErrorMsg>}
        </Body>
        <Footer>
          <div>
            {isCreator && isAdmin && (
              confirmDelete ? (
                <InlineRow>
                  <Hint>Delete this group permanently?</Hint>
                  <DangerBtn onClick={deleteGroup} disabled={busy}>Yes, delete</DangerBtn>
                  <GhostBtn onClick={() => setConfirmDelete(false)} disabled={busy}>Cancel</GhostBtn>
                </InlineRow>
              ) : (
                <DangerBtn onClick={() => setConfirmDelete(true)} disabled={busy}>Delete group</DangerBtn>
              )
            )}
            {!isCreator && (
              <DangerBtn onClick={leave} disabled={busy}>Leave group</DangerBtn>
            )}
          </div>
          <GhostBtn onClick={onClose}>Done</GhostBtn>
        </Footer>
      </Modal>
    </Overlay>
  );
}
