"use client";

import { useEffect, useRef, useState } from "react";
import type { JobDetail } from "./MigrateSiteControlModal.types";

const TERMINAL = new Set(["live", "failed", "halted", "cancelled"]);

// Polls the active job (GET /api/migrate/jobs/[id]) until it reaches a terminal state, then refreshes the list.
export function useMigrationJobDetail(activeId: string | null, refresh: () => Promise<void>) {
  const [detail, setDetail] = useState<JobDetail | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // poll the active job until it reaches a terminal state.
  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    const tick = async () => {
      const r = await fetch(`/api/migrate/jobs/${activeId}`, { credentials: "same-origin", cache: "no-store" });
      if (!alive || !r.ok) return;
      const d = (await r.json()) as JobDetail;
      setDetail(d);
      if (TERMINAL.has(d.job.status)) {
        if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
        void refresh();
      }
    };
    void tick();
    pollRef.current = setInterval(() => void tick(), 1600);
    return () => { alive = false; if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; } };
  }, [activeId, refresh]);

  return { detail, setDetail };
}
