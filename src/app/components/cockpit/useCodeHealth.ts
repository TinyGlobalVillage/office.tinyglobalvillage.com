"use client";

import { useCallback, useEffect, useState } from "react";
import type { CodeHealth } from "@/lib/code-map";

const POLL_MS = 30_000;

// Polls GET /api/code-map/health every 30 s.
export function useCodeHealth() {
  const [data, setData] = useState<CodeHealth | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/code-map/health", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || r.statusText);
      setData(j as CodeHealth);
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

  return { data, error };
}
