// ClaudeVocabModal's styles — moved out of ClaudeVocabModal.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import { colors } from "@/app/theme";
import { Input } from "@/app/styled";

/* ── Local styled ──────────────────────────────────────────────── */

export const SplitLayout = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: 220px 1fr;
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

export const CreateWrap = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
`;

export const CreateTitle = styled.h3`
  font-size: 0.875rem;
  font-weight: 700;
  margin: 0;
  color: ${colors.orange};
`;

export const CreateHint = styled.p`
  font-size: 0.75rem;
  color: var(--t-textFaint);
  max-width: 28rem;
  text-align: center;
  margin: 0;
`;

export const CreateInput = styled(Input).attrs({ $accent: "orange" as const })`
  max-width: 16rem;
  text-align: center;
`;

export const BtnRow = styled.div`
  display: flex;
  gap: 0.5rem;
`;
