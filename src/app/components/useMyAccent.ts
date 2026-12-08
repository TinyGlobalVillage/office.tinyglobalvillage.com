"use client";

import { useEffect, useState } from "react";

// The signed-in person's neon colour (Profile → Appearance). The messenger and its side tab wear
// it, and re-read it the moment the picker saves a new one.
export function useMyAccent(): string | null {
  const [accent, setAccent] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [me, prof] = await Promise.all([
          fetch("/api/users/me").then((r) => (r.ok ? r.json() : null)),
          fetch("/api/users/profile").then((r) => (r.ok ? r.json() : null)),
        ]);
        const mine = (prof?.profiles as { username: string; accentColor?: string }[] | undefined)?.find((p) => p.username === me?.username);
        if (alive && mine?.accentColor) setAccent(mine.accentColor);
      } catch {
        /* keeps the last colour */
      }
    };
    void load();
    window.addEventListener("tgv-profile-change", load);
    return () => {
      alive = false;
      window.removeEventListener("tgv-profile-change", load);
    };
  }, []);
  return accent;
}
