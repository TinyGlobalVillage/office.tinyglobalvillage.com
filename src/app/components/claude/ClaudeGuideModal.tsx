"use client";

import { useEscapeToClose } from "@tgv/module-component-library/components/hooks/useEscapeToClose";
import { useState } from "react";
import styled from "styled-components";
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
  PanelEditor,
  PanelMarkdown,
  PanelTitle,
  PanelTag,
  PanelEmptyState,
  Spacer,
} from "@/app/styled";
import NeonX from "../NeonX";
import { useClaudeGuide } from "./useClaudeGuide";

/* ── Local styled ──────────────────────────────────────────────── */

const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem 1.5rem;
  scrollbar-width: thin;
`;

/* ── Component ─────────────────────────────────────────────────── */

export default function ClaudeGuideModal({ onClose }: { onClose: () => void }) {
  const { content, draft, setDraft, editing, setEditing, loading, saving, error, save } = useClaudeGuide();
  const [fullscreen, setFullscreen] = useState(false);

  useEscapeToClose({
    open: true,
    onClose: () => {
      if (fullscreen) { setFullscreen(false); return; }
      if (editing) { setEditing(false); setDraft(content); return; }
      onClose();
    },
  });

  return (
    <>
      <PanelBackdrop onClick={onClose} />
      <Panel $fs={fullscreen} $accent="orange">
        <PanelHeader $accent="orange">
          <ClaudeIcon size={20} color={colors.orange} />
          <PanelTitle>Learn Claude Guide</PanelTitle>
          <PanelTag>CLAUDE-GUIDE.md</PanelTag>
          <Spacer />
          {editing ? (
            <>
              <PanelActionBtn
                $variant="ghost"
                onClick={() => { setEditing(false); setDraft(content); }}
                disabled={saving}
              >
                Cancel
              </PanelActionBtn>
              <PanelActionBtn
                onClick={save}
                disabled={saving || draft === content}
              >
                {saving ? "Saving…" : "Save"}
              </PanelActionBtn>
            </>
          ) : (
            <PanelActionBtn onClick={() => setEditing(true)} disabled={loading}>
              Edit
            </PanelActionBtn>
          )}
          <PanelIconBtn
            onClick={() => setFullscreen((p) => !p)}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? "⊑" : "⊞"}
          </PanelIconBtn>
          <NeonX accent="pink" onClick={onClose} title="Close (Esc)" />
        </PanelHeader>

        <Body>
          {loading ? (
            <PanelEmptyState>Loading guide…</PanelEmptyState>
          ) : error ? (
            <PanelError>{error}</PanelError>
          ) : editing ? (
            <PanelEditor
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              spellCheck={false}
            />
          ) : (
            <PanelMarkdown
              className="md-content"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          )}
        </Body>
      </Panel>
    </>
  );
}
