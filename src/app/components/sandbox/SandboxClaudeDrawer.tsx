"use client";

import { useState, useRef, useEffect } from "react";
import { PanelIconBtn } from "../../styled";
import { OpenBtn, Container, Header, HeaderTitle, HeaderTag, ClearBtn, MsgArea, EmptyHint, MsgWrap, MsgRole, MsgBubble, ThinkRow, ThinkDot, ErrorText, InputBar, ChatInput, SendBtn } from "./SandboxClaudeDrawer.styles";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  componentKey: string;
  currentCode: string;
  onCodeUpdate: (code: string) => void;
  onDeploy: (targets: string[]) => void;
};

// ── Component ────────────────────────────────────────────────────

export default function SandboxClaudeDrawer({ componentKey, currentCode, onCodeUpdate, onDeploy }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open && !loading) inputRef.current?.focus();
  }, [open, loading]);

  useEffect(() => {
    setMessages([]);
    setError("");
  }, [componentKey]);

  function parseActions(text: string) {
    const jsonMatch = text.match(/```json\s*\n([\s\S]*?)\n```/);
    if (!jsonMatch) return;
    try {
      const parsed = JSON.parse(jsonMatch[1]);
      if (parsed.action === "updateCode" && parsed.code) {
        onCodeUpdate(parsed.code);
      } else if (parsed.action === "deploy") {
        onDeploy(parsed.targets || ["all"]);
      }
    } catch { /* not valid JSON, ignore */ }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setLoading(true);
    setError("");
    const newMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(newMessages);

    try {
      const res = await fetch("/api/sandbox/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          componentKey,
          currentCode,
          messages: newMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      const reply: Message = { role: "assistant", content: data.reply };
      setMessages((prev) => [...prev, reply]);
      parseActions(data.reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <OpenBtn onClick={() => setOpen(true)}>
        <span style={{ fontSize: 14 }}>🤖</span> Claude
      </OpenBtn>
    );
  }

  return (
    <Container>
      <Header>
        <span style={{ fontSize: 14 }}>🤖</span>
        <HeaderTitle>Sandbox Claude</HeaderTitle>
        <HeaderTag>{componentKey}</HeaderTag>
        <div style={{ flex: 1 }} />
        <ClearBtn onClick={() => { setMessages([]); setError(""); }} title="Clear chat">
          Clear
        </ClearBtn>
        <PanelIconBtn onClick={() => setOpen(false)} title="Minimize" style={{ width: 24, height: 24 }}>
          ▾
        </PanelIconBtn>
      </Header>

      <MsgArea>
        {messages.length === 0 && !loading && (
          <EmptyHint>
            Ask me to change colors, adjust spacing, add features, or deploy this component.
          </EmptyHint>
        )}
        {messages.map((m, i) => (
          <MsgWrap key={i}>
            <MsgRole $isUser={m.role === "user"}>
              {m.role === "user" ? "You" : "Claude"}
            </MsgRole>
            <MsgBubble $isUser={m.role === "user"}>
              {m.content}
            </MsgBubble>
          </MsgWrap>
        ))}
        {loading && (
          <ThinkRow>
            <ThinkDot>●</ThinkDot> Thinking…
          </ThinkRow>
        )}
        {error && <ErrorText>{error}</ErrorText>}
        <div ref={chatEndRef} />
      </MsgArea>

      <InputBar>
        <ChatInput
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.stopPropagation();
              handleSend();
            }
          }}
          placeholder="Change the border to cyan, make the text bigger…"
          rows={1}
        />
        <SendBtn onClick={handleSend} disabled={!input.trim() || loading}>
          ↑
        </SendBtn>
      </InputBar>
    </Container>
  );
}
