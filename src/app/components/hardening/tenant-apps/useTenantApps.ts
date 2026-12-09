"use client";

import { useCallback, useEffect, useState } from "react";
import type { TenantAppRow, DriftEntry } from "./TenantAppsPanels";

// Reads the tenant_apps registry rows + pm2 drift; refresh re-reads after an action.
export function useTenantApps() {
  const [rows, setRows] = useState<TenantAppRow[]>([]);
  const [drift, setDrift] = useState<DriftEntry[]>([]);
  const [counts, setCounts] = useState<{ pm2: number; infra: number; tenants: number; drifting: number } | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [listRes, driftRes] = await Promise.all([
        fetch("/api/admin/tenant-apps/list", { credentials: "same-origin", cache: "no-store" }),
        fetch("/api/admin/tenant-apps/drift-status", { credentials: "same-origin", cache: "no-store" }),
      ]);
      if (listRes.ok) {
        const j = (await listRes.json()) as { rows: TenantAppRow[] };
        setRows(j.rows);
      }
      if (driftRes.ok) {
        const j = (await driftRes.json()) as {
          drifting: DriftEntry[];
          counts: { pm2: number; infra: number; tenants: number; drifting: number };
        };
        setDrift(j.drifting);
        setCounts(j.counts);
      }
    } catch { /* render with prior state */ }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { rows, drift, counts, refresh };
}
