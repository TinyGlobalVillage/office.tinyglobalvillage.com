"use client";

/**
 * Front Desk SMS Trash Modal — soft-deleted threads.
 *
 * Each entry shows the peer (E.164 or short code), the last message preview,
 * how long ago it was deleted, and how many days remain before the 30-day
 * auto-purge fires. Two actions per row:
 *   - Restore: move back to the active thread list.
 *   - Delete permanently: confirm via ConfirmModal, then DELETE the trash row.
 */

import { useCallback, useEffect, useState } from "react";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import {
  ModalBackdrop,
  ModalContainer,
  ModalHeader,
  ModalHeaderLeft,
  ModalTitle,
  ModalSubtitle,
  ModalBody,
  CloseBtn,
} from "../../styled";
import ConfirmModal from "./ConfirmModal";
import { Empty, List, Row, PeerLine, Preview, Meta, Pill, Actions, ActionBtn } from "./TrashModal.styles";

type TrashedThread = {
  peerE164: string;
  deletedAt: string;
  messageCount: number;
  expiresAt: string;
  lastMessage: { body: string; createdAt: string; direction: "inbound" | "outbound" } | null;
};

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function TrashModal({ open, onClose }: Props) {
  useEscapeToClose({ open, onClose });

  const [items, setItems] = useState<TrashedThread[]>([]);
  const [retentionDays, setRetentionDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState<TrashedThread | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/frontdesk/sms/trash");
      if (!res.ok) return;
      const j = await res.json();
      setItems(j.trashed ?? []);
      setRetentionDays(j.retentionDays ?? 30);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const restore = useCallback(
    async (peer: string) => {
      const res = await fetch(
        `/api/frontdesk/sms/trash/${encodeURIComponent(peer)}/restore`,
        { method: "POST" }
      );
      if (res.ok) await load();
    },
    [load]
  );

  const permanentDelete = useCallback(
    async (peer: string) => {
      const res = await fetch(`/api/frontdesk/sms/trash/${encodeURIComponent(peer)}`, {
        method: "DELETE",
      });
      if (res.ok) await load();
      setConfirming(null);
    },
    [load]
  );

  if (!open) return null;

  return (
    <>
      <ModalBackdrop onClick={onClose}>
        <ModalContainer $accent="pink" $maxWidth="38rem" onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <ModalHeaderLeft>
              <ModalTitle>🗑 SMS Trash</ModalTitle>
              <ModalSubtitle>
                Threads auto-delete {retentionDays} days after they're trashed.
              </ModalSubtitle>
            </ModalHeaderLeft>
            <CloseBtn onClick={onClose}>×</CloseBtn>
          </ModalHeader>
          <ModalBody>
            {loading && items.length === 0 ? (
              <Empty>Loading…</Empty>
            ) : items.length === 0 ? (
              <Empty>Trash is empty.</Empty>
            ) : (
              <List>
                {items.map((t) => (
                  <Row key={t.peerE164}>
                    <div>
                      <PeerLine>{t.peerE164}</PeerLine>
                      <Preview>
                        {t.lastMessage
                          ? `${t.lastMessage.direction === "outbound" ? "→ " : "← "}${t.lastMessage.body}`
                          : "(no preview)"}
                      </Preview>
                      <Meta>
                        <Pill>{t.messageCount} msg{t.messageCount === 1 ? "" : "s"}</Pill>
                        <Pill>deleted {timeAgo(t.deletedAt)}</Pill>
                        <Pill $tone={daysLeft(t.expiresAt) <= 3 ? "warn" : undefined}>
                          purges in {daysLeft(t.expiresAt)} day{daysLeft(t.expiresAt) === 1 ? "" : "s"}
                        </Pill>
                      </Meta>
                    </div>
                    <Actions>
                      <ActionBtn $variant="primary" onClick={() => restore(t.peerE164)}>
                        ↺ Restore
                      </ActionBtn>
                      <ActionBtn $variant="danger" onClick={() => setConfirming(t)}>
                        🗑 Delete forever
                      </ActionBtn>
                    </Actions>
                  </Row>
                ))}
              </List>
            )}
          </ModalBody>
        </ModalContainer>
      </ModalBackdrop>
      <ConfirmModal
        open={confirming !== null}
        title="Delete forever?"
        message={`Permanently delete the conversation with ${confirming?.peerE164 ?? ""}?`}
        detail={`${confirming?.messageCount ?? 0} message${confirming?.messageCount === 1 ? "" : "s"} will be removed. This cannot be undone.`}
        confirmLabel="Delete forever"
        cancelLabel="Cancel"
        intent="danger"
        onConfirm={() => (confirming ? permanentDelete(confirming.peerE164) : undefined)}
        onCancel={() => setConfirming(null)}
      />
    </>
  );
}

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.floor(ms / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

function daysLeft(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}
