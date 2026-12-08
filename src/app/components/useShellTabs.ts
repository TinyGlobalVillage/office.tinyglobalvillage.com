"use client";

import { useState, useCallback } from "react";
import type { ShellTab, TerminalLine } from "./TerminalProvider.types";

let tabCounter = 1;
function makeTab(label?: string): ShellTab {
  return {
    id: `tab-${Date.now()}-${tabCounter++}`,
    label: label ?? `Shell ${tabCounter - 1}`,
    lines: [],
    history: [],
  };
}

// Shell tabs: which tabs exist, which is active, and each tab's lines + history.
export function useShellTabs() {
  const [tabs, setTabs] = useState<ShellTab[]>(() => [makeTab("Shell 1")]);
  const [activeTabId, setActiveTabId] = useState<string>(() => "");

  // Resolve active tab id (bootstrap: first tab)
  const resolvedActiveId = activeTabId || tabs[0]?.id || "";

  const activeTab = tabs.find((t) => t.id === resolvedActiveId) ?? tabs[0];
  const lines = activeTab?.lines ?? [];

  // ── Tab management ────────────────────────────────────────────
  const addTab = useCallback(() => {
    const t = makeTab(`Shell ${tabCounter}`);
    setTabs((prev) => [...prev, t]);
    setActiveTabId(t.id);
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      setTabs((prev) => {
        const next = prev.filter((t) => t.id !== id);
        if (next.length === 0) {
          const fresh = makeTab("Shell 1");
          setActiveTabId(fresh.id);
          return [fresh];
        }
        if (id === resolvedActiveId) {
          setActiveTabId(next[next.length - 1].id);
        }
        return next;
      });
    },
    [resolvedActiveId]
  );

  const renameTab = useCallback((id: string, label: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.id === id ? { ...t, label } : t))
    );
  }, []);

  // ── Line appender ─────────────────────────────────────────────
  const addLine = useCallback(
    (type: TerminalLine["type"], text: string, tabId?: string) => {
      const target = tabId ?? resolvedActiveId;
      const trimmed = text.replace(/\r/g, "").trimEnd();
      if (!trimmed) return;
      setTabs((prev) =>
        prev.map((t) =>
          t.id === target
            ? { ...t, lines: [...t.lines, { type, text: trimmed, ts: Date.now() }] }
            : t
        )
      );
    },
    [resolvedActiveId]
  );

  const addHistory = useCallback(
    (cmd: string, tabId?: string) => {
      const target = tabId ?? resolvedActiveId;
      setTabs((prev) =>
        prev.map((t) =>
          t.id === target
            ? { ...t, history: [cmd, ...t.history.slice(0, 49)] }
            : t
        )
      );
    },
    [resolvedActiveId]
  );

  return { tabs, setTabs, setActiveTabId, resolvedActiveId, lines, addTab, closeTab, renameTab, addLine, addHistory };
}
