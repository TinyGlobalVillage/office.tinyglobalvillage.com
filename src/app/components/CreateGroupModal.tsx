"use client";

import { useMemo, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { UserAvatar } from "./UserAvatar";
import type { MemberProfile } from "./ChatSettingsModal";
import { CancelIcon } from "./icons";
import { Overlay, Modal, Header, Title, CloseBtn, Body, Label, Input, VisRow, VisCard, VisName, VisNote, SearchInput, MemberList, MemberRow, RowName, RowUsername, SelectedStrip, Chip, ChipClose, Footer, GhostBtn, PrimaryBtn, Error } from "./CreateGroupModal.styles";

type Visibility = "open" | "restricted" | "invisible";

type Props = {
  profiles: MemberProfile[];
  currentUser: string;
  onClose: () => void;
  onCreated: (groupId: string) => void;
};

export default function CreateGroupModal({ profiles, currentUser, onClose, onCreated }: Props) {
  useEscapeToClose({ open: true, onClose });

  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<Visibility>("open");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const available = useMemo(
    () => profiles.filter((p) => p.username !== currentUser),
    [profiles, currentUser]
  );
  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return available;
    return available.filter((p) =>
      p.displayName.toLowerCase().includes(q) || p.username.toLowerCase().includes(q)
    );
  }, [available, query]);

  const toggleMember = (username: string) => {
    setSelected((prev) => prev.includes(username) ? prev.filter((u) => u !== username) : [...prev, username]);
  };

  const submit = async () => {
    setError("");
    if (!name.trim()) { setError("Name required."); return; }
    setSubmitting(true);
    try {
      const res = await fetch("/api/chat/group", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), memberIds: selected, visibility }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? `HTTP ${res.status}`); return; }
      onCreated(data.group.id);
      onClose();
    } catch (e) {
      const msg = e instanceof Error ? (e as Error).message : String(e);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Overlay onMouseDown={onClose}>
      <Modal onMouseDown={(e) => e.stopPropagation()}>
        <Header>
          <Title>New group chat</Title>
          <CloseBtn onClick={onClose} title="Close"><CancelIcon size={14} /></CloseBtn>
        </Header>
        <Body>
          <div>
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Launch War Room"
              maxLength={60}
              autoFocus
            />
          </div>

          <div>
            <Label>Visibility</Label>
            <VisRow>
              <VisCard $active={visibility === "open"} onClick={() => setVisibility("open")}>
                <VisName>Open</VisName>
                <VisNote>Anyone can see &amp; join</VisNote>
              </VisCard>
              <VisCard $active={visibility === "restricted"} onClick={() => setVisibility("restricted")}>
                <VisName>Restricted</VisName>
                <VisNote>Visible, invite to join</VisNote>
              </VisCard>
              <VisCard $active={visibility === "invisible"} onClick={() => setVisibility("invisible")}>
                <VisName>Invisible</VisName>
                <VisNote>Only members see</VisNote>
              </VisCard>
            </VisRow>
          </div>

          <div>
            <Label>Members ({selected.length})</Label>
            {selected.length > 0 && (
              <SelectedStrip style={{ margin: "0.3rem 0" }}>
                {selected.map((u) => {
                  const p = profiles.find((x) => x.username === u);
                  return (
                    <Chip key={u}>
                      {p?.displayName ?? u}
                      <ChipClose onClick={() => toggleMember(u)} title="Remove"><CancelIcon size={10} /></ChipClose>
                    </Chip>
                  );
                })}
              </SelectedStrip>
            )}
            <SearchInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search members…"
            />
            <MemberList>
              {filtered.length === 0 ? (
                <div style={{ fontSize: "0.75rem", color: "var(--t-textGhost)", padding: "0.4rem" }}>No matches.</div>
              ) : filtered.map((p) => {
                const isSel = selected.includes(p.username);
                return (
                  <MemberRow key={p.username} $selected={isSel} onClick={() => toggleMember(p.username)}>
                    <UserAvatar profile={p} size={22} />
                    <RowName>{p.displayName}</RowName>
                    <RowUsername>@{p.username}</RowUsername>
                  </MemberRow>
                );
              })}
            </MemberList>
          </div>

          {error && <Error>{error}</Error>}
        </Body>
        <Footer>
          <GhostBtn onClick={onClose}>Cancel</GhostBtn>
          <PrimaryBtn onClick={submit} disabled={submitting || !name.trim()}>
            {submitting ? "Creating…" : "Create group"}
          </PrimaryBtn>
        </Footer>
      </Modal>
    </Overlay>
  );
}
