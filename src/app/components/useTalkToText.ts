"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
];

function pickMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  for (const m of MIME_CANDIDATES) {
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch { /* ignore */ }
  }
  return "";
}

type SRResult = { transcript: string };
type SRResultEntry = { [index: number]: SRResult; isFinal: boolean };
type SREvent = { resultIndex: number; results: ArrayLike<SRResultEntry> };
type SRInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type SRCtor = new () => SRInstance;

function getSpeechRecognitionCtor(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type Options = {
  model: string;
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  onActiveChange?: (active: boolean) => void;
  disabled?: boolean;
};

// Speech-to-text recording: browser SpeechRecognition first, MediaRecorder +
// /api/chat/transcribe as the fallback.
export function useTalkToText({ model, onTranscript, onError, onActiveChange, disabled }: Options) {
  const [state, setState] = useState<"idle" | "recording" | "transcribing">("idle");

  useEffect(() => {
    onActiveChange?.(state !== "idle");
  }, [state, onActiveChange]);

  // SpeechRecognition (primary, streaming)
  const recognitionRef = useRef<SRInstance | null>(null);
  const deliveredRef = useRef<string>("");

  // MediaRecorder fallback (whisper-cli)
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const stopSR = useCallback(() => {
    try { recognitionRef.current?.stop(); } catch { /* ignore */ }
  }, []);

  const stopFallback = useCallback(() => {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") {
      try { rec.stop(); } catch { /* ignore */ }
    }
    try { streamRef.current?.getTracks().forEach((t) => t.stop()); } catch { /* ignore */ }
    streamRef.current = null;
  }, []);

  useEffect(() => () => { stopSR(); stopFallback(); }, [stopSR, stopFallback]);

  const startSR = useCallback((Ctor: SRCtor) => {
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    recognitionRef.current = rec;
    deliveredRef.current = "";

    rec.onresult = (event) => {
      // Only emit finalised segments so the composer doesn't see duplicate
      // interim text. Finals arrive roughly when the speaker pauses.
      let finalDelta = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const entry = event.results[i];
        if (entry.isFinal) finalDelta += entry[0].transcript;
      }
      const trimmed = finalDelta.trim();
      if (trimmed) {
        deliveredRef.current = (deliveredRef.current + " " + trimmed).trim();
        onTranscript(trimmed);
      }
    };
    rec.onerror = (e) => {
      if (e.error !== "no-speech" && e.error !== "aborted") {
        onError?.(`Speech: ${e.error}`);
      }
    };
    rec.onend = () => {
      setState("idle");
      recognitionRef.current = null;
    };
    try {
      rec.start();
      setState("recording");
    } catch (e) {
      onError?.(e instanceof Error ? e.message : "Speech start failed");
      setState("idle");
      recognitionRef.current = null;
    }
  }, [onTranscript, onError]);

  const startFallback = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = pickMime();
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        setState("transcribing");
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || mime || "audio/webm" });
        chunksRef.current = [];
        try { streamRef.current?.getTracks().forEach((t) => t.stop()); } catch { /* ignore */ }
        streamRef.current = null;
        try {
          const fd = new FormData();
          const ext = (rec.mimeType || mime || "webm").includes("ogg") ? "ogg" : "webm";
          fd.append("audio", new File([blob], `stt.${ext}`, { type: rec.mimeType || mime || "audio/webm" }));
          fd.append("model", model);
          const res = await fetch("/api/chat/transcribe", { method: "POST", body: fd });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) onError?.(data.error ?? `Transcribe failed (HTTP ${res.status})`);
          else if (data.text) onTranscript(data.text);
        } catch (e) {
          onError?.(e instanceof Error ? e.message : "Transcription error");
        } finally {
          setState("idle");
        }
      };
      rec.start(250);
      setState("recording");
    } catch (e) {
      onError?.(e instanceof Error ? e.message : "Mic access denied");
      setState("idle");
    }
  }, [model, onTranscript, onError]);

  const start = useCallback(async () => {
    if (state !== "idle" || disabled) return;
    const SR = getSpeechRecognitionCtor();
    if (SR) startSR(SR);
    else await startFallback();
  }, [state, disabled, startSR, startFallback]);

  const stop = useCallback(() => {
    if (recognitionRef.current) stopSR();
    else stopFallback();
  }, [stopSR, stopFallback]);

  const toggle = useCallback(() => {
    if (state === "recording") stop();
    else if (state === "idle") start();
  }, [state, start, stop]);

  return { state, toggle };
}
