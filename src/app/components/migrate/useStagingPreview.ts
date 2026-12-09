"use client";

import { useEffect, useState } from "react";

// The staging preview path for the chosen page of a staging site.
export function useStagingPreview(stagingSite: string | null | undefined, slug: string) {
  const [previewPath, setPreviewPath] = useState<string | null>(null);

  // Resolve the staging preview path for the chosen page.
  useEffect(() => {
    const site = stagingSite;
    if (!site) return;
    let alive = true;
    const q = new URLSearchParams({ preview: site, ...(slug ? { slug } : {}) });
    fetch(`/api/migrate/review?${q}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => { if (alive) setPreviewPath(typeof j?.path === "string" ? j.path : null); })
      .catch(() => { if (alive) setPreviewPath(null); });
    return () => { alive = false; };
  }, [stagingSite, slug]);

  return { previewPath, setPreviewPath };
}
