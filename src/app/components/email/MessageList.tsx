"use client";

import { Container, StatusBar, PulseText, ScrollArea, EmptyState, MessageRow, RowInner, DotWrap, UnreadDot, Content, TopLine, FromName, DateLabel, Subject, PreviewRow, Preview, ActionGroup, MetaIcon, ActionBtn, LoadMoreBtn } from "./MessageList.styles";

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

type EmailSummary = {
  id: string;
  subject: string | null;
  from: { name?: string; email: string }[] | null;
  receivedAt: string | null;
  preview: string | null;
  unread: boolean;
  flagged: boolean;
  hasAttachment: boolean;
};

type Props = {
  messages: EmailSummary[];
  selected: string | null;
  total: number;
  loading: boolean;
  onSelect: (id: string) => void;
  onLoadMore: () => void;
  onAction: (
    id: string,
    action: "markRead" | "markUnread" | "flag" | "unflag" | "trash",
  ) => void;
};

function fromLabel(
  from: { name?: string; email: string }[] | null | undefined,
): string {
  if (!from || !from.length) return "(no sender)";
  const f = from[0];
  return f?.name || f?.email || "(no sender)";
}

function relativeDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = diff / 60000;
  const hours = mins / 60;
  const days = hours / 24;
  if (mins < 1) return "just now";
  if (mins < 60) return `${Math.floor(mins)}m`;
  if (hours < 24) return `${Math.floor(hours)}h`;
  if (days < 7) return `${Math.floor(days)}d`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function MessageList({
  messages,
  selected,
  total,
  loading,
  onSelect,
  onLoadMore,
  onAction,
}: Props) {
  return (
    <Container>
      <StatusBar>
        <span>
          {messages.length} of {total}
        </span>
        {loading && <PulseText>loading…</PulseText>}
      </StatusBar>

      <ScrollArea>
        {messages.length === 0 && !loading && (
          <EmptyState>No messages</EmptyState>
        )}

        {messages.map((msg) => (
          <MessageRow
            key={msg.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(msg.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(msg.id);
              }
            }}
            $selected={selected === msg.id}
          >
            <RowInner>
              <DotWrap>
                <UnreadDot $visible={msg.unread} />
              </DotWrap>

              <Content>
                <TopLine>
                  <FromName $unread={msg.unread}>
                    {fromLabel(msg.from)}
                  </FromName>
                  <DateLabel>{relativeDate(msg.receivedAt)}</DateLabel>
                </TopLine>

                <Subject $unread={msg.unread}>
                  {msg.subject ?? "(no subject)"}
                </Subject>

                <PreviewRow>
                  <Preview>{msg.preview}</Preview>
                  <ActionGroup>
                    {msg.hasAttachment && <MetaIcon>📎</MetaIcon>}
                    {msg.flagged && <MetaIcon>⭐</MetaIcon>}
                    <ActionBtn
                      onClick={(e) => {
                        e.stopPropagation();
                        onAction(
                          msg.id,
                          msg.unread ? "markRead" : "markUnread",
                        );
                      }}
                      title={msg.unread ? "Mark read" : "Mark unread"}
                    >
                      {msg.unread ? "✓" : "●"}
                    </ActionBtn>
                    <ActionBtn
                      onClick={(e) => {
                        e.stopPropagation();
                        onAction(msg.id, msg.flagged ? "unflag" : "flag");
                      }}
                      title={msg.flagged ? "Unflag" : "Flag"}
                    >
                      {msg.flagged ? "★" : "☆"}
                    </ActionBtn>
                    <ActionBtn
                      onClick={(e) => {
                        e.stopPropagation();
                        onAction(msg.id, "trash");
                      }}
                      title="Move to trash"
                    >
                      🗑
                    </ActionBtn>
                  </ActionGroup>
                </PreviewRow>
              </Content>
            </RowInner>
          </MessageRow>
        ))}

        {messages.length < total && (
          <LoadMoreBtn onClick={onLoadMore} disabled={loading}>
            {loading
              ? "Loading…"
              : `Load more (${total - messages.length} remaining)`}
          </LoadMoreBtn>
        )}
      </ScrollArea>
    </Container>
  );
}
