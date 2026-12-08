"use client";

import { useEffect, useState } from "react";
import { currentTile } from "@/app/lib/tileUrl";

// Which global modal is open, opened by window events from the dashboard tiles
// and the TgvNav Menu, and closed again when Back pops its history entry.
export function useGlobalModals() {
  const [claudeOpen, setClaudeOpen] = useState(false);
  // Which child surface the opener asked for (dashboardTiles OFFICE_CHILDREN),
  // handed to the modal so a search result lands on the thing, not the room.
  const [sandboxView, setSandboxView] = useState<string | undefined>();
  const [libraryChild, setLibraryChild] = useState<string | undefined>();
  const [claudeTool, setClaudeTool] = useState<string | undefined>();
  const [activityView, setActivityView] = useState<string | undefined>();
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [suggestionOpen, setSuggestionOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [diaryOpen, setDiaryOpen] = useState(false);
  const [diaryEntry, setDiaryEntry] = useState<string | undefined>();

  useEffect(() => {
    const handlers: Record<string, (e: Event) => void> = {
      "open-claude": (e) => {
        setClaudeTool((e as CustomEvent<string | undefined>).detail);
        setClaudeOpen(true);
      },
      "open-sandbox": (e) => {
        setSandboxView((e as CustomEvent<string | undefined>).detail);
        setSandboxOpen(true);
      },
      "open-library": (e) => {
        setLibraryChild((e as CustomEvent<string | undefined>).detail);
        setLibraryOpen(true);
      },
      "open-suggestion": () => setSuggestionOpen(true),
      "open-signup": () => setSignupOpen(true),
      "open-activity": (e) => {
        setActivityView((e as CustomEvent<string | undefined>).detail);
        setActivityOpen(true);
      },
      "open-rcs-diary": (e) => {
        setDiaryEntry((e as CustomEvent<string | undefined>).detail);
        setDiaryOpen(true);
      },
    };
    const entries = Object.entries(handlers);
    entries.forEach(([ev, fn]) => window.addEventListener(ev, fn));
    return () => entries.forEach(([ev, fn]) => window.removeEventListener(ev, fn));
  }, []);

  // Back closes what Back opened. dispatchTileAction pushed an entry when the
  // modal opened, so popping it has to take the modal down too — otherwise the
  // address bar says /dashboard while the Sandbox is still covering the screen.
  useEffect(() => {
    const sync = () => {
      const named = (currentTile().tile ?? "").toLowerCase();
      if (named !== "claude") setClaudeOpen(false);
      if (named !== "sandbox") setSandboxOpen(false);
      if (named !== "library") setLibraryOpen(false);
      if (named !== "suggest") setSuggestionOpen(false);
      if (named !== "signup") setSignupOpen(false);
      if (named !== "logs") setActivityOpen(false);
      if (named !== "diary") setDiaryOpen(false);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  return {
    claudeOpen, setClaudeOpen, claudeTool,
    sandboxOpen, setSandboxOpen, sandboxView,
    libraryOpen, setLibraryOpen, libraryChild,
    suggestionOpen, setSuggestionOpen,
    signupOpen, setSignupOpen,
    activityOpen, setActivityOpen, activityView,
    diaryOpen, setDiaryOpen, diaryEntry,
  };
}
