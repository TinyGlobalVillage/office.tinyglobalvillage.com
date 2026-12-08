"use client";

import { useCallback, useEffect, useState } from "react";

type CaptionsConfig = {
  globalKillswitch: boolean;
  whisperEndpoint: string;
  whisperModel: string;
  language: string;
  maxRooms: number;
};

type ServiceStatus = {
  service: "online" | "offline" | "error";
  whisper?: "online" | "offline" | "unknown";
  rooms?: Array<{ room: string; startedAt: string; tracks: number; segments: number; droppedChunks: number }>;
};

// Reads the captions config + service status, keeps the edit draft, and saves config patches.
export function useMeetCaptions() {
  const [config, setConfig] = useState<CaptionsConfig | null>(null);
  const [status, setStatus] = useState<ServiceStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ whisperEndpoint: string; whisperModel: string; language: string; maxRooms: string } | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [cfgRes, stRes] = await Promise.all([
        fetch("/api/admin/meet-captions/config", { cache: "no-store", credentials: "same-origin" }),
        fetch("/api/admin/meet-captions/status", { cache: "no-store", credentials: "same-origin" }),
      ]);
      if (cfgRes.ok) {
        const d = (await cfgRes.json()) as { config: CaptionsConfig };
        setConfig(d.config);
        setDraft({
          whisperEndpoint: d.config.whisperEndpoint,
          whisperModel: d.config.whisperModel,
          language: d.config.language,
          maxRooms: String(d.config.maxRooms),
        });
      }
      if (stRes.ok) setStatus((await stRes.json()) as ServiceStatus);
    } catch {
      /* swallow — modal renders with prior or null state */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = useCallback(
    async (patch: Record<string, unknown>) => {
      setSaving(true);
      setErr(null);
      try {
        const res = await fetch("/api/admin/meet-captions/config", {
          method: "PUT",
          headers: { "content-type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(patch),
        });
        const d = (await res.json().catch(() => ({}))) as { config?: CaptionsConfig; error?: string };
        if (!res.ok) throw new Error(d.error ?? "save_failed");
        if (d.config) setConfig(d.config);
      } catch (e) {
        setErr(String((e as Error)?.message ?? e));
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  return { config, status, saving, err, draft, setDraft, save };
}
