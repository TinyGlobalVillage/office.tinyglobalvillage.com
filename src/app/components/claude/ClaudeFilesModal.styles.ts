// ClaudeFilesModal's styles — moved out of ClaudeFilesModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors, rgb } from "@/app/theme";

/* ── Local styled ──────────────────────────────────────────────── */

export const SplitLayout = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 260px 1fr;
  overflow: hidden;
`;

export const MainPane = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem 1.5rem;
  scrollbar-width: thin;
`;

export const FileName = styled.span`
  font-size: 0.75rem;
  color: var(--t-textMuted);
  font-family: var(--font-geist-mono), monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
`;

export const FileSize = styled.span`
  font-size: 0.625rem;
  color: var(--t-textGhost);
`;

export const MissingTag = styled.span`
  font-size: 0.5625rem;
  color: var(--t-textFaint);
`;

export const ViewToggle = styled.div`
  display: flex;
  border-radius: 0.5rem;
  overflow: hidden;
  border: 1px solid var(--t-borderStrong);
`;

export const ViewBtn = styled.button<{ $active?: boolean }>`
  padding: 0.125rem 0.5rem;
  font-size: 0.625rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  background: ${(p) => (p.$active ? `rgba(${rgb.orange}, 0.2)` : "transparent")};
  color: ${(p) => (p.$active ? colors.orange : "var(--t-textMuted)")};

  &:disabled {
    opacity: 0.4;
  }
`;

export const RawPre = styled.pre`
  font-size: 0.75rem;
  color: var(--t-text);
  opacity: 0.75;
  font-family: var(--font-geist-mono), monospace;
  white-space: pre-wrap;
  word-break: break-word;
`;
