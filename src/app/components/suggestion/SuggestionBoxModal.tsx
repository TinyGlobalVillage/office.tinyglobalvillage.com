"use client";

import { useState, useEffect, useRef } from "react";
import { colors } from "../../theme";
import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useModalLifecycle } from "../../lib/drawerKnobs";
import { ModalBackdrop, ModalHeader, ModalHeaderLeft, ModalTitle, ModalSubtitle, ModalBody, GlowButton, SubtleButton, Input, TextArea, AccentLabel, PulseText, DrawerTitle } from "../../styled";
import NeonX from "../NeonX";
import Tooltip from "../ui/Tooltip";
import { FsContainer, CtrlBtn, HeaderRight, FeatureBadge, ResponseCard, ResponseHeader, ResponseBody, PageNav, PageCircle, ChatRow, SendBtn, UserBubble, ErrorBox, SentWrap, FormStack, ChatStack, FormLabel } from "./SuggestionBoxModal.styles";

type Message = { role: "user" | "assistant"; content: string };
type Phase = "form" | "chat" | "sent";

export default function SuggestionBoxModal({ onClose }: { onClose: () => void }) {
  useModalLifecycle();
  useEscapeToClose({ open: true, onClose });
  const [phase, setPhase] = useState<Phase>("form");
  const [featureName, setFeatureName] = useState("");
  const [description, setDescription] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { if (phase === "chat" && !loading) inputRef.current?.focus(); }, [phase, loading]);

  async function handleSubmitForm() {
    if (!featureName.trim() || !description.trim()) return;
    setLoading(true); setError(""); setPhase("chat");
    const userMsg: Message = { role: "user", content: description };
    setMessages([userMsg]);
    try {
      const res = await fetch("/api/suggestion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "chat", featureName, messages: [userMsg] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) { setError(err instanceof Error ? err.message : "Unknown error"); }
    finally { setLoading(false); }
  }

  async function handleSendMessage() {
    const text = input.trim();
    if (!text || loading) return;
    setInput(""); setLoading(true); setError("");
    const newMessages = [...messages, { role: "user" as const, content: text }];
    setMessages(newMessages);
    try {
      const res = await fetch("/api/suggestion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "chat", featureName, messages: newMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) { setError(err instanceof Error ? err.message : "Unknown error"); }
    finally { setLoading(false); }
  }

  async function handleSendToAdmin() {
    setSending(true); setError("");
    try {
      const res = await fetch("/api/suggestion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", featureName, description, conversation: messages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");
      setPhase("sent");
    } catch (err) { setError(err instanceof Error ? err.message : "Unknown error"); }
    finally { setSending(false); }
  }

  const assistantMessages = messages.filter((m) => m.role === "assistant");
  const totalPages = assistantMessages.length;
  const safePage = Math.min(page, Math.max(0, totalPages - 1));
  const visibleAssistant = totalPages > 0 ? assistantMessages[totalPages - 1 - safePage] : null;

  return (
    <ModalBackdrop onClick={onClose}>
      <FsContainer $fs={fullscreen} $accent="pink" $maxWidth="42rem" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalHeaderLeft>
            <span style={{ fontSize: "1.5rem" }}>💡</span>
            <div>
              <DrawerTitle $accent="pink">SuggestionBox</DrawerTitle>
              <ModalSubtitle>
                {phase === "form" && "Describe your feature idea"}
                {phase === "chat" && "Refine your idea with Claude"}
                {phase === "sent" && "Suggestion sent!"}
              </ModalSubtitle>
            </div>
          </ModalHeaderLeft>
          <HeaderRight>
            <Tooltip accent={colors.pink} label={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
              <CtrlBtn
                $active={fullscreen}
                onClick={() => setFullscreen((v) => !v)}
                aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                {fullscreen ? "⊡" : "⊞"}
              </CtrlBtn>
            </Tooltip>
            <Tooltip accent={colors.pink} label="Close (Esc)">
              <NeonX accent="pink" onClick={onClose} />
            </Tooltip>
          </HeaderRight>
        </ModalHeader>
        <ModalBody>
          {phase === "form" && (
            <FormStack>
              <div>
                <FormLabel>Proposed name of feature</FormLabel>
                <Input $accent="pink" value={featureName} onChange={(e) => setFeatureName(e.target.value)} placeholder="e.g. Client Dashboard Analytics" autoFocus />
              </div>
              <div>
                <FormLabel>Describe your feature</FormLabel>
                <TextArea $accent="pink" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should this feature do? Who is it for?" rows={5} />
              </div>
              <GlowButton onClick={handleSubmitForm} disabled={!featureName.trim() || !description.trim()} style={{ alignSelf: "flex-end" }}>
                Generate Plan with Claude
              </GlowButton>
            </FormStack>
          )}

          {phase === "chat" && (
            <ChatStack>
              <FeatureBadge>💡 {featureName}</FeatureBadge>

              {visibleAssistant && (
                <ResponseCard>
                  <ResponseHeader>
                    <AccentLabel $accent="cyan">Claude AI</AccentLabel>
                    {totalPages > 1 && (
                      <span style={{ fontSize: "0.625rem", color: "var(--t-textGhost)", marginLeft: "auto" }}>
                        Response {totalPages - safePage} of {totalPages}
                      </span>
                    )}
                  </ResponseHeader>
                  <ResponseBody>{visibleAssistant.content}</ResponseBody>
                </ResponseCard>
              )}

              {totalPages > 1 && (
                <PageNav>
                  <PageCircle onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={safePage === 0}>‹</PageCircle>
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-geist-mono)", color: "var(--t-textMuted)" }}>{safePage + 1} / {totalPages}</span>
                  <PageCircle onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={safePage === totalPages - 1}>›</PageCircle>
                </PageNav>
              )}

              {loading && <PulseText $color={colors.cyan}>● Claude is thinking…</PulseText>}

              {messages.filter((m) => m.role === "user").length > 1 && (
                <details style={{ fontSize: "0.75rem", color: "var(--t-textGhost)" }}>
                  <summary style={{ cursor: "pointer" }}>Your messages ({messages.filter((m) => m.role === "user").length})</summary>
                  <div style={{ marginTop: "0.5rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {messages.filter((m) => m.role === "user").reverse().map((m, i) => (
                      <UserBubble key={i}><p style={{ fontSize: "0.75rem", color: "var(--t-textMuted)", margin: 0 }}>{m.content}</p></UserBubble>
                    ))}
                  </div>
                </details>
              )}

              {!loading && (
                <ChatRow>
                  <TextArea
                    ref={inputRef} $accent="pink" value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                    placeholder="Ask a follow-up or refine the plan…" rows={2}
                    style={{ flex: 1 }}
                  />
                  <SendBtn onClick={handleSendMessage} disabled={!input.trim()}>↑</SendBtn>
                </ChatRow>
              )}

              {assistantMessages.length > 0 && !loading && (
                <GlowButton onClick={handleSendToAdmin} disabled={sending} style={{ alignSelf: "center", marginTop: "0.5rem" }}>
                  {sending ? "Sending…" : "Send to admin team"}
                </GlowButton>
              )}
            </ChatStack>
          )}

          {phase === "sent" && (
            <SentWrap>
              <span style={{ fontSize: "3rem" }}>✅</span>
              <ModalTitle>Suggestion sent!</ModalTitle>
              <p style={{ fontSize: "0.875rem", color: "var(--t-textMuted)", textAlign: "center", maxWidth: "24rem" }}>
                Your feature suggestion for <strong style={{ color: colors.pink }}>{featureName}</strong> has been emailed to the admin team.
              </p>
              <SubtleButton onClick={onClose} style={{ marginTop: "1rem" }}>Close</SubtleButton>
            </SentWrap>
          )}

          {error && <ErrorBox>{error}</ErrorBox>}
          <div ref={chatEndRef} />
        </ModalBody>
      </FsContainer>
    </ModalBackdrop>
  );
}
