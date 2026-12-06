"use client";

import { useEffect, useState } from "react";

// ── Modal ref-count ─────────────────────────────────────────────────
// Any modal mounted on the page increments this counter; drawer knobs
// hide whenever the counter is > 0.

let modalCount = 0;
const MODAL_EVENT = "tgv-modal-count";

function syncBodyFlag() {
  if (typeof document === "undefined") return;
  if (modalCount > 0) document.body.dataset.modalOpen = "1";
  else delete document.body.dataset.modalOpen;
}

export function pushModal() {
  modalCount++;
  syncBodyFlag();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(MODAL_EVENT, { detail: modalCount }));
  }
}

export function popModal() {
  modalCount = Math.max(0, modalCount - 1);
  syncBodyFlag();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(MODAL_EVENT, { detail: modalCount }));
  }
}

// Call this once at the top of any modal component. `skip` is for components
// that also render EMBEDDED inside another modal (e.g. SVG Lab inside the
// Sandbox): the host already counts, so a second push would leave the body
// flag stuck when only the inner view unmounts.
export function useModalLifecycle(opts?: { skip?: boolean }) {
  const skip = opts?.skip ?? false;
  useEffect(() => {
    if (skip) return;
    pushModal();
    return () => popModal();
  }, [skip]);
}

// ── Auto-hide preference (Interface Controls) ───────────────────────

const AUTOHIDE_KEY = "tgv-drawer-knobs-autohide";
const AUTOHIDE_EVENT = "tgv-drawer-autohide-changed";

export function getAutoHide(): boolean {
  if (typeof window === "undefined") return false;
  try { return localStorage.getItem(AUTOHIDE_KEY) === "1"; } catch { return false; }
}

function applyAutoHide(v: boolean) {
  try { localStorage.setItem(AUTOHIDE_KEY, v ? "1" : "0"); } catch {}
  window.dispatchEvent(new CustomEvent(AUTOHIDE_EVENT, { detail: v }));
}

export function setAutoHide(v: boolean) {
  if (typeof window === "undefined") return;
  applyAutoHide(v);
  // t470 #2 — saved to the account too, so the choice follows the staff member across devices.
  void fetch("/api/users/drawer-prefs", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ autoHide: v }),
  }).catch(() => {});
}

// Pull the account's saved choice once per page load (the device value shows until it answers).
let serverSynced = false;
function syncAutoHideFromServer() {
  if (serverSynced || typeof window === "undefined") return;
  serverSynced = true;
  fetch("/api/users/drawer-prefs", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { autoHide?: boolean | null } | null) => {
      if (typeof j?.autoHide === "boolean" && j.autoHide !== getAutoHide()) applyAutoHide(j.autoHide);
    })
    .catch(() => {});
}

// ── Composite hook: drawers call this ───────────────────────────────

export function useKnobVisibility() {
  const [modalOpen, setModalOpen] = useState(false);
  useEffect(() => {
    setModalOpen(modalCount > 0);
    const h = (e: Event) => setModalOpen(((e as CustomEvent<number>).detail ?? 0) > 0);
    window.addEventListener(MODAL_EVENT, h);
    return () => window.removeEventListener(MODAL_EVENT, h);
  }, []);

  const [autoHide, setAH] = useState(false);
  useEffect(() => {
    setAH(getAutoHide());
    syncAutoHideFromServer();
    const h = (e: Event) => setAH(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener(AUTOHIDE_EVENT, h);
    return () => window.removeEventListener(AUTOHIDE_EVENT, h);
  }, []);

  const [autoHidden, setAutoHidden] = useState(false);
  useEffect(() => {
    if (!autoHide) { setAutoHidden(false); return; }
    setAutoHidden(true);
    let timer: ReturnType<typeof setTimeout> | null = null;
    const reveal = () => {
      setAutoHidden(false);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setAutoHidden(true), 3000);
    };
    window.addEventListener("mousemove", reveal, { passive: true });
    window.addEventListener("scroll", reveal, { passive: true });
    window.addEventListener("keydown", reveal);
    window.addEventListener("touchstart", reveal, { passive: true });
    return () => {
      window.removeEventListener("mousemove", reveal);
      window.removeEventListener("scroll", reveal);
      window.removeEventListener("keydown", reveal);
      window.removeEventListener("touchstart", reveal);
      if (timer) clearTimeout(timer);
    };
  }, [autoHide]);

  return { modalOpen, autoHidden, hideKnob: modalOpen || autoHidden };
}
