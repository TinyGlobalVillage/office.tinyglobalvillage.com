"use client";

import { useCallback, useEffect, useState } from "react";
import type { ScreenMap } from "@/lib/parity";

const POLL_MS = 30_000;

// Polls GET /api/parity/map every 30 s. null map = the checks have not run yet.
export function useParityMap() {
  const [map, setMap] = useState<ScreenMap | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/parity/map", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || r.statusText);
      setMap(j.map as ScreenMap | null);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoaded(true);
    }
  }, []);
  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => void load(), POLL_MS);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load]);
  return { map, loaded, error, reload: load };
}
