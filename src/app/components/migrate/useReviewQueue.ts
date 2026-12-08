"use client";

import { useCallback, useEffect, useState } from "react";
import type { Item } from "./MigrationReviewModal.types";

// The review queue for one environment (GET /api/migrate/review?env=); load re-reads it.
export function useReviewQueue(env: "live" | "test") {
  const [items, setItems] = useState<Item[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/migrate/review?env=${env}`, { cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setErr(null);
      setItems(((j.items ?? j.queue ?? []) as Item[]).filter((x) => x && x.id));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't load the review queue.");
      setItems([]);
    }
  }, [env]);
  // Load on open and when the environment changes (state is only set after the fetch resolves).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  return { items, setItems, err, setErr, load };
}
