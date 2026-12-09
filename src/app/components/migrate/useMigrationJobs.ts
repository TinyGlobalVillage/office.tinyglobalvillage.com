"use client";

import { useCallback, useEffect, useState } from "react";
import type { MigrationJob } from "./MigrateSiteControlModal.types";

// The migration job list (GET /api/migrate/jobs); refresh re-reads it.
export function useMigrationJobs() {
  const [jobs, setJobs] = useState<MigrationJob[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/migrate/jobs", { credentials: "same-origin", cache: "no-store" });
      if (r.ok) setJobs((await r.json()).jobs ?? []);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  return { jobs, loading, refresh };
}
