"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";
import type { ShellTab, TerminalLine } from "./TerminalProvider.types";
import { useShellTabs } from "./useShellTabs";
import { useTerminalRunner } from "./useTerminalRunner";

export type { TerminalLine, ShellTab } from "./TerminalProvider.types";

type TerminalCtx = {
  // shell tabs
  tabs: ShellTab[];
  activeTabId: string;
  setActiveTabId: (id: string) => void;
  addTab: () => void;
  closeTab: (id: string) => void;
  renameTab: (id: string, label: string) => void;

  // active tab convenience
  lines: TerminalLine[];
  clearTerminal: () => void;

  isOpen: boolean;
  isRunning: boolean;
  currentScript: string | null;

  openTerminal: () => void;
  closeTerminal: () => void;
  toggleTerminal: () => void;

  // legacy whitelisted script runner
  runCommand: (script: string, args?: string[]) => Promise<void>;

  // arbitrary shell command
  runShell: (cmd: string) => Promise<void>;

  killCommand: () => void;
};

const Ctx = createContext<TerminalCtx | null>(null);

export function useTerminal() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTerminal must be used inside TerminalProvider");
  return ctx;
}

export function TerminalProvider({ children }: { children: ReactNode }) {
  const { tabs, setTabs, setActiveTabId, resolvedActiveId, lines, addTab, closeTab, renameTab, addLine, addHistory } = useShellTabs();
  const [isOpen, setIsOpen] = useState(false);
  const { isRunning, currentScript, killCommand, runShell, runCommand } = useTerminalRunner({ resolvedActiveId, setIsOpen, addLine, addHistory });

  return (
    <Ctx.Provider
      value={{
        tabs,
        activeTabId: resolvedActiveId,
        setActiveTabId,
        addTab,
        closeTab,
        renameTab,
        lines,
        clearTerminal: () =>
          setTabs((prev) =>
            prev.map((t) => (t.id === resolvedActiveId ? { ...t, lines: [] } : t))
          ),
        isOpen,
        isRunning,
        currentScript,
        openTerminal: () => setIsOpen(true),
        closeTerminal: () => setIsOpen(false),
        toggleTerminal: () => setIsOpen((p) => !p),
        runCommand,
        runShell,
        killCommand,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}