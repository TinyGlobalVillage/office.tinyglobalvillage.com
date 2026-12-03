"use client";
// Client side of /api/experience-lab/*: typed fetches + the hook each view
// uses to list, open, save and delete its items.
import { useCallback, useEffect, useRef, useState } from "react";

export type Collection = "briefs" | "references" | "recipes" | "evaluations";

export type LabItem<D = Record<string, unknown>> = {
  id: string;
  title: string;
  parentId: string | null;
  data: D;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LabStatus = {
  settings: { aiEnabled: boolean; updatedBy: string | null; updatedAt: string | null };
  ai: { provider: string; model: string; available: boolean; usage30d: { calls: number; inputTokens: number; outputTokens: number } };
  capture: { available: boolean };
};

export class LabError extends Error {}

export async function labFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/experience-lab/${path}`, {
      ...init,
      headers: init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
    });
  } catch {
    throw new LabError("The server could not be reached.");
  }
  const json = (await res.json().catch(() => null)) as ({ ok?: boolean; error?: string } & T) | null;
  if (!res.ok || !json || json.ok === false) throw new LabError(json?.error ?? `Request failed (${res.status}).`);
  return json;
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** One collection's items, with the calls that change them. */
export function useLabItems<D>(collection: Collection) {
  const [items, setItems] = useState<LabItem<D>[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  const reload = useCallback(async () => {
    try {
      const j = await labFetch<{ items: LabItem<D>[] }>(`items/${collection}`);
      if (alive.current) { setItems(j.items); setError(null); }
    } catch (e) {
      if (alive.current) setError(errorText(e));
    }
  }, [collection]);

  useEffect(() => {
    alive.current = true;
    void reload();
    return () => { alive.current = false; };
  }, [reload]);

  const save = useCallback(
    async (input: { id?: string | null; title: string; data: D; parentId?: string | null }): Promise<LabItem<D>> => {
      const body = JSON.stringify({ title: input.title, data: input.data, parentId: input.parentId ?? null });
      const j = input.id
        ? await labFetch<{ item: LabItem<D> }>(`items/${collection}/${input.id}`, { method: "PUT", body })
        : await labFetch<{ item: LabItem<D> }>(`items/${collection}`, { method: "POST", body });
      setItems((all) => [j.item, ...(all ?? []).filter((x) => x.id !== j.item.id)]);
      return j.item;
    },
    [collection],
  );

  const remove = useCallback(
    async (id: string) => {
      await labFetch(`items/${collection}/${id}`, { method: "DELETE" });
      setItems((all) => (all ?? []).filter((x) => x.id !== id));
    },
    [collection],
  );

  return { items, error, reload, save, remove };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Downsize a picture in the browser so what is stored and sent stays small. */
export async function downsizeImage(file: File, maxSide = 1600, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new LabError("This browser cannot resize pictures.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new LabError("The picture could not be read."))), "image/jpeg", quality),
  );
}

export const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new LabError("The picture could not be read."));
    r.readAsDataURL(blob);
  });
