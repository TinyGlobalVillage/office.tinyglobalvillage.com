"use client";

import { Panel, ComposeArea, ComposeBtn, ListArea, EmptyText, MailboxBtn, MailboxIcon, MailboxName, UnreadBadge } from "./MailboxPanel.styles";

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

type Mailbox = {
  id: string;
  name: string;
  role: string | null;
  totalEmails: number;
  unreadEmails: number;
  parentId: string | null;
  sortOrder: number;
};

type Props = {
  mailboxes: Mailbox[];
  selected: string | null;
  onSelect: (id: string) => void;
  onCompose: () => void;
};

const ROLE_ICON: Record<string, string> = {
  inbox: "📥",
  sent: "📤",
  drafts: "📝",
  trash: "🗑",
  spam: "🚫",
  archive: "🗃",
  starred: "⭐",
};

const ROLE_ORDER: Record<string, number> = {
  inbox: 0,
  sent: 1,
  drafts: 2,
  archive: 3,
  spam: 4,
  trash: 5,
};

export default function MailboxPanel({ mailboxes, selected, onSelect, onCompose }: Props) {
  const sorted = [...mailboxes].sort((a, b) => {
    const ra = ROLE_ORDER[a.role ?? ""] ?? 10;
    const rb = ROLE_ORDER[b.role ?? ""] ?? 10;
    if (ra !== rb) return ra - rb;
    return a.sortOrder - b.sortOrder;
  });

  const topLevel = sorted.filter((m) => !m.parentId);
  const children = sorted.filter((m) => !!m.parentId);

  const renderMailbox = (m: Mailbox, indent = 0) => {
    const icon = ROLE_ICON[m.role ?? ""] ?? "📁";
    const isSelected = m.id === selected;
    const subs = children.filter((c) => c.parentId === m.id);

    return (
      <div key={m.id}>
        <MailboxBtn
          onClick={() => onSelect(m.id)}
          $selected={isSelected}
          $indent={indent}
        >
          <MailboxIcon>{icon}</MailboxIcon>
          <MailboxName>{m.name}</MailboxName>
          {m.unreadEmails > 0 && (
            <UnreadBadge>
              {m.unreadEmails > 99 ? "99+" : m.unreadEmails}
            </UnreadBadge>
          )}
        </MailboxBtn>
        {subs.map((s) => renderMailbox(s, indent + 1))}
      </div>
    );
  };

  return (
    <Panel>
      <ComposeArea>
        <ComposeBtn onClick={onCompose}>
          <span>✏</span> Compose
        </ComposeBtn>
      </ComposeArea>
      <ListArea>
        {topLevel.length === 0 && <EmptyText>Loading…</EmptyText>}
        {topLevel.map((m) => renderMailbox(m))}
      </ListArea>
    </Panel>
  );
}
