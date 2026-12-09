"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState, useEffect, useRef } from "react";
import ClaudeIcon from "./ClaudeIcon";
import { renderMarkdown } from "@/lib/markdown";
import { colors } from "@/app/theme";
import {
  PanelBackdrop,
  Panel,
  PanelHeader,
  PanelIconBtn,
  PanelActionBtn,
  PanelError,
  PanelTitle,
  PanelTag,
  Spacer,
} from "@/app/styled";
import NeonX from "../NeonX";
import { MsgArea, MsgRole, MsgText, ThinkDot, ThinkRow, InputBar, ChatInput, SendBtn, Hint, Kbd } from "./ClaudeChatModal.styles";

type Msg = { role: "user" | "assistant"; content: string };

/* ── Component ─────────────────────────────────────────────────── */

export default function ClaudeChatModal({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (fullscreen) { setFullscreen(false); return; }
      onClose();
    },
  });

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, sending]);

  useEffect(() => { taRef.current?.focus(); }, []);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setError(null);
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/claude/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? `HTTP ${res.status}`);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply ?? "" }]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSending(false);
      setTimeout(() => taRef.current?.focus(), 50);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      <PanelBackdrop onClick={onClose} />
      <Panel $fs={fullscreen} $accent="orange">
        <PanelHeader $accent="orange">
          <ClaudeIcon size={20} color={colors.orange} />
          <PanelTitle>Chat with Claude</PanelTitle>
          <PanelTag>claude-opus-4-6</PanelTag>
          <Spacer />
          <PanelActionBtn
            $variant="ghost"
            onClick={() => setMessages([])}
            disabled={messages.length === 0}
          >
            Clear
          </PanelActionBtn>
          <PanelIconBtn
            onClick={() => setFullscreen((p) => !p)}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? "⊑" : "⊞"}
          </PanelIconBtn>
          <NeonX accent="pink" onClick={onClose} title="Close (Esc)" />
        </PanelHeader>

        <MsgArea ref={scrollRef}>
          {messages.length === 0 && (
            <Hint>
              Start a conversation. Press <Kbd>Enter</Kbd> to send, <Kbd>Shift+Enter</Kbd> for newline.
            </Hint>
          )}
          {messages.map((m, i) => (
            <div key={i}>
              <MsgRole $user={m.role === "user"}>
                {m.role === "user" ? "You" : "Claude"}
              </MsgRole>
              {m.role === "assistant" ? (
                <MsgText
                  className="md-content"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }}
                />
              ) : (
                <MsgText>{m.content}</MsgText>
              )}
            </div>
          ))}
          {sending && (
            <ThinkRow>
              <ThinkDot />
              Claude is thinking…
            </ThinkRow>
          )}
          {error && <PanelError>{error}</PanelError>}
        </MsgArea>

        <InputBar>
          <ChatInput
            ref={taRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask Claude anything…"
            rows={2}
          />
          <SendBtn onClick={send} disabled={!input.trim() || sending}>
            Send
          </SendBtn>
        </InputBar>
      </Panel>
    </>
  );
}
