"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DTogExpandIcon } from "./icons";
import NeonX from "./NeonX";
import { Dock, ResizeHandle, Header, Title, Spacer, ActionBtn, LogScroll, LogLine, InputRow, Prompt, Input, RestoreTab, Blackout, BlackoutMsg, BlackoutSub, BlackoutCloseBtn } from "./EditorTerminalDock.styles";

const STORAGE_HEIGHT = "tgv-editor-terminal-height";
const STORAGE_OPEN = "tgv-editor-terminal-open";
const DEFAULT_HEIGHT = 280;
const MIN_HEIGHT = 150;
const MAX_HEIGHT = 680;
const DTOG_CLICK_SLOP = 4;

const BC_NAME = "tgv-editor-terminal-popout";
const POPOUT_HEARTBEAT_MS = 1200;
const POPOUT_STALE_MS = 4000;

export type Line = { type: "cmd" | "out" | "err" | "exit" | "info"; text: string };

function DTogHorizontalGrip() {
  return (
    <svg
      width="30"
      height="14"
      viewBox="0 0 30 14"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="0.5,7 5,2.5 5,11.5" />
      <rect x="8.5" y="1" width="2" height="12" rx="1" />
      <rect x="13" y="1" width="2" height="12" rx="1" />
      <rect x="17.5" y="1" width="2" height="12" rx="1" />
      <polygon points="29.5,7 25,2.5 25,11.5" />
    </svg>
  );
}

export default function EditorTerminalDock({ project }: { project?: string | null }) {
  const [open, setOpen] = useState<boolean>(true);
  const [height, setHeight] = useState<number>(DEFAULT_HEIGHT);
  const [lines, setLines] = useState<Line[]>([
    { type: "info", text: "TGV editor terminal — cwd: /srv/refusion-core" },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [running, setRunning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [popoutActive, setPopoutActive] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cwd = project ? `/srv/refusion-core/clients/${project}` : "/srv/refusion-core";

  useEffect(() => {
    const savedH = localStorage.getItem(STORAGE_HEIGHT);
    const savedOpen = localStorage.getItem(STORAGE_OPEN);
    if (savedH) setHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, parseInt(savedH, 10))));
    if (savedOpen === "0") setOpen(false);
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-editor-dock", open ? "open" : "closed");
    const offset = open ? height : 28;
    document.documentElement.style.setProperty("--editor-dock-h", `${offset}px`);
    return () => {
      document.body.removeAttribute("data-editor-dock");
      document.documentElement.style.removeProperty("--editor-dock-h");
    };
  }, [open, height]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  // POP: watch for a popout window and paint the Blackout placeholder here
  // while it's alive. Origin-window heartbeat coordination.
  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);
    let lastSeen = 0;
    const tick = setInterval(() => {
      if (lastSeen && Date.now() - lastSeen > POPOUT_STALE_MS) {
        setPopoutActive(false);
        lastSeen = 0;
      }
    }, 1000);
    bc.onmessage = (e) => {
      const t = e.data?.type;
      if (t === "popout-open") {
        lastSeen = Date.now();
        setPopoutActive(true);
      } else if (t === "popout-close") {
        lastSeen = 0;
        setPopoutActive(false);
      }
    };
    bc.postMessage({ type: "ping" });
    return () => {
      clearInterval(tick);
      bc.close();
    };
  }, []);

  const requestPopoutClose = useCallback(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const bc = new BroadcastChannel(BC_NAME);
    bc.postMessage({ type: "close-request" });
    bc.close();
  }, []);

  const persistOpen = (v: boolean) => {
    setOpen(v);
    localStorage.setItem(STORAGE_OPEN, v ? "1" : "0");
  };

  const persistHeight = (h: number) => {
    setHeight(h);
    localStorage.setItem(STORAGE_HEIGHT, String(h));
  };

  const onDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = height;
    let moved = false;
    const onMove = (ev: MouseEvent) => {
      const delta = startY - ev.clientY;
      if (Math.abs(delta) < DTOG_CLICK_SLOP) return;
      moved = true;
      setDragging(true);
      const next = startH + delta;
      if (next < MIN_HEIGHT - 30) {
        persistOpen(false);
        setDragging(false);
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        document.body.style.cursor = "";
        return;
      }
      persistHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, next)));
    };
    const onUp = () => {
      if (!moved) {
        // click-to-collapse (DTog convention)
        persistOpen(false);
      }
      setDragging(false);
      document.body.style.cursor = "";
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.body.style.cursor = "row-resize";
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [height]);

  const runCommand = useCallback(async (cmd: string) => {
    if (!cmd.trim() || running) return;
    setRunning(true);
    setLines((prev) => [...prev, { type: "cmd", text: `$ ${cmd}` }]);
    setHistory((prev) => [...prev, cmd].slice(-100));
    setHistIdx(-1);

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await fetch("/api/terminal/shell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd, cwd }),
        signal: ctrl.signal,
      });
      if (!res.body) throw new Error("no stream");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const p of parts) {
          const dataLine = p.split("\n").find((l) => l.startsWith("data: "));
          if (!dataLine) continue;
          try {
            const payload = JSON.parse(dataLine.replace("data: ", ""));
            setLines((prev) => [...prev, { type: payload.type, text: payload.data }]);
          } catch { /* ignore malformed */ }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        setLines((prev) => [...prev, { type: "err", text: `stream error: ${(err as Error).message}` }]);
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  }, [cwd, running]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input;
    setInput("");
    if (cmd.trim() === "clear") {
      setLines([]);
      return;
    }
    runCommand(cmd);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      if (history.length === 0) return;
      const next = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(next);
      setInput(history[next] ?? "");
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (histIdx < 0) return;
      const next = histIdx + 1;
      if (next >= history.length) { setHistIdx(-1); setInput(""); }
      else { setHistIdx(next); setInput(history[next] ?? ""); }
      e.preventDefault();
    } else if (e.key === "c" && e.ctrlKey) {
      if (abortRef.current) {
        abortRef.current.abort();
        setLines((prev) => [...prev, { type: "err", text: "^C" }]);
      }
    }
  };

  const openPopout = () => {
    window.open("/terminal-popout", "tgv-editor-terminal-popout", "width=900,height=600,noopener");
  };

  if (!open) {
    return (
      <RestoreTab onClick={() => persistOpen(true)} title="Open terminal">
        <DTogExpandIcon side="left" size={14} />
        Terminal
      </RestoreTab>
    );
  }

  return (
    <Dock $h={height}>
      <ResizeHandle
        onMouseDown={onDrag}
        $dragging={dragging}
        title="Drag to resize · click to collapse"
      >
        <DTogHorizontalGrip />
      </ResizeHandle>
      <Header>
        <Title>Terminal</Title>
        <Spacer />
        <ActionBtn onClick={openPopout} title="Pop out to new window">⧉</ActionBtn>
        <NeonX accent="gold" onClick={() => persistOpen(false)} title="Collapse terminal" />
      </Header>
      <LogScroll ref={logRef} onClick={() => inputRef.current?.focus()}>
        {lines.map((l, i) => (
          <LogLine key={i} $kind={l.type}>{l.text}</LogLine>
        ))}
      </LogScroll>
      <InputRow onSubmit={onSubmit}>
        <Prompt>$</Prompt>
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder={running ? "running…" : `type a command · cwd ${cwd}`}
          disabled={running}
          spellCheck={false}
          autoComplete="off"
        />
      </InputRow>

      {popoutActive && (
        <Blackout>
          <BlackoutMsg>Currently working in pop-out window</BlackoutMsg>
          <BlackoutSub>
            Your terminal session is live in the other window. Close the pop-out
            to continue here.
          </BlackoutSub>
          <BlackoutCloseBtn type="button" onClick={requestPopoutClose}>
            Close pop-out
          </BlackoutCloseBtn>
        </Blackout>
      )}
    </Dock>
  );
}
