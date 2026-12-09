"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { colors } from "@/app/theme";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalBody,
} from "@/app/styled";
import NeonX from "./NeonX";
import AddmToggle from "@tgv/module-component-library/components/ui/AddmToggle";
import { askConfirm } from "./dialogService";
import { Stack, AddmHeader, AddmLabel, AddmCount, AddmBody, FieldRow, FieldLabel, FieldSub, TextInput, NumberInput, MemberList, MemberItem, MemberName, InlineBtn, Empty, Err } from "./SessionSettingsModal.styles";

type Session = {
  id: string;
  kind: "lounge" | "study" | "pair" | "user";
  name: string;
  createdBy: string | null;
  createdAt: string;
  cap: number | null;
  memberIds: string[];
  admins: string[];
  banned: string[];
  invisible: string[];
  updatedAt: string;
};

type Profile = {
  username: string;
  displayName: string;
  role?: "admin" | "employee";
};

export type SessionSettingsModalProps = {
  sessionId: string;
  onClose: () => void;
  onSessionChanged: (session: Session | null) => void;
};

function AddmSection({ label, count, defaultOpen, children }: {
  label: string;
  count?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen ?? true);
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

// ── Component ────────────────────────────────────────────────────────────────

function isExec(username: string): boolean {
  return username === "admin" || username === "marmar";
}

export default function SessionSettingsModal({
  sessionId,
  onClose,
  onSessionChanged,
}: SessionSettingsModalProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<string>("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [nameDraft, setNameDraft] = useState("");
  const [capDraft, setCapDraft] = useState<number | "">("");
  const [banDraft, setBanDraft] = useState("");
  const [invDraft, setInvDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, profRes, sessRes] = await Promise.all([
        fetch("/api/users/me").then(r => r.ok ? r.json() : null).catch(() => null),
        fetch("/api/users/profile").then(r => r.ok ? r.json() : { profiles: [] }).catch(() => ({ profiles: [] })),
        fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null),
      ]);
      const myUsername = meRes?.username ?? meRes?.user?.username ?? "";
      setMe(myUsername);
      setProfiles(Array.isArray(profRes?.profiles) ? profRes.profiles : []);
      const s = (sessRes as { session?: Session } | null)?.session ?? null;
      setSession(s);
      if (s) {
        setNameDraft(s.name);
        setCapDraft(s.cap ?? "");
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load session");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => { load(); }, [load]);

  useEscapeToClose({ open: true, onClose });

  const viewerIsAdmin =
    !!session && (isExec(me) || session.admins.includes(me));

  const patch = useCallback(async (op: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(op),
      });
      const data = await res.json().catch(() => null) as { session?: Session | null; error?: string } | null;
      if (!res.ok) {
        setError(data?.error ?? `Error ${res.status}`);
        return;
      }
      setError(null);
      const next = data?.session ?? null;
      if (next) setSession(next);
      onSessionChanged(next);
      if (!next) onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    }
  }, [sessionId, onSessionChanged, onClose]);

  if (loading) {
    return (
      <ModalBackdrop onClick={onClose}>
        <ModalContainer $accent="pink" $maxWidth="32rem" onClick={e => e.stopPropagation()}>
          <ModalHeader>
            <ModalHeaderLeft><ModalTitle>Session settings</ModalTitle></ModalHeaderLeft>
            <NeonX accent="pink" onClick={onClose} />
          </ModalHeader>
          <ModalBody>
            <Empty>Loading session…</Empty>
          </ModalBody>
        </ModalContainer>
      </ModalBackdrop>
    );
  }

  if (!session) {
    return (
      <ModalBackdrop onClick={onClose}>
        <ModalContainer $accent="pink" $maxWidth="32rem" onClick={e => e.stopPropagation()}>
          <ModalHeader>
            <ModalHeaderLeft><ModalTitle>Session not found</ModalTitle></ModalHeaderLeft>
            <NeonX accent="pink" onClick={onClose} />
          </ModalHeader>
          <ModalBody>
            <Empty>This session no longer exists.</Empty>
          </ModalBody>
        </ModalContainer>
      </ModalBackdrop>
    );
  }

  const displayFor = (username: string) =>
    profiles.find(p => p.username === username)?.displayName ?? username;

  return (
    <ModalBackdrop onClick={onClose}>
      <ModalContainer $accent="pink" $maxWidth="32rem" onClick={e => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <ModalTitle>{session.name} · settings</ModalTitle>
          </ModalHeaderLeft>
          <NeonX accent="pink" onClick={onClose} />
        </ModalHeader>
        <ModalBody>
          <Stack>
            {error && <Err>✕ {error}</Err>}

            <AddmSection label="General" defaultOpen>
              <FieldRow>
                <div>
                  <FieldLabel>Name</FieldLabel>
                  <FieldSub>Visible to all members</FieldSub>
                </div>
                {viewerIsAdmin ? (
                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    <TextInput
                      value={nameDraft}
                      onChange={e => setNameDraft(e.target.value)}
                      maxLength={60}
                    />
                    <InlineBtn
                      $variant="primary"
                      onClick={() => patch({ op: "rename", name: nameDraft })}
                      disabled={!nameDraft.trim() || nameDraft === session.name}
                    >Save</InlineBtn>
                  </div>
                ) : (
                  <FieldLabel>{session.name}</FieldLabel>
                )}
              </FieldRow>

              {session.kind === "pair" && (
                <FieldRow>
                  <div>
                    <FieldLabel>Member cap</FieldLabel>
                    <FieldSub>Admins can exceed the cap to observe</FieldSub>
                  </div>
                  {viewerIsAdmin ? (
                    <div style={{ display: "flex", gap: "0.375rem" }}>
                      <NumberInput
                        value={capDraft}
                        min={2}
                        max={50}
                        onChange={e => {
                          const v = e.target.value;
                          setCapDraft(v === "" ? "" : Number(v));
                        }}
                      />
                      <InlineBtn
                        $variant="primary"
                        onClick={() => patch({ op: "setCap", cap: capDraft === "" ? null : capDraft })}
                        disabled={capDraft === session.cap}
                      >Save</InlineBtn>
                    </div>
                  ) : (
                    <FieldLabel>{session.cap ?? "no limit"}</FieldLabel>
                  )}
                </FieldRow>
              )}
            </AddmSection>

            <AddmSection label="Members" count={session.memberIds.length} defaultOpen>
              {session.memberIds.length === 0 ? (
                <Empty>No one is in this room.</Empty>
              ) : (
                <MemberList>
                  {session.memberIds.map(uid => (
                    <MemberItem key={uid}>
                      <MemberName>
                        {displayFor(uid)}
                        {session.admins.includes(uid) && (
                          <span style={{ color: colors.pink, marginLeft: "0.375rem", fontSize: "0.6875rem" }}>
                            admin
                          </span>
                        )}
                        {session.invisible.includes(uid) && viewerIsAdmin && (
                          <span style={{ color: colors.violet, marginLeft: "0.375rem", fontSize: "0.6875rem" }}>
                            invisible
                          </span>
                        )}
                      </MemberName>
                      {viewerIsAdmin && uid !== me && (
                        <InlineBtn
                          $variant="danger"
                          onClick={() => patch({ op: "ban", user: uid })}
                        >Ban</InlineBtn>
                      )}
                    </MemberItem>
                  ))}
                </MemberList>
              )}
            </AddmSection>

            {viewerIsAdmin && (
              <AddmSection label="Admin controls" defaultOpen={false}>
                <FieldRow>
                  <div>
                    <FieldLabel>Add invisible member</FieldLabel>
                    <FieldSub>Joins without appearing in the member list</FieldSub>
                  </div>
                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    <TextInput
                      placeholder="username"
                      value={invDraft}
                      onChange={e => setInvDraft(e.target.value)}
                    />
                    <InlineBtn
                      $variant="primary"
                      onClick={() => {
                        const u = invDraft.trim();
                        if (!u) return;
                        patch({ op: "addInvisible", user: u });
                        setInvDraft("");
                      }}
                      disabled={!invDraft.trim()}
                    >Add</InlineBtn>
                  </div>
                </FieldRow>

                {session.invisible.length > 0 && (
                  <MemberList>
                    {session.invisible.map(uid => (
                      <MemberItem key={`inv-${uid}`}>
                        <MemberName>{displayFor(uid)} <span style={{ color: colors.violet, fontSize: "0.6875rem" }}>invisible</span></MemberName>
                        <InlineBtn
                          onClick={() => patch({ op: "removeInvisible", user: uid })}
                        >Remove</InlineBtn>
                      </MemberItem>
                    ))}
                  </MemberList>
                )}

                <FieldRow>
                  <div>
                    <FieldLabel>Ban list</FieldLabel>
                    <FieldSub>Banned users cannot get a room token</FieldSub>
                  </div>
                  <div style={{ display: "flex", gap: "0.375rem" }}>
                    <TextInput
                      placeholder="username"
                      value={banDraft}
                      onChange={e => setBanDraft(e.target.value)}
                    />
                    <InlineBtn
                      $variant="danger"
                      onClick={() => {
                        const u = banDraft.trim();
                        if (!u) return;
                        patch({ op: "ban", user: u });
                        setBanDraft("");
                      }}
                      disabled={!banDraft.trim()}
                    >Ban</InlineBtn>
                  </div>
                </FieldRow>

                {session.banned.length > 0 && (
                  <MemberList>
                    {session.banned.map(uid => (
                      <MemberItem key={`ban-${uid}`}>
                        <MemberName>{displayFor(uid)}</MemberName>
                        <InlineBtn
                          onClick={() => patch({ op: "unban", user: uid })}
                        >Unban</InlineBtn>
                      </MemberItem>
                    ))}
                  </MemberList>
                )}

                <FieldRow>
                  <div>
                    <FieldLabel>Force-end session</FieldLabel>
                    <FieldSub>
                      {session.kind === "user"
                        ? "Kicks everyone and deletes this room."
                        : "Kicks everyone. Room persists."}
                    </FieldSub>
                  </div>
                  <InlineBtn
                    $variant="danger"
                    onClick={async () => {
                      if (!(await askConfirm({
                        title: "Force-end session?",
                        message: `Force-end "${session.name}"?`,
                        confirmLabel: "Force-end",
                      }))) return;
                      patch({ op: "forceEnd" });
                    }}
                  >Force end</InlineBtn>
                </FieldRow>
              </AddmSection>
            )}
          </Stack>
        </ModalBody>
      </ModalContainer>
    </ModalBackdrop>
  );
}
