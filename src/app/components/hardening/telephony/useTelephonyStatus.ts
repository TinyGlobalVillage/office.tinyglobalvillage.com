"use client";

import { useCallback, useEffect, useState } from "react";

type TelephonyStatus = {
  dialplanAuthGate: boolean;
  consentIvrWavExists: boolean;
  gpgKeyringExists: boolean;
  telnyxBillingConfigured: boolean;
  gatewayRegistered: boolean;
  gatewayContact: string | null;
  attackWatchState: { lastAlertedAt: string | null } | null;
  config: {
    ringingRateLimitMs: number;
    attackWatchThreshold: number;
    attackWatchCooldownMs: number;
  };
};

// Reads the telephony protection status; refreshStatus re-reads after a panel saves.
export function useTelephonyStatus() {
  const [status, setStatus] = useState<TelephonyStatus | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/frontdesk/admin/telephony/status", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!res.ok) return;
      setStatus(await res.json());
    } catch { /* swallow — modal renders with prior or null status */ }
  }, []);

  useEffect(() => { refreshStatus(); }, [refreshStatus]);

  return { status, refreshStatus };
}
