"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useEffect, useState } from "react";
import TopNav from "../../components/TopNav";
import { Page, Header, Table, Th, Tr, Td, ModalBackdrop, ModalBody, CloseBtn } from "./page.styles";

interface ReadMe {
  id: string;
  title: string;
  category: string;
  content: string;
}

function renderMarkdown(md: string): string {
  return md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/^### (.*)$/gm, "<h3>$1</h3>")
    .replace(/^## (.*)$/gm, "<h2>$1</h2>")
    .replace(/^# (.*)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^/, "<p>")
    .replace(/$/, "</p>");
}

export default function ReadMesPage() {
  const [items, setItems] = useState<ReadMe[]>([]);
  const [open, setOpen] = useState<ReadMe | null>(null);
  const [loading, setLoading] = useState(true);
  useEscapeToClose({ open: open !== null, onClose: () => setOpen(null) });

  useEffect(() => {
    fetch("/api/readmes")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <TopNav />
      <Page>
        <Header>Read Me&apos;s</Header>
        {loading && <p>Loading…</p>}
        {!loading && (
          <Table>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Category</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <Tr key={it.id} onClick={() => setOpen(it)}>
                  <Td>{it.title}</Td>
                  <Td>{it.category}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
        {open && (
          <ModalBackdrop onClick={() => setOpen(null)}>
            <ModalBody onClick={(e) => e.stopPropagation()}>
              <h2 style={{ marginTop: 0 }}>{open.title}</h2>
              <div dangerouslySetInnerHTML={{ __html: renderMarkdown(open.content) }} />
              <CloseBtn onClick={() => setOpen(null)}>Close</CloseBtn>
            </ModalBody>
          </ModalBackdrop>
        )}
      </Page>
    </>
  );
}
