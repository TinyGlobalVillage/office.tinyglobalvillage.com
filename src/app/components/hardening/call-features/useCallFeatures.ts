"use client";

import { useCallback, useEffect, useState } from "react";
import type { CallFeatureKey, CallFeatures, CallSurface } from "@tgv/module-video-calls/features/callFeatureDefs";

// Reads every surface's call features (GET /api/admin/call-features) and flips one switch (PUT).
export function useCallFeatures() {
  const [all, setAll] = useState<Record<CallSurface, CallFeatures> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/call-features", { cache: "no-store", credentials: "same-origin" });
      if (!r.ok) throw new Error(`Could not load (${r.status})`);
      setAll(((await r.json()) as { surfaces: Record<CallSurface, CallFeatures> }).surfaces);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load");
    }
  }, []);
  useEffect(() => void load(), [load]);

  const flip = async (surface: CallSurface, key: CallFeatureKey) => {
    if (!all) return;
    const next = !all[surface][key];
    setBusy(`${surface}:${key}`);
    setErr(null);
    try {
      const r = await fetch("/api/admin/call-features", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ surface, features: { [key]: next } }),
      });
      if (!r.ok) throw new Error(`Could not save (${r.status})`);
      const j = (await r.json()) as { features: CallFeatures };
      setAll({ ...all, [surface]: j.features });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(null);
    }
  };

  return { all, busy, err, flip };
}
