"use client";

import { useCallback, useEffect, useState } from "react";
import type { KcStatusView } from "./KeycloakPanels";

// Reads the realm status (GET /api/hardening/keycloak/status); refreshStatus re-reads after a save.
export function useKeycloakStatus() {
  const [status, setStatus] = useState<KcStatusView | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/hardening/keycloak/status", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) return;
      setStatus(await res.json());
    } catch { /* swallow — modal renders with prior or null status */ }
  }, []);

  useEffect(() => { refreshStatus(); }, [refreshStatus]);

  return { status, refreshStatus };
}
