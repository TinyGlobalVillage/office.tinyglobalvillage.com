"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

const GAP = 10;

// Where the bubble sits: below the trigger (or flipped above), kept on-screen,
// re-measured while open on every scroll and resize.
export function useTooltipPosition(
  open: boolean,
  label: string,
  triggerRef: RefObject<HTMLSpanElement | null>,
  bubbleRef: RefObject<HTMLDivElement | null>,
) {
  const [pos, setPos] = useState<{ left: number; top: number; arrowLeft: number; flipped: boolean; maxWidth: number } | null>(null);

  const computePosition = useCallback(() => {
    const wrap = triggerRef.current;
    if (!wrap) return;
    // TooltipWrap is display:contents, so its own rect is empty. Measure the
    // rendered child instead — the actual trigger element (button, icon, etc.)
    const child = wrap.firstElementChild as HTMLElement | null;
    const el: HTMLElement | null = child ?? wrap;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return; // trigger not laid out yet
    const anchorX = r.left + r.width / 2;
    const margin = 8;

    // Cap bubble width to viewport so it never renders off-screen. If the
    // natural width exceeds the cap, the bubble shrinks and its label wraps.
    const maxAllowed = Math.max(80, window.innerWidth - margin * 2);
    const measuredWidth = bubbleRef.current?.offsetWidth ?? Math.max(label.length * 7, 80);
    const bubbleWidth = Math.min(measuredWidth, maxAllowed);
    const bubbleHeight = bubbleRef.current?.offsetHeight ?? 32;

    // Flip above trigger when there isn't room below (e.g. composer icons
    // near the viewport bottom get clipped otherwise).
    const roomBelow = window.innerHeight - r.bottom;
    const needed = bubbleHeight + GAP + margin;
    const flipped = roomBelow < needed && r.top > needed;
    const top = flipped ? r.top - GAP - bubbleHeight : r.bottom + GAP;

    // Horizontal auto-anchor: prefer centering, but when the trigger sits
    // near an edge, bias the bubble toward the side with more room so it
    // stays on-screen without just clamping to a hard margin.
    const roomLeft = anchorX - margin;
    const roomRight = window.innerWidth - anchorX - margin;
    let left: number;
    if (bubbleWidth / 2 <= Math.min(roomLeft, roomRight)) {
      left = anchorX - bubbleWidth / 2;
    } else if (roomRight > roomLeft) {
      left = Math.max(margin, anchorX - bubbleWidth * 0.2);
    } else {
      left = Math.min(window.innerWidth - bubbleWidth - margin, anchorX - bubbleWidth * 0.8);
    }
    const maxLeft = window.innerWidth - bubbleWidth - margin;
    if (left < margin) left = margin;
    if (left > maxLeft) left = maxLeft;
    const arrowLeft = Math.max(6, Math.min(bubbleWidth - 16, anchorX - left - 5));
    setPos({ left, top, arrowLeft, flipped, maxWidth: maxAllowed });
  }, [label]);

  useEffect(() => {
    if (!open) return;
    computePosition();
    const handler = () => computePosition();
    window.addEventListener("scroll", handler, true);
    window.addEventListener("resize", handler);
    return () => {
      window.removeEventListener("scroll", handler, true);
      window.removeEventListener("resize", handler);
    };
  }, [open, computePosition]);

  useEffect(() => {
    if (open) computePosition();
  }, [open, label, computePosition]);

  return pos;
}
