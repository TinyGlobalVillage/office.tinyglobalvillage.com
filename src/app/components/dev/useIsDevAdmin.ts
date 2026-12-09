"use client";

import { useEffect, useState } from "react";

// Server check (/api/dev/demo-users) that the real user is an admin; false
// whenever the switcher is off, the session isn't authenticated or the path is excluded.
export function useIsDevAdmin(envEnabled: boolean, status: string, pathExcluded: boolean): boolean | null {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!envEnabled || status !== "authenticated" || pathExcluded) {
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/dev/demo-users");
        if (!cancelled) setIsAdmin(res.ok);
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    })();
    return () => { cancelled = true; };
  }, [envEnabled, status, pathExcluded]);

  return isAdmin;
}
