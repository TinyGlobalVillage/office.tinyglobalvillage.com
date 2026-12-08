"use client";

import styled from "styled-components";
import { MicIcon, StopIcon } from "./icons";
import { useTalkToText } from "./useTalkToText";

const Btn = styled.button<{ $accent: string; $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  border-radius: 0.75rem;
  background: ${(p) => p.$active ? p.$accent + "33" : p.$accent + "14"};
  border: 1px solid ${(p) => p.$active ? p.$accent : p.$accent + "55"};
  color: ${(p) => p.$accent};
  cursor: pointer;
  transition: box-shadow 0.15s, transform 0.1s;
  position: relative;

  &:hover { box-shadow: 0 0 8px ${(p) => p.$accent}66; }
  &:active { transform: scale(0.94); }
  &:disabled { opacity: 0.5; cursor: default; }

  ${(p) => p.$active && `
    &::after {
      content: "";
      position: absolute;
      inset: -2px;
      border-radius: inherit;
      border: 1px solid ${p.$accent}aa;
      animation: ttt-pulse 1.2s ease-in-out infinite;
    }

    @keyframes ttt-pulse {
      0%, 100% { transform: scale(1); opacity: 0.8; }
      50% { transform: scale(1.12); opacity: 0.2; }
    }
  `}
`;

type Props = {
  accent: string;
  model: string;
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  onActiveChange?: (active: boolean) => void;
  disabled?: boolean;
};

export default function TalkToText({ accent, model, onTranscript, onError, onActiveChange, disabled }: Props) {
  const { state, toggle } = useTalkToText({ model, onTranscript, onError, onActiveChange, disabled });

  const title =
    state === "recording" ? "Stop & transcribe"
    : state === "transcribing" ? "Transcribing…"
    : "Talk to text";

  return (
    <Btn
      type="button"
      $accent={accent}
      $active={state === "recording"}
      onClick={toggle}
      disabled={disabled || state === "transcribing"}
      title={title}
    >
      {state === "recording" ? <StopIcon size={14} /> : <MicIcon size={16} />}
    </Btn>
  );
}
