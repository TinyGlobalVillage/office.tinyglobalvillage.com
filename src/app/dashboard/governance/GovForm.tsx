"use client";
// Governance — the one small form every decision uses: labelled fields, a submit, Cancel. Esc cancels, cmd/ctrl+Enter submits.
import { useState } from "react";
import styled from "styled-components";
import DdmSelect, { type DdmOption } from "@tgv/module-component-library/components/ui/DdmSelect";
import { GlowButton, Input, SubtleButton, TextArea } from "@/app/styled";
import { showNotice } from "@/app/components/dialogService";
import { Row } from "@/app/components/PanelCard.styles";
import { colors, rgb, type GlowColor } from "@/app/theme";

export type Field = {
  key: string; label: string; kind?: "line" | "area" | "date" | "pick";
  value?: string; placeholder?: string; required?: boolean; max?: number; rows?: number; min?: string; options?: DdmOption[];
};

const Form = styled.div`display: grid; gap: 10px; margin-top: 8px;`;
const Label = styled.label`display: grid; gap: 4px; font-size: 12px;`;
const Area = styled(TextArea)`resize: vertical; line-height: 1.5;`;
const DateInput = styled(Input)`max-width: 200px; color-scheme: light dark;`;

export default function GovForm({ fields, submit, color = "gold", onSubmit, onCancel }: {
  fields: Field[]; submit: string; color?: GlowColor;
  onSubmit: (values: Record<string, string>) => Promise<void>; onCancel: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.key, f.value ?? ""])));
  const [busy, setBusy] = useState(false);
  const missing = fields.some((f) => f.required && !values[f.key]?.trim());
  const set = (key: string, v: string) => setValues((all) => ({ ...all, [key]: v }));

  const send = async () => {
    if (busy || missing) return;
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (e) {
      showNotice({ title: "Couldn’t save", message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); onCancel(); }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send(); }
  };

  return (
    <Form onKeyDown={onKeyDown}>
      {fields.map((f, i) => {
        const common = { value: values[f.key], placeholder: f.placeholder, maxLength: f.max, autoFocus: i === 0, $accent: color };
        return f.kind === "pick" ? (
          <div key={f.key} style={{ display: "grid", gap: 4, fontSize: 12 }}>
            {f.label}
            <DdmSelect value={values[f.key]} onChange={(v) => set(f.key, v)} options={f.options ?? []} ariaLabel={f.label} placeholder={f.placeholder} accent={colors[color]} accentRgb={rgb[color]} />
          </div>
        ) : (
          <Label key={f.key}>{f.label}
            {f.kind === "area" ? <Area {...common} rows={f.rows ?? 3} onChange={(e) => set(f.key, e.target.value)} />
              : f.kind === "date" ? <DateInput {...common} type="date" min={f.min} onChange={(e) => set(f.key, e.target.value)} />
                : <Input {...common} onChange={(e) => set(f.key, e.target.value)} />}
          </Label>
        );
      })}
      <Row>
        <GlowButton type="button" $color={color} disabled={busy || missing} onClick={() => void send()}>{busy ? "Saving…" : submit}</GlowButton>
        <SubtleButton type="button" onClick={onCancel}>Cancel</SubtleButton>
      </Row>
    </Form>
  );
}
