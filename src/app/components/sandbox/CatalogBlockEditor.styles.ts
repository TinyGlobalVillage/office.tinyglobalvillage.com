// CatalogBlockEditor's styles — moved out of CatalogBlockEditor.tsx verbatim, in their original order (t359, split-rules R3).
import styled from "styled-components";
import type { Status } from "./CatalogBlockEditor";

// ── styles ──────────────────────────────────────────────────────────────────
export const PINK = "#ff4ecb";
export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-right: 2px;
`;
export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
`;
export const RowLabel = styled.span`font-size: 12px; color: rgba(255,255,255,0.55);`;
export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;
export const VersionTag = styled.span`
  font-size: 11px;
  font-family: ui-monospace, monospace;
  color: rgba(255, 255, 255, 0.5);
  padding: 2px 6px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 6px;
`;
export const UpdateBadge = styled.button`
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  cursor: pointer;
  color: #ffb86b;
  background: rgba(255, 184, 107, 0.12);
  border: 1px solid #ffb86b;
`;
export const ConfirmText = styled.span`font-size: 12px; color: rgba(255,255,255,0.7);`;
export const CanonPill = styled.span<{ $ratified: boolean }>`
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  color: ${(p) => (p.$ratified ? "#6ee7a8" : "#ffb86b")};
  background: ${(p) => (p.$ratified ? "rgba(110,231,168,0.12)" : "rgba(255,184,107,0.12)")};
  border: 1px solid ${(p) => (p.$ratified ? "rgba(110,231,168,0.5)" : "#ffb86b")};
`;
export const CanonWhen = styled.span`font-size: 11px; color: rgba(255,255,255,0.45);`;
export const CanonHint = styled.p`
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.55);
`;
export const NoteBox = styled.div`
  margin: 0 0 10px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.8);
  border-left: 2px solid #ffb86b;
  border-radius: 0 6px 6px 0;
  background: rgba(255, 184, 107, 0.07);
`;
export const NoteLabel = styled.strong`color: #ffb86b; font-weight: 700;`;
export const NoteInput = styled.input`
  flex: 1 1 220px;
  min-width: 180px;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 7px;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.18);
  outline: none;
  &:focus { border-color: #ffb86b; }
`;
export const FaceBar = styled.div`
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
`;
export const StatusPill = styled.span<{ $status: Status["kind"] }>`
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: ${(p) =>
    p.$status === "error" ? "#ff7a7a" : p.$status === "published" || p.$status === "saved" ? "#6ee7a8" : "rgba(255,255,255,0.55)"};
`;
export const BtnBase = styled.button`
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 7px;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.85);
  &:disabled { opacity: 0.5; cursor: default; }
`;
export const GhostBtn = styled(BtnBase)``;
export const SaveBtn = styled(BtnBase)`border-color: rgba(110, 231, 168, 0.5);`;
export const RatifyBtn = styled(BtnBase)`
  border-color: rgba(110, 231, 168, 0.6);
  color: #6ee7a8;
  font-weight: 600;
`;
export const DeployBtn = styled(BtnBase)<{ $confirm?: boolean }>`
  border-color: ${(p) => (p.$confirm ? "#ff7a7a" : PINK)};
  color: ${(p) => (p.$confirm ? "#ff7a7a" : PINK)};
  font-weight: 600;
`;
export const PreviewFrame = styled.div`
  min-height: 220px;
  max-height: 60vh;
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: #0b0b0f;
`;
export const EditorScroll = styled.div`
  max-height: 60vh;
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.02);
`;
export const JsonArea = styled.textarea`
  width: 100%;
  min-height: 280px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.85);
  background: transparent;
  border: none;
  outline: none;
  resize: vertical;
`;
export const FailNote = styled.div`
  margin: 8px 0;
  padding: 10px 12px;
  font-size: 12px;
  color: #ff9a9a;
  border: 1px solid rgba(255, 122, 122, 0.4);
  border-radius: 8px;
  background: rgba(255, 122, 122, 0.06);
`;
