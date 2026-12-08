"use client";
// Shared pieces of the Experience Lab views: layout, the saved-items rail,
// copy and AI buttons. Accent: violet (design surface).
import { useState, type ReactNode } from "react";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { GlowButton, Label, SubtleButton } from "@/app/styled";
import { CheckIcon, CopyIcon, StarIcon, TrashIcon } from "@/app/components/icons";
import { askConfirm, showNotice } from "@/app/components/dialogService";
import { colors, rgb } from "@/app/theme";
import { copyText, errorText, type LabItem } from "./labApi";
import { RailBox, RailItem, RailOpen, RailTitle, RailMeta, ACCENT, Row, Grow, Hint, ErrorText } from "./labUi.styles";
export { ACCENT, Split, Stack, Row, Grow, Card, H2, Hint, Field, FieldHint, ErrorText, Tag, Select, Choice, ChoiceGrid, ChoiceName, ChoiceSub, Pre } from "./labUi.styles";

const when = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

/** The saved items of one kind: open one, start a new one, delete one. */
export function ItemRail<D>({
  label, noun, items, error, activeId, onOpen, onNew, onDelete,
}: {
  label: string; noun: string; items: LabItem<D>[] | null; error: string | null; activeId: string | null;
  onOpen: (item: LabItem<D>) => void; onNew: () => void; onDelete: (id: string) => Promise<void>;
}) {
  const del = async (item: LabItem<D>) => {
    const ok = await askConfirm({
      title: `Delete this ${noun}?`, message: `“${item.title || "Untitled"}” will be removed for everyone on the team.`,
      confirmLabel: "Delete", intent: "danger",
    });
    if (!ok) return;
    try {
      await onDelete(item.id);
    } catch (e) {
      void showNotice({ title: "Couldn’t delete", message: errorText(e), intent: "danger" });
    }
  };
  return (
    <RailBox aria-label={label}>
      <Row>
        <Label>{label}</Label>
        <Grow />
        <SubtleButton type="button" onClick={onNew} style={{ padding: "0.35rem 0.8rem", fontSize: "0.75rem" }}>New</SubtleButton>
      </Row>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      {items === null && !error && <Hint>Loading…</Hint>}
      {items?.length === 0 && <Hint>Nothing saved yet. Your first {noun} appears here once you save it.</Hint>}
      {items?.map((it) => (
        <RailItem key={it.id} $on={it.id === activeId}>
          <RailOpen type="button" onClick={() => onOpen(it)} aria-current={it.id === activeId}>
            <RailTitle>{it.title || "Untitled"}</RailTitle>
            <RailMeta>{when(it.updatedAt)}{it.updatedBy ? ` · ${it.updatedBy}` : ""}</RailMeta>
          </RailOpen>
          <IconButton label={`Delete ${noun}`} tone="danger" onClick={() => void del(it)}><TrashIcon size={14} /></IconButton>
        </RailItem>
      ))}
    </RailBox>
  );
}

/** Copies text and says so for a moment. */
export function CopyButton({ label, text }: { label: string; text: () => string }) {
  const [done, setDone] = useState(false);
  const run = async () => {
    const value = text();
    if (await copyText(value)) {
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } else {
      void showNotice({ title: "Couldn’t copy", message: "Select the text and copy it by hand.", detail: value.slice(0, 600) });
    }
  };
  return (
    <SubtleButton type="button" onClick={() => void run()} style={{ gap: 6, padding: "0.5rem 0.9rem", fontSize: "0.8rem" }}>
      {done ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      {done ? "Copied" : label}
    </SubtleButton>
  );
}

/** An AI draft button. Renders nothing while the AI helper is switched off. */
export function AiButton({ show, busy, onClick, children, disabled }: { show: boolean; busy: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  if (!show) return null;
  return (
    <SubtleButton
      type="button" onClick={onClick} disabled={busy || disabled}
      style={{ gap: 6, padding: "0.5rem 0.9rem", fontSize: "0.8rem", color: colors.orange, borderColor: `rgba(${rgb.orange}, 0.4)` }}
    >
      <StarIcon size={14} />
      {busy ? "Drafting…" : children}
    </SubtleButton>
  );
}

export function SaveButton({ busy, dirty, onClick, saved }: { busy: boolean; dirty: boolean; onClick: () => void; saved: boolean }) {
  return (
    <GlowButton type="button" $color={ACCENT} onClick={onClick} disabled={busy || !dirty} style={{ padding: "0.5rem 1.1rem", fontSize: "0.8rem" }}>
      {busy ? "Saving…" : dirty ? "Save" : saved ? "Saved" : "Save"}
    </GlowButton>
  );
}
