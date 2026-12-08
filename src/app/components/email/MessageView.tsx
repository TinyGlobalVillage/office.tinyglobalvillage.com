"use client";

import { useEffect, useRef, useState } from "react";
import { colors } from "../../theme";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import NeonX from "../NeonX";
import { Root, CenteredMsg, LoadingLabel, EmptyWrap, EmptyIcon, EmptyText, HeaderPane, Subject, MetaBlock, MetaRow, MetaLabel, MetaValue, AttachmentRow, AttachmentChip, AttachmentSize, ActionBar, ReplyBtn, ActionsWrap, ActionsBtn, Chevron, ActionsDropdown, ActionDivider, ActionItem, ActionIcon, BodyPane, TextBody, TextPre, HtmlFrame, RawBackdrop, RawContainer, RawHeader, RawTitle, RawBody } from "./MessageView.styles";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EmailDetail = {
  id: string;
  subject: string | null;
  from: { name?: string; email: string }[];
  to: { name?: string; email: string }[];
  cc: { name?: string; email: string }[];
  receivedAt: string;
  preview: string;
  unread: boolean;
  flagged: boolean;
  hasAttachment: boolean;
  size: number;
  threadId: string;
  htmlBody: string | null;
  textBody: string | null;
  attachments: { name: string; type: string; size: number; blobId: string }[];
  replyTo: { name?: string; email: string }[];
  inReplyTo: string | null;
  messageId: string[];
};

type Props = {
  email: EmailDetail | null;
  loading: boolean;
  account: string;
  pinVerified: boolean;
  showCcBcc: boolean;
  onReply: (email: EmailDetail) => void;
  onReplyAll: (email: EmailDetail) => void;
  onForward: (email: EmailDetail) => void;
  onEditAsNew: (email: EmailDetail) => void;
  onSendCopy: (email: EmailDetail) => void;
  onAction: (id: string, action: "markRead" | "markUnread" | "flag" | "unflag" | "trash") => void;
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatAddress(addr: { name?: string; email: string }[] | null | undefined): string {
  if (!addr || !addr.length) return "(none)";
  return addr
    .map((a) => (a?.name ? `${a.name} <${a.email}>` : a?.email ?? ""))
    .filter(Boolean)
    .join(", ");
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/* ------------------------------------------------------------------ */
/*  RawMessageModal                                                    */
/* ------------------------------------------------------------------ */

function RawMessageModal({ email, onClose }: { email: EmailDetail; onClose: () => void }) {
  useEscapeToClose({ open: true, onClose });
  const raw = [
    `From:    ${formatAddress(email.from)}`,
    `To:      ${formatAddress(email.to)}`,
    email.cc.length ? `Cc:      ${formatAddress(email.cc)}` : null,
    `Date:    ${formatDate(email.receivedAt)}`,
    `Subject: ${email.subject ?? "(no subject)"}`,
    email.inReplyTo ? `In-Reply-To: ${email.inReplyTo}` : null,
    email.messageId.length ? `Message-ID: ${email.messageId[0]}` : null,
    ``,
    email.textBody ?? email.htmlBody ?? "(no body)",
  ]
    .filter((l) => l !== null)
    .join("\n");

  return (
    <RawBackdrop onClick={onClose}>
      <RawContainer onClick={(e) => e.stopPropagation()}>
        <RawHeader>
          <RawTitle>Raw Message</RawTitle>
          <NeonX accent="cyan" onClick={onClose} size="sm" title="Close raw view" />
        </RawHeader>
        <RawBody>{raw}</RawBody>
      </RawContainer>
    </RawBackdrop>
  );
}

/* ------------------------------------------------------------------ */
/*  MessageView                                                        */
/* ------------------------------------------------------------------ */

export default function MessageView({
  email,
  loading,
  showCcBcc,
  onReply,
  onReplyAll,
  onForward,
  onEditAsNew,
  onSendCopy,
  onAction,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [viewMode, setViewMode] = useState<"html" | "text">("html");
  const [actionsOpen, setActionsOpen] = useState(false);
  const [showRawModal, setShowRawModal] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!iframeRef.current || !email?.htmlBody) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;line-height:1.6;color:#e0e0e0;background:transparent;margin:16px;padding:0;word-break:break-word;}a{color:${colors.cyan};}img{max-width:100%;height:auto;}pre,code{background:rgba(255,255,255,0.05);padding:2px 5px;border-radius:4px;}</style></head><body>${email.htmlBody}</body></html>`,
    );
    doc.close();
  }, [email?.htmlBody, email?.id]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node))
        setActionsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setViewMode("html");
  }, [email?.id]);

  const handlePrint = () => {
    if (viewMode === "html" && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();
    } else {
      const w = window.open("", "_blank");
      if (w && email) {
        w.document.write(
          `<html><head><title>${email.subject ?? "Email"}</title></head><body><pre style="font-family:sans-serif;white-space:pre-wrap">${email.textBody ?? email.htmlBody ?? ""}</pre></body></html>`,
        );
        w.document.close();
        w.print();
      }
    }
    setActionsOpen(false);
  };

  const handleDownload = () => {
    if (!email) return;
    const lines = [
      `From: ${formatAddress(email.from)}`,
      `To: ${formatAddress(email.to)}`,
      email.cc.length ? `Cc: ${formatAddress(email.cc)}` : null,
      `Date: ${formatDate(email.receivedAt)}`,
      `Subject: ${email.subject ?? "(no subject)"}`,
      email.inReplyTo ? `In-Reply-To: ${email.inReplyTo}` : null,
      email.messageId.length ? `Message-ID: ${email.messageId[0]}` : null,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      email.textBody ?? "(no text body)",
    ]
      .filter((l) => l !== null)
      .join("\r\n");
    const blob = new Blob([lines], { type: "message/rfc822" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(email.subject ?? "email").replace(/[^a-z0-9]/gi, "_").slice(0, 60)}.eml`;
    a.click();
    URL.revokeObjectURL(url);
    setActionsOpen(false);
  };

  if (loading)
    return (
      <CenteredMsg>
        <LoadingLabel>Loading…</LoadingLabel>
      </CenteredMsg>
    );

  if (!email)
    return (
      <CenteredMsg>
        <EmptyWrap>
          <EmptyIcon>{"✉"}</EmptyIcon>
          <EmptyText>Select an email to read</EmptyText>
        </EmptyWrap>
      </CenteredMsg>
    );

  type ActionDef = { label: string; icon: string; onClick: () => void; danger?: boolean } | "divider";
  const actionItems: ActionDef[] = [
    { label: "Reply", icon: "↩", onClick: () => { onReply(email); setActionsOpen(false); } },
    { label: "Reply All", icon: "↩↩", onClick: () => { onReplyAll(email); setActionsOpen(false); } },
    { label: "Forward", icon: "→", onClick: () => { onForward(email); setActionsOpen(false); } },
    "divider",
    { label: "Edit as new", icon: "✎", onClick: () => { onEditAsNew(email); setActionsOpen(false); } },
    { label: "Send a copy", icon: "⊕", onClick: () => { onSendCopy(email); setActionsOpen(false); } },
    "divider",
    { label: "Print", icon: "⎙", onClick: handlePrint },
    { label: "Download .eml", icon: "⬇", onClick: handleDownload },
    "divider",
    {
      label: viewMode === "text" ? "View as HTML" : "View as text",
      icon: "</>",
      onClick: () => { setViewMode((v) => (v === "text" ? "html" : "text")); setActionsOpen(false); },
    },
    { label: "Show raw message", icon: "⊞", onClick: () => { setShowRawModal(true); setActionsOpen(false); } },
    "divider",
    {
      label: email.flagged ? "Remove flag" : "Flag",
      icon: email.flagged ? "★" : "☆",
      onClick: () => { onAction(email.id, email.flagged ? "unflag" : "flag"); setActionsOpen(false); },
    },
    {
      label: email.unread ? "Mark as read" : "Mark as unread",
      icon: email.unread ? "✓" : "●",
      onClick: () => { onAction(email.id, email.unread ? "markRead" : "markUnread"); setActionsOpen(false); },
    },
    "divider",
    {
      label: "Delete",
      icon: "🗑",
      danger: true,
      onClick: () => { onAction(email.id, "trash"); setActionsOpen(false); },
    },
  ];

  return (
    <>
      <Root>
        <HeaderPane>
          <Subject>{email.subject ?? "(no subject)"}</Subject>
          <MetaBlock>
            <MetaRow>
              <MetaLabel>From</MetaLabel>
              <MetaValue>{formatAddress(email.from)}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaLabel>To</MetaLabel>
              <MetaValue $dim>{formatAddress(email.to)}</MetaValue>
            </MetaRow>
            {showCcBcc && email.cc.length > 0 && (
              <MetaRow>
                <MetaLabel>Cc</MetaLabel>
                <MetaValue $dim>{formatAddress(email.cc)}</MetaValue>
              </MetaRow>
            )}
            <MetaRow>
              <MetaLabel>Date</MetaLabel>
              <span>{formatDate(email.receivedAt)}</span>
            </MetaRow>
          </MetaBlock>

          {email.attachments.length > 0 && (
            <AttachmentRow>
              {email.attachments.map((att, i) => (
                <AttachmentChip key={i}>
                  {"📎"} {att.name}{" "}
                  <AttachmentSize>({humanSize(att.size)})</AttachmentSize>
                </AttachmentChip>
              ))}
            </AttachmentRow>
          )}

          <ActionBar>
            <ReplyBtn onClick={() => onReply(email)}>
              {"↩"} Reply
            </ReplyBtn>
            <ActionsWrap ref={actionsRef}>
              <ActionsBtn $open={actionsOpen} onClick={() => setActionsOpen((p) => !p)}>
                Actions
                <Chevron
                  $open={actionsOpen}
                  width="7"
                  height="7"
                  viewBox="0 0 8 8"
                  fill="currentColor"
                >
                  <path d="M4 6L0.5 1.5h7L4 6z" />
                </Chevron>
              </ActionsBtn>
              {actionsOpen && (
                <ActionsDropdown>
                  {actionItems.map((item, i) => {
                    if (item === "divider") return <ActionDivider key={i} />;
                    return (
                      <ActionItem key={i} onClick={item.onClick} $danger={item.danger}>
                        <ActionIcon $danger={item.danger}>{item.icon}</ActionIcon>
                        {item.label}
                      </ActionItem>
                    );
                  })}
                </ActionsDropdown>
              )}
            </ActionsWrap>
          </ActionBar>
        </HeaderPane>

        <BodyPane>
          {viewMode === "text" || !email.htmlBody ? (
            <TextBody>
              <TextPre>{email.textBody ?? "(no text body)"}</TextPre>
            </TextBody>
          ) : (
            <HtmlFrame
              ref={iframeRef}
              sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              title="Email body"
            />
          )}
        </BodyPane>
      </Root>
      {showRawModal && <RawMessageModal email={email} onClose={() => setShowRawModal(false)} />}
    </>
  );
}
