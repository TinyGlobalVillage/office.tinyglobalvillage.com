"use client";

import { useCallback, useEffect, useState } from "react";
import type { ParityLedger } from "@/lib/parity";

type Hold = { key: string; note: string | null; ready: Partial<Record<"web" | "mobile" | "desktop", string>>; heldBy: string | null; heldAt: string };
type Data = { ledger: ParityLedger; runs: Array<Record<string, unknown>>; holds: Hold[]; holdsError: string | null };

const POLL_MS = 20_000;

// Polls GET /api/parity every 20 s; post() sends a button press (POST /api/parity) and re-reads.
export function useParity() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/parity", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || r.statusText);
      setData(j as Data);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  const post = useCallback(async (body: Record<string, unknown>, label: string) => {
    setBusy(label);
    try {
      const r = await fetch("/api/parity", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      setNote(r.ok && j.ok !== false ? `${label} — sent${["fix", "snooze", "approve", "unapprove", "shoot"].includes(String(body.op)) ? "; the orchestrator applies it within 20 s" : ""}` : `${label} failed: ${j.error ?? r.status}`);
    } finally {
      setBusy(null);
      setTimeout(() => void load(), 1500);
    }
  }, [load]);

  return { data, error, busy, note, post };
}
