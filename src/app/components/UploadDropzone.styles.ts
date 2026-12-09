// UploadDropzone's styles — moved out of UploadDropzone.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";

export const Zone = styled.div<{ $dragging: boolean; $disabled: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  text-align: center;
  padding: 2.25rem 1.5rem;
  border-radius: 0.75rem;
  border: 1.5px ${(p) => (p.$dragging ? "dashed" : "solid")} ${(p) => (p.$dragging ? "rgba(120,200,255,0.8)" : "var(--t-border)")};
  background: ${(p) => (p.$dragging ? "rgba(120,200,255,0.08)" : "rgba(255,255,255,0.04)")};
  color: var(--t-textFaint);
  cursor: ${(p) => (p.$disabled ? "default" : "pointer")};
  opacity: ${(p) => (p.$disabled ? 0.65 : 1)};
  transition: background 0.15s ease, border-color 0.15s ease;
`;

export const Headline = styled.div`
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--t-text);
  word-break: break-word;
`;

export const Hint = styled.div`
  font-size: 0.8125rem;
  color: var(--t-textFaint);
  line-height: 1.5;
`;

export const ChooseBtn = styled.button`
  margin-top: 0.6rem;
  padding: 0.6rem 1.5rem;
  border-radius: 999px;
  border: none;
  background: #ffffff;
  color: #17181c;
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  &:hover:not(:disabled) { filter: brightness(0.9); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;
