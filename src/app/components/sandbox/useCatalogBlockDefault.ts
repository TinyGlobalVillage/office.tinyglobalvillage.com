"use client";

import { useEffect, useState } from "react";
import type { ComponentEntry } from "@tgv/module-page-editor/editor/component-library/types";

// The block's PUBLISHED default override when one exists, else its in-code defaultProps.
export function useCatalogBlockDefault(entry: ComponentEntry) {
  const inCode = (entry.defaultProps ?? {}) as Record<string, unknown>;
  const [props, setProps] = useState<Record<string, unknown>>(inCode);
  useEffect(() => {
    let alive = true;
    fetch(`/api/sandbox/block-default?id=${encodeURIComponent(entry.id)}&mode=published`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d?.exists && d.data && typeof d.data === "object")
          setProps(d.data as Record<string, unknown>);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [entry.id]);

  return props;
}
