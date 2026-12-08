"use client";

import { useEffect } from "react";
import { clearTileUrl } from "@/app/lib/tileUrl";
import dynamic from "next/dynamic";
import MyAlertsAccess from "./MyAlertsAccess";
import { useGlobalModals } from "./useGlobalModals";

// Stack-efficiency P2: every modal here renders only while open, so none of
// them belongs in the first load of every Office page. Each loads on demand;
// `warmGlobalModals` fetches the chunks once the page is idle so the first
// open is still instant.
const loaders = {
  claude: () => import("./claude/ClaudeMenuModal"),
  sandbox: () => import("./sandbox/SandboxModal"),
  library: () => import("./LibraryModal"),
  suggestion: () => import("./suggestion/SuggestionBoxModal"),
  signup: () => import("./signup/SignUpModal"),
  activity: () => import("./ActivityModal"),
  diary: () => import("./diary/RcsDiaryModal"),
};
const ClaudeMenuModal = dynamic(loaders.claude, { ssr: false });
const SandboxModal = dynamic(loaders.sandbox, { ssr: false });
const LibraryModal = dynamic(loaders.library, { ssr: false });
const SuggestionBoxModal = dynamic(loaders.suggestion, { ssr: false });
const SignUpModal = dynamic(loaders.signup, { ssr: false });
const ActivityModal = dynamic(loaders.activity, { ssr: false });
const RcsDiaryModal = dynamic(loaders.diary, { ssr: false });

let warmed = false;
function warmGlobalModals() {
  if (warmed) return;
  warmed = true;
  Object.values(loaders).forEach((load) => void load().catch(() => { warmed = false; }));
}

// Global hosts for the window-event modals dispatched by the dashboard tiles
// and the TgvNav Menu (see dashboardTiles.tsx). Hosting here — not in a page —
// is what lets a Menu entry work from ANY office page.
export default function GlobalModals() {
  const {
    claudeOpen, setClaudeOpen, claudeTool,
    sandboxOpen, setSandboxOpen, sandboxView,
    libraryOpen, setLibraryOpen, libraryChild,
    suggestionOpen, setSuggestionOpen,
    signupOpen, setSignupOpen,
    activityOpen, setActivityOpen, activityView,
    diaryOpen, setDiaryOpen, diaryEntry,
  } = useGlobalModals();

  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(warmGlobalModals, { timeout: 8000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(warmGlobalModals, 4000);
    return () => window.clearTimeout(t);
  }, []);

  /**
   * Closing takes the address with it. `clearTileUrl(key)` only fires when the
   * URL is describing THIS modal, so dismissing one surface can't wipe a link
   * that still points at another one still open.
   */
  const close = (set: (v: boolean) => void, key: string) => () => {
    set(false);
    clearTileUrl(key);
  };

  return (
    <>
      {claudeOpen && <ClaudeMenuModal onClose={close(setClaudeOpen, "Claude")} initialTool={claudeTool} />}
      {sandboxOpen && <SandboxModal onClose={close(setSandboxOpen, "Sandbox")} initialView={sandboxView} />}
      {libraryOpen && <LibraryModal onClose={close(setLibraryOpen, "Library")} initialChild={libraryChild} />}
      {suggestionOpen && <SuggestionBoxModal onClose={close(setSuggestionOpen, "Suggest")} />}
      {signupOpen && <SignUpModal onClose={close(setSignupOpen, "SignUp")} />}
      {activityOpen && <ActivityModal onClose={close(setActivityOpen, "Logs")} initialTab={activityView} />}
      {diaryOpen && <RcsDiaryModal onClose={close(setDiaryOpen, "Diary")} initialEntry={diaryEntry} />}
      {/* self-listens for "open-my-alerts" */}
      <MyAlertsAccess headless />
    </>
  );
}
