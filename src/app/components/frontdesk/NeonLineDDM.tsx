"use client";

import { useEffect, useRef, useState } from "react";
import { Wrap, Trigger, TriggerLabel, TriggerArrow, Panel, Item, ItemLabel, ItemMeta, Check } from "./NeonLineDDM.styles";

export type NeonLineDDMOption = {
  id: string;
  label: string;
  sublabel?: string;
  meta?: string;
};

export default function NeonLineDDM(props: {
  options: NeonLineDDMOption[];
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
  placeholder?: string;
  title?: string;
}) {
  const { options, value, onChange, disabled, placeholder = "Select…", title } = props;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find(o => o.id === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <Wrap ref={ref}>
      <Trigger
        type="button"
        $open={open}
        $disabled={disabled}
        disabled={disabled}
        onClick={() => setOpen(v => !v)}
        title={title}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <TriggerLabel>
          {selected ? (
            <>
              {selected.label}
              {selected.sublabel && <> — {selected.sublabel}</>}
            </>
          ) : (
            placeholder
          )}
        </TriggerLabel>
        <TriggerArrow $open={open}>▾</TriggerArrow>
      </Trigger>
      {open && (
        <Panel role="listbox">
          {options.map(o => (
            <Item
              key={o.id}
              role="option"
              aria-selected={o.id === value}
              $active={o.id === value}
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
            >
              <ItemLabel>
                {o.label}
                {o.sublabel && <> — {o.sublabel}</>}
              </ItemLabel>
              {o.meta && <ItemMeta>{o.meta}</ItemMeta>}
              {o.id === value && <Check>✓</Check>}
            </Item>
          ))}
        </Panel>
      )}
    </Wrap>
  );
}
