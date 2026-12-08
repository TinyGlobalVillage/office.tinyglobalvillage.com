"use client";

import { useState, useCallback, useRef } from "react";
import type { TerminalLine } from "./TerminalProvider.types";

type RunnerDeps = {
  resolvedActiveId: string;
  setIsOpen: (open: boolean) => void;
  addLine: (type: TerminalLine["type"], text: string, tabId?: string) => void;
  addHistory: (cmd: string, tabId?: string) => void;
};

// Runs a command on the server and streams its SSE output into a shell tab.
export function useTerminalRunner({ resolvedActiveId, setIsOpen, addLine, addHistory }: RunnerDeps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentScript, setCurrentScript] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // ── SSE stream reader ─────────────────────────────────────────
  const streamReader = useCallback(
    async (res: Response, tabId: string, signal: AbortSignal) => {
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        if (signal.aborted) break;
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const raw = chunk.replace(/^data: /, "").trim();
          if (!raw) continue;
          try {
            const { type, data } = JSON.parse(raw) as { type: string; data: string };
            if (type === "exit") {
              const code = parseInt(data, 10);
              addLine(
                code === 0 ? "exit" : "err",
                code === 0 ? "✓ Done (exit 0)" : `✗ Exited with code ${code}`,
                tabId
              );
            } else {
              const t = type as TerminalLine["type"];
              data.split("\n").filter((l) => l.trim()).forEach((l) => addLine(t, l, tabId));
            }
          } catch { /* malformed chunk */ }
        }
      }
    },
    [addLine]
  );

  // ── Kill ──────────────────────────────────────────────────────
  const killCommand = useCallback(() => {
    abortRef.current?.abort();
    setIsRunning(false);
    setCurrentScript(null);
  }, []);

  // ── Run shell command ─────────────────────────────────────────
  const runShell = useCallback(
    async (cmd: string) => {
      if (isRunning) return;
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      const tabId = resolvedActiveId;

      setIsRunning(true);
      setCurrentScript(cmd.slice(0, 30));
      setIsOpen(true);
      addHistory(cmd, tabId);
      addLine("info", `$ ${cmd}`, tabId);

      try {
        const res = await fetch("/api/terminal/shell", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cmd }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          addLine("err", `Error: ${await res.text()}`, tabId);
          return;
        }

        await streamReader(res, tabId, abortRef.current.signal);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          addLine("info", "⊘ Killed", tabId);
        } else if (err instanceof Error) {
          addLine("err", `Connection error: ${err.message}`, tabId);
        }
      } finally {
        setIsRunning(false);
        setCurrentScript(null);
      }
    },
    [isRunning, resolvedActiveId, addLine, addHistory, streamReader]
  );

  // ── Run whitelisted script ────────────────────────────────────
  const runCommand = useCallback(
    async (script: string, args: string[] = []) => {
      if (isRunning) return;
      abortRef.current?.abort();
      abortRef.current = new AbortController();
      const tabId = resolvedActiveId;

      setIsRunning(true);
      setCurrentScript(script);
      setIsOpen(true);
      addLine("info", `─── ${script} ${args.join(" ")} ───`, tabId);

      try {
        const res = await fetch("/api/exec", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ script, args }),
          signal: abortRef.current.signal,
        });

        if (!res.ok) {
          addLine("err", `Error: ${await res.text()}`, tabId);
          return;
        }

        await streamReader(res, tabId, abortRef.current.signal);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          addLine("info", "⊘ Command killed", tabId);
        } else if (err instanceof Error) {
          addLine("err", `Connection error: ${err.message}`, tabId);
        }
      } finally {
        setIsRunning(false);
        setCurrentScript(null);
      }
    },
    [isRunning, resolvedActiveId, addLine, streamReader]
  );

  return { isRunning, currentScript, killCommand, runShell, runCommand };
}
