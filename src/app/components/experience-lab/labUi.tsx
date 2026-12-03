"use client";
// Shared pieces of the Experience Lab views: layout, the saved-items rail,
// copy and AI buttons. Accent: violet (design surface).
import { useState, type ReactNode } from "react";
import styled from "styled-components";
import IconButton from "@tgv/module-component-library/components/ui/IconButton";
import { GlowButton, Label, SubtleButton } from "@/app/styled";
import { CheckIcon, CopyIcon, StarIcon, TrashIcon } from "@/app/components/icons";
import { askConfirm, showNotice } from "@/app/components/dialogService";
import { colors, rgb, t, type GlowColor } from "@/app/theme";
import { copyText, errorText, type LabItem } from "./labApi";

export const ACCENT: GlowColor = "violet";

export const Split = styled.div`
  display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 18px; align-items: start;
  @media (max-width: 860px) { grid-template-columns: 1fr; }
`;
export const Stack = styled.div<{ $gap?: number }>`display: grid; gap: ${(p) => p.$gap ?? 14}px; min-width: 0;`;
export const Row = styled.div`display: flex; gap: 8px; align-items: center; flex-wrap: wrap;`;
export const Grow = styled.div`flex: 1; min-width: 0;`;
export const Card = styled.section`
  border: 1px solid ${t("borderStrong")}; border-radius: 12px; padding: 16px; background: ${t("inputBg")};
  display: grid; gap: 12px; min-width: 0;
`;
export const H2 = styled.h2`margin: 0; font-size: 15px; font-weight: 800; letter-spacing: 0.02em;`;
export const Hint = styled.p`margin: 0; font-size: 12.5px; line-height: 1.5; color: ${t("textMuted")};`;
export const Field = styled.label`display: grid; gap: 5px; min-width: 0;`;
export const FieldHint = styled.span`font-size: 11.5px; color: ${t("textFaint")};`;
export const ErrorText = styled.p`margin: 0; font-size: 12.5px; color: ${colors.red};`;
export const Tag = styled.span<{ $c?: GlowColor }>`
  display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
  color: ${(p) => colors[p.$c ?? ACCENT]}; background: rgba(${(p) => rgb[p.$c ?? ACCENT]}, 0.12);
  border: 1px solid rgba(${(p) => rgb[p.$c ?? ACCENT]}, 0.3); white-space: nowrap;
`;
export const Select = styled.select`
  padding: 0.6rem 0.8rem; border-radius: 0.75rem; font-size: 0.8125rem; color: ${t("text")}; width: 100%;
  background: ${t("inputBg")}; border: 1px solid ${t("borderStrong")}; outline: none;
  &:focus { border-color: rgba(${rgb.violet}, 0.5); }
`;
export const Choice = styled.button<{ $on: boolean }>`
  text-align: left; padding: 10px 12px; border-radius: 10px; cursor: pointer; color: ${t("text")}; min-width: 0;
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.14)` : t("inputBg"))};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.55)` : t("borderStrong"))};
  display: grid; gap: 3px; transition: background 0.15s, border-color 0.15s;
  &:hover { border-color: rgba(${rgb.violet}, 0.4); }
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: 2px; }
`;
export const ChoiceGrid = styled.div<{ $min?: number }>`
  display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(${(p) => p.$min ?? 200}px, 1fr));
`;
export const ChoiceName = styled.span`font-size: 13px; font-weight: 700;`;
export const ChoiceSub = styled.span`font-size: 12px; color: ${t("textMuted")}; line-height: 1.4;`;
export const Pre = styled.pre`
  margin: 0; padding: 12px; border-radius: 10px; font-size: 12px; line-height: 1.55; white-space: pre-wrap; word-break: break-word;
  background: ${t("inputBg")}; border: 1px solid ${t("border")}; max-height: 420px; overflow: auto; color: ${t("text")};
`;

const RailBox = styled.aside`display: grid; gap: 8px; align-content: start; min-width: 0;`;
const RailItem = styled.div<{ $on: boolean }>`
  display: flex; align-items: center; gap: 4px; border-radius: 10px; padding-right: 4px;
  background: ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.14)` : "transparent")};
  border: 1px solid ${(p) => (p.$on ? `rgba(${rgb.violet}, 0.5)` : t("border"))};
`;
const RailOpen = styled.button`
  flex: 1; min-width: 0; text-align: left; background: none; border: none; cursor: pointer; padding: 9px 10px; color: ${t("text")};
  display: grid; gap: 2px;
  &:focus-visible { outline: 2px solid ${colors.violet}; outline-offset: -2px; border-radius: 10px; }
`;
const RailTitle = styled.span`font-size: 13px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
const RailMeta = styled.span`font-size: 11px; color: ${t("textFaint")};`;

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
