"use client";

/**
 * NeonSelect — gold neon dropdown (house DDM) replacing native <select> in the
 * Front Desk alerts surfaces. Panel PORTALS to <body> (fixed, z above the
 * modal) so it's never clipped by a scrolling modal Body, and flips upward when
 * there's more room above. Shared by AlertsCalendarModal + AlertSettingsPanel.
 *
 * `inkWhite` is exported too: input/content ink is white on dark, near-black on
 * light — the companion to the amber-gold field labels.
 */

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NeonTrigger, PortalOverlay, PortalPanel, NeonItem } from "./NeonSelect.styles";
export { inkWhite } from "./NeonSelect.styles";

export type Option = { value: string; label: string };

export default function NeonSelect({
  value, options, placeholder = "Select…", disabled, maxWidth, onChange,
}: { value: string; options: Option[]; placeholder?: string; disabled?: boolean; maxWidth?: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ top?: number; bottom?: number; left: number; width: number; maxH: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cur = options.find((o) => o.value === value);
  const width = maxWidth ?? "20rem";

  const openPanel = () => {
    const el = triggerRef.current;
    if (!el) { setOpen(true); return; }
    const r = el.getBoundingClientRect();
    const margin = 10;
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const spaceAbove = r.top - margin;
    const desired = Math.min(320, options.length * 40 + 10);
    if (spaceBelow >= desired || spaceBelow >= spaceAbove) {
      setRect({ top: r.bottom + 6, left: r.left, width: r.width, maxH: Math.max(140, Math.min(desired, spaceBelow)) });
    } else {
      setRect({ bottom: window.innerHeight - r.top + 6, left: r.left, width: r.width, maxH: Math.max(140, Math.min(desired, spaceAbove)) });
    }
    setOpen(true);
  };

  return (
    <div style={{ display: "inline-flex", width, maxWidth: width, position: "relative" }}>
      <NeonTrigger
        ref={triggerRef}
        type="button"
        disabled={disabled}
        style={{ maxWidth: width }}
        onClick={() => (open ? setOpen(false) : openPanel())}
      >
        <span>{cur ? cur.label : placeholder}</span>
        <span className="arr">▼</span>
      </NeonTrigger>
      {open && rect && typeof document !== "undefined" && createPortal(
        <>
          <PortalOverlay onClick={() => setOpen(false)} />
          <PortalPanel
            style={{ top: rect.top, bottom: rect.bottom, left: rect.left, minWidth: rect.width, maxHeight: rect.maxH }}
            onClick={(e) => e.stopPropagation()}
          >
            {options.map((o) => (
              <NeonItem key={o.value} type="button" $active={o.value === value} onClick={() => { onChange(o.value); setOpen(false); }}>
                {o.label}
              </NeonItem>
            ))}
          </PortalPanel>
        </>,
        document.body
      )}
    </div>
  );
}
